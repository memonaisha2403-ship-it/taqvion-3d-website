import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import * as dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { and, asc, desc, eq, sql } from 'drizzle-orm';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import { ensureSeeded } from './src/db/seed.ts';
import {
  analyticsEvents,
  auditLogs,
  chatbotConfig,
  chatbotFaqs,
  chatbotMessages,
  chatbotSessions,
  inquiries,
  leadershipProfiles,
  mediaAssets,
  pages,
  portfolioProjects,
  products,
  serviceCategories,
  services,
  siteConfigs,
  testimonials,
  users,
  type UserPermissions,
} from './src/db/schema.ts';
import {
  requireAdminPermission,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env['PORT'] ?? 3000);
const isProduction = process.env['NODE_ENV'] === 'production';

app.set('trust proxy', true);
app.use(express.json({ limit: '6mb' }));

// Confined local uploads directory for CMS media uploads
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const ALLOWED_MIME_PREFIXES = ['image/', 'video/'];
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).replace(/[^a-zA-Z0-9.]/g, '').slice(0, 12);
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_PREFIXES.some((prefix) => file.mimetype.startsWith(prefix))) {
      cb(null, true);
    } else {
      cb(new Error('Only image and video files are supported.'));
    }
  },
});

app.use('/uploads', (req, res, next) => {
  const cleanName = path.basename(req.path);
  const resolved = path.resolve(UPLOADS_DIR, cleanName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }
  if (!fs.existsSync(resolved)) {
    res.status(404).json({ error: 'File not found' });
    return;
  }
  res.sendFile(resolved);
});

async function logAudit(
  actorEmail: string,
  action: string,
  entityType: string,
  entityId: string | number,
  summary: string,
) {
  try {
    await db.insert(auditLogs).values({
      actorEmail,
      action,
      entityType,
      entityId: String(entityId),
      summary,
    });
  } catch (err) {
    console.error('Audit log insert failed:', err);
  }
}

function getBaseUrl(req: express.Request): string {
  const envUrl = process.env['APP_URL'];
  if (envUrl && envUrl.startsWith('http')) {
    return envUrl.replace(/\/+$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'taqvion.site';
  return `${proto}://${host}`;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function sanitizeSafeUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return '';
}

// Lazy seed middleware for API & SEO routes (never probes DB on module load)
app.use(['/api', '/sitemap.xml', '/robots.txt'], async (_req, res, next) => {
  try {
    await ensureSeeded();
    next();
  } catch (error) {
    console.error('Seed initialization error:', error);
    res.status(503).json({ error: 'Database is initializing. Please retry shortly.' });
  }
});

// ============================================================================
// DYNAMIC SEO: SITEMAP & ROBOTS
// ============================================================================

app.get('/robots.txt', (req, res) => {
  const baseUrl = getBaseUrl(req);
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`,
  );
});

app.get('/sitemap.xml', async (req, res) => {
  try {
    const baseUrl = getBaseUrl(req);
    const [publishedPages, publishedServices, publishedCategories, publishedProducts, publishedPortfolio] =
      await Promise.all([
        db.select().from(pages).where(and(eq(pages.status, 'published'), eq(pages.isPublished, true))),
        db.select().from(services).where(eq(services.isPublished, true)),
        db.select().from(serviceCategories).where(eq(serviceCategories.isPublished, true)),
        db.select().from(products).where(eq(products.isPublished, true)),
        db.select().from(portfolioProjects).where(eq(portfolioProjects.isPublished, true)),
      ]);

    const urls = new Set<string>([
      '/',
      '/about',
      '/services',
      '/products',
      '/portfolio',
      '/contact',
      '/book-consultation',
      '/privacy-policy',
      '/terms',
    ]);

    for (const p of publishedPages) {
      if (p.slug !== 'home') urls.add(`/${p.slug}`);
    }
    for (const c of publishedCategories) urls.add(`/services/${c.slug}`);
    for (const s of publishedServices) urls.add(`/services/${s.slug}`);
    for (const prod of publishedProducts) urls.add(`/products/${prod.slug}`);
    for (const proj of publishedPortfolio) urls.add(`/portfolio/${proj.slug}`);

    const xmlItems = Array.from(urls)
      .map(
        (u) =>
          `  <url>\n    <loc>${baseUrl}${u}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${u === '/' ? '1.0' : '0.8'}</priority>\n  </url>`,
      )
      .join('\n');

    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlItems}\n</urlset>`,
      );
  } catch (error) {
    console.error('Sitemap generation error:', error);
    res.status(500).send('Error generating sitemap');
  }
});

// ============================================================================
// PUBLIC CMS & BUSINESS ROUTES
// ============================================================================

app.get('/api/public/bootstrap', async (req, res) => {
  try {
    const requestedMode = req.query['mode'] === 'draft' ? 'draft' : 'published';
    let targetStatus: 'draft' | 'published' = 'published';

    if (requestedMode === 'draft') {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        try {
          const { adminAuth } = await import('./src/lib/firebase-admin.ts');
          await adminAuth.verifyIdToken(authHeader.slice('Bearer '.length).trim());
          targetStatus = 'draft';
        } catch {
          targetStatus = 'published';
        }
      }
    }

    const [
      configRows,
      pageRows,
      categoryRows,
      serviceRows,
      productRows,
      portfolioRows,
      leadershipRows,
      testimonialRows,
      botConfigRows,
      faqRows,
    ] = await Promise.all([
      db.select().from(siteConfigs).where(eq(siteConfigs.status, targetStatus)).limit(1),
      db
        .select()
        .from(pages)
        .where(and(eq(pages.status, targetStatus), eq(pages.isPublished, true))),
      db
        .select()
        .from(serviceCategories)
        .where(eq(serviceCategories.isPublished, true))
        .orderBy(asc(serviceCategories.sortOrder), asc(serviceCategories.id)),
      db
        .select()
        .from(services)
        .where(eq(services.isPublished, true))
        .orderBy(asc(services.sortOrder), asc(services.id)),
      db
        .select()
        .from(products)
        .where(eq(products.isPublished, true))
        .orderBy(asc(products.sortOrder), asc(products.id)),
      db
        .select()
        .from(portfolioProjects)
        .where(eq(portfolioProjects.isPublished, true))
        .orderBy(desc(portfolioProjects.featured), asc(portfolioProjects.sortOrder), desc(portfolioProjects.id)),
      db
        .select()
        .from(leadershipProfiles)
        .where(eq(leadershipProfiles.isPublished, true))
        .orderBy(asc(leadershipProfiles.sortOrder), asc(leadershipProfiles.id)),
      db
        .select()
        .from(testimonials)
        .where(eq(testimonials.isPublished, true))
        .orderBy(desc(testimonials.id)),
      db.select().from(chatbotConfig).limit(1),
      db
        .select()
        .from(chatbotFaqs)
        .where(eq(chatbotFaqs.isPublished, true))
        .orderBy(asc(chatbotFaqs.sortOrder)),
    ]);

    const bot = botConfigRows[0];
    res.json({
      mode: targetStatus,
      siteConfig: configRows[0] ?? null,
      pages: pageRows,
      serviceCategories: categoryRows,
      services: serviceRows,
      products: productRows,
      portfolio: portfolioRows,
      leadership: leadershipRows,
      testimonials: testimonialRows,
      chatbot: bot
        ? {
            name: bot.name,
            enabled: bot.enabled,
            welcomeMessage: bot.welcomeMessage,
            whatsappFallback: bot.whatsappFallback,
            faqs: faqRows,
          }
        : null,
    });
  } catch (error) {
    console.error('Bootstrap error:', error);
    res.status(500).json({ error: 'Failed to load website configuration.' });
  }
});

app.post('/api/public/inquiries', async (req, res) => {
  try {
    const body = req.body ?? {};
    const fullName = String(body.fullName ?? '').trim();
    const email = String(body.email ?? '').trim();
    const phone = String(body.phone ?? '').trim();

    if (!fullName || !email || !phone) {
      res.status(400).json({ error: 'Full name, email, and phone number are required.' });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    const type = ['consultation', 'project', 'product_demo', 'chatbot_lead'].includes(body.type)
      ? body.type
      : 'consultation';

    const [created] = await db
      .insert(inquiries)
      .values({
        type,
        fullName,
        companyName: String(body.companyName ?? '').trim(),
        email,
        phone,
        country: String(body.country ?? '').trim(),
        interestedService: String(body.interestedService ?? '').trim(),
        interestedProduct: String(body.interestedProduct ?? '').trim(),
        projectBudget: String(body.projectBudget ?? '').trim(),
        projectDescription: String(body.projectDescription ?? '').trim(),
        preferredDate: String(body.preferredDate ?? '').trim(),
        preferredTime: String(body.preferredTime ?? '').trim(),
        sourcePage: String(body.sourcePage ?? '/contact').trim(),
        consentGiven: body.consentGiven !== false,
        status: 'new',
      })
      .returning();

    await db.insert(analyticsEvents).values({
      eventType: type === 'product_demo' ? 'product_inquiry' : 'consultation_submit',
      path: String(body.sourcePage ?? '/contact'),
      label: String(body.interestedProduct || body.interestedService || type),
      metadata: { inquiryId: created.id },
    });

    res.status(201).json({ inquiry: created, message: 'Thank you. Your request has been received by TAQVION.' });
  } catch (error) {
    console.error('Inquiry submission failed:', error);
    res.status(500).json({ error: 'Unable to submit inquiry right now. Please try again.' });
  }
});

app.post('/api/public/analytics', async (req, res) => {
  try {
    const body = req.body ?? {};
    const eventType = String(body.eventType ?? 'page_view').slice(0, 60);
    const eventPath = String(body.path ?? '/').slice(0, 200);
    const label = String(body.label ?? '').slice(0, 120);

    await db.insert(analyticsEvents).values({
      eventType,
      path: eventPath,
      label,
      metadata: typeof body.metadata === 'object' && body.metadata ? body.metadata : {},
    });

    res.status(204).end();
  } catch (error) {
    console.error('Analytics track failed:', error);
    res.status(204).end();
  }
});

// ============================================================================
// SERVER-SIDE GEMINI AI CHATBOT ROUTES
// ============================================================================

app.post('/api/public/chat', async (req, res) => {
  try {
    const body = req.body ?? {};
    const sessionId = String(body.sessionId ?? '').trim() || crypto.randomUUID();
    const message = String(body.message ?? '').trim();
    const pageUrl = String(body.pageUrl ?? '/').slice(0, 200);

    if (!message) {
      res.status(400).json({ error: 'Message cannot be empty.' });
      return;
    }

    const [botRows, faqRows, categoryRows, serviceRows, productRows, contactRows] = await Promise.all([
      db.select().from(chatbotConfig).limit(1),
      db.select().from(chatbotFaqs).where(eq(chatbotFaqs.isPublished, true)).orderBy(asc(chatbotFaqs.sortOrder)),
      db.select().from(serviceCategories).where(eq(serviceCategories.isPublished, true)),
      db.select().from(services).where(eq(services.isPublished, true)),
      db.select().from(products).where(eq(products.isPublished, true)),
      db.select().from(siteConfigs).where(eq(siteConfigs.status, 'published')).limit(1),
    ]);

    const bot = botRows[0];
    if (!bot || !bot.enabled) {
      res.status(503).json({ error: 'The AI Assistant is currently disabled by the administrator.' });
      return;
    }

    if (!process.env['GEMINI_API_KEY']) {
      res.status(503).json({
        error:
          'AI service key is not configured yet. Please reach TAQVION directly via WhatsApp (+91 74878 61240) or Book Consultation.',
      });
      return;
    }

    // Ensure session exists
    await db
      .insert(chatbotSessions)
      .values({ sessionId, pageUrl })
      .onConflictDoUpdate({
        target: chatbotSessions.sessionId,
        set: { pageUrl, updatedAt: new Date() },
      });

    // Save user message
    await db.insert(chatbotMessages).values({
      sessionId,
      role: 'user',
      content: message,
    });

    // Fetch recent history for context
    const history = await db
      .select()
      .from(chatbotMessages)
      .where(eq(chatbotMessages.sessionId, sessionId))
      .orderBy(asc(chatbotMessages.id))
      .limit(20);

    const contact = contactRows[0]?.contactConfig;
    const servicesContext = categoryRows
      .map((cat) => {
        const items = serviceRows.filter((s) => s.categoryId === cat.id);
        return `- ${cat.name}: ${items
          .map((s) => {
            const priceText = s.pricingModel?.visible && s.pricingModel?.startingPrice
              ? ` (Starting ${s.pricingModel.startingPrice})`
              : '';
            return `${s.name}${priceText}`;
          })
          .join(', ')}`;
      })
      .join('\n');

    const productsContext = productRows
      .map(
        (p) =>
          `- ${p.name} (${p.positioning}): ${p.summary}${p.websiteUrl ? ` Website: ${p.websiteUrl}` : ''} Key features: ${p.features
            .slice(0, 8)
            .map((f) => f.title)
            .join(', ')}.`,
      )
      .join('\n');

    const faqContext = faqRows.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n');

    const systemInstruction = `${bot.systemInstructions}

Assistant Name: ${bot.name}
Official Contact Channels:
- WhatsApp: ${contact?.whatsapp ?? bot.whatsappFallback}
- Phone: ${contact?.phone ?? '+91 84607 68898'}
- Email: ${contact?.email ?? 'taqvion91@gmail.com'}
- Consultation Booking Page: /book-consultation

CMS Knowledge Base:
${bot.knowledgeBase}

Services Catalog:
${servicesContext}

Products Catalog:
${productsContext}

Frequently Asked Questions:
${faqContext}

Rules:
- Keep answers concise, clear, and helpful (2–4 short paragraphs or crisp bullet points).
- Suggest booking a consultation (/book-consultation) or sharing contact details with consent when the visitor wants pricing, a custom build, or a live product demo.
- Only cite facts, products, and features present above; never invent unsupported statistics or client names.`;

    const ai = new GoogleGenAI({
      apiKey: process.env['GEMINI_API_KEY'],
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const formattedContents = history.map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    const modelName = bot.modelName || 'gemini-4-hydrogen';
    const response = await ai.models.generateContent({
      model: modelName,
      contents: formattedContents,
      config: {
        systemInstruction,
      },
    });

    const replyText =
      response.text?.trim() ||
      'Thank you for reaching out to TAQVION. Please book a consultation at /book-consultation or contact us on WhatsApp at +91 74878 61240.';

    await db.insert(chatbotMessages).values({
      sessionId,
      role: 'assistant',
      content: replyText,
    });

    res.json({ sessionId, reply: replyText });
  } catch (error) {
    console.error('Chatbot Gemini error:', error);
    res.status(500).json({
      error:
        'TAQVION AI Assistant could not complete that request right now. You can message us directly on WhatsApp at +91 74878 61240.',
    });
  }
});

app.post('/api/public/chat/lead', async (req, res) => {
  try {
    const body = req.body ?? {};
    const sessionId = String(body.sessionId ?? '').trim();
    const fullName = String(body.fullName ?? '').trim();
    const email = String(body.email ?? '').trim();
    const phone = String(body.phone ?? '').trim();
    const requirement = String(body.requirement ?? '').trim();
    const escalate = Boolean(body.escalate);

    if (!fullName || !email || !phone) {
      res.status(400).json({ error: 'Name, email, and phone are required.' });
      return;
    }

    if (sessionId) {
      await db
        .insert(chatbotSessions)
        .values({
          sessionId,
          visitorName: fullName,
          visitorEmail: email,
          visitorPhone: phone,
          leadCaptured: true,
          escalatedToHuman: escalate,
        })
        .onConflictDoUpdate({
          target: chatbotSessions.sessionId,
          set: {
            visitorName: fullName,
            visitorEmail: email,
            visitorPhone: phone,
            leadCaptured: true,
            escalatedToHuman: escalate,
            updatedAt: new Date(),
          },
        });
    }

    const [created] = await db
      .insert(inquiries)
      .values({
        type: 'chatbot_lead',
        fullName,
        email,
        phone,
        projectDescription: requirement || (escalate ? 'Human escalation requested from AI Assistant' : 'Captured via AI Assistant'),
        sourcePage: String(body.pageUrl ?? '/'),
        consentGiven: true,
        status: 'new',
      })
      .returning();

    res.status(201).json({ inquiry: created });
  } catch (error) {
    console.error('Chatbot lead save failed:', error);
    res.status(500).json({ error: 'Failed to save your contact details.' });
  }
});

// ============================================================================
// ADMIN AUTH & PROFILE
// ============================================================================

app.get('/api/admin/me', requireAuth, (req: AuthRequest, res) => {
  res.json({ user: req.dbUser });
});

// ============================================================================
// ADMIN DASHBOARD OVERVIEW & ANALYTICS
// ============================================================================

app.get('/api/admin/overview', requireAdminPermission(), async (_req, res) => {
  try {
    const [
      inquiryRows,
      sessionRows,
      eventRows,
      serviceRows,
      productRows,
      projectRows,
      mediaRows,
      recentAudit,
    ] = await Promise.all([
      db.select().from(inquiries).orderBy(desc(inquiries.createdAt)),
      db.select().from(chatbotSessions).orderBy(desc(chatbotSessions.updatedAt)),
      db.select().from(analyticsEvents).orderBy(desc(analyticsEvents.createdAt)).limit(500),
      db.select({ id: services.id }).from(services),
      db.select({ id: products.id }).from(products),
      db.select({ id: portfolioProjects.id }).from(portfolioProjects),
      db.select({ id: mediaAssets.id }).from(mediaAssets),
      db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(15),
    ]);

    const conversionCounts = eventRows.reduce<Record<string, number>>((acc, ev) => {
      acc[ev.eventType] = (acc[ev.eventType] ?? 0) + 1;
      return acc;
    }, {});

    res.json({
      stats: {
        totalInquiries: inquiryRows.length,
        newInquiries: inquiryRows.filter((i) => i.status === 'new').length,
        chatbotSessions: sessionRows.length,
        chatbotLeads: sessionRows.filter((s) => s.leadCaptured).length,
        servicesCount: serviceRows.length,
        productsCount: productRows.length,
        portfolioCount: projectRows.length,
        mediaCount: mediaRows.length,
        conversions: conversionCounts,
      },
      recentInquiries: inquiryRows.slice(0, 6),
      recentAudit,
    });
  } catch (error) {
    console.error('Admin overview failed:', error);
    res.status(500).json({ error: 'Failed to load dashboard overview.' });
  }
});

// ============================================================================
// VISUAL WEBSITE CUSTOMIZER, PAGES, NAV, THEME, 3D, SEO, CONTACT
// ============================================================================

app.get('/api/admin/customizer', requireAdminPermission(), async (_req, res) => {
  try {
    const [draftConfig, publishedConfig, draftPages, publishedPages] = await Promise.all([
      db.select().from(siteConfigs).where(eq(siteConfigs.status, 'draft')).limit(1),
      db.select().from(siteConfigs).where(eq(siteConfigs.status, 'published')).limit(1),
      db.select().from(pages).where(eq(pages.status, 'draft')).orderBy(asc(pages.id)),
      db.select().from(pages).where(eq(pages.status, 'published')).orderBy(asc(pages.id)),
    ]);

    res.json({
      draftConfig: draftConfig[0] ?? publishedConfig[0] ?? null,
      publishedConfig: publishedConfig[0] ?? null,
      draftPages,
      publishedPages,
    });
  } catch (error) {
    console.error('Customizer fetch error:', error);
    res.status(500).json({ error: 'Failed to load customizer state.' });
  }
});

app.put('/api/admin/customizer/draft', requireAdminPermission('theme'), async (req: AuthRequest, res) => {
  try {
    const body = req.body ?? {};
    const actor = req.dbUser?.email ?? 'admin';

    if (body.siteConfig) {
      const cfg = body.siteConfig;
      await db
        .update(siteConfigs)
        .set({
          themeConfig: cfg.themeConfig,
          animationConfig: cfg.animationConfig,
          navigationItems: cfg.navigationItems,
          contactConfig: cfg.contactConfig,
          seoConfig: cfg.seoConfig,
          logoUrl: sanitizeSafeUrl(cfg.logoUrl) || '/assets/aistudio/logo_9b419a5f.jpeg',
          updatedBy: actor,
          updatedAt: new Date(),
        })
        .where(eq(siteConfigs.status, 'draft'));
    }

    if (Array.isArray(body.pages)) {
      for (const pageItem of body.pages) {
        if (!pageItem?.slug) continue;
        await db
          .insert(pages)
          .values({
            slug: String(pageItem.slug),
            status: 'draft',
            title: String(pageItem.title ?? pageItem.slug),
            metaTitle: String(pageItem.metaTitle ?? pageItem.title ?? 'TAQVION'),
            metaDescription: String(pageItem.metaDescription ?? ''),
            ogImage: sanitizeSafeUrl(pageItem.ogImage) || '/assets/aistudio/logo_9b419a5f.jpeg',
            isSystem: Boolean(pageItem.isSystem),
            isPublished: pageItem.isPublished !== false,
            sections: Array.isArray(pageItem.sections) ? pageItem.sections : [],
            updatedAt: new Date(),
          })
          .onConflictDoUpdate({
            target: [pages.slug, pages.status],
            set: {
              title: String(pageItem.title ?? pageItem.slug),
              metaTitle: String(pageItem.metaTitle ?? pageItem.title ?? 'TAQVION'),
              metaDescription: String(pageItem.metaDescription ?? ''),
              ogImage: sanitizeSafeUrl(pageItem.ogImage) || '/assets/aistudio/logo_9b419a5f.jpeg',
              isPublished: pageItem.isPublished !== false,
              sections: Array.isArray(pageItem.sections) ? pageItem.sections : [],
              updatedAt: new Date(),
            },
          });
      }
    }

    await logAudit(actor, 'save_draft', 'customizer', 'draft', 'Saved draft website settings and page layouts.');
    res.json({ ok: true });
  } catch (error) {
    console.error('Save draft failed:', error);
    res.status(500).json({ error: 'Failed to save draft changes.' });
  }
});

app.post('/api/admin/customizer/publish', requireAdminPermission('theme'), async (req: AuthRequest, res) => {
  try {
    const actor = req.dbUser?.email ?? 'admin';
    const [draftConfigRows, draftPageRows] = await Promise.all([
      db.select().from(siteConfigs).where(eq(siteConfigs.status, 'draft')).limit(1),
      db.select().from(pages).where(eq(pages.status, 'draft')),
    ]);

    const draftCfg = draftConfigRows[0];
    if (draftCfg) {
      await db
        .update(siteConfigs)
        .set({
          themeConfig: draftCfg.themeConfig,
          animationConfig: draftCfg.animationConfig,
          navigationItems: draftCfg.navigationItems,
          contactConfig: draftCfg.contactConfig,
          seoConfig: draftCfg.seoConfig,
          logoUrl: draftCfg.logoUrl,
          updatedBy: actor,
          updatedAt: new Date(),
        })
        .where(eq(siteConfigs.status, 'published'));
    }

    for (const dp of draftPageRows) {
      await db
        .insert(pages)
        .values({
          slug: dp.slug,
          status: 'published',
          title: dp.title,
          metaTitle: dp.metaTitle,
          metaDescription: dp.metaDescription,
          ogImage: dp.ogImage,
          isSystem: dp.isSystem,
          isPublished: dp.isPublished,
          sections: dp.sections,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [pages.slug, pages.status],
          set: {
            title: dp.title,
            metaTitle: dp.metaTitle,
            metaDescription: dp.metaDescription,
            ogImage: dp.ogImage,
            isPublished: dp.isPublished,
            sections: dp.sections,
            updatedAt: new Date(),
          },
        });
    }

    await logAudit(actor, 'publish', 'customizer', 'published', 'Published draft theme, navigation, and pages live.');
    res.json({ ok: true, publishedAt: new Date().toISOString() });
  } catch (error) {
    console.error('Publish failed:', error);
    res.status(500).json({ error: 'Failed to publish draft changes.' });
  }
});

app.post('/api/admin/pages', requireAdminPermission('pages'), async (req: AuthRequest, res) => {
  try {
    const body = req.body ?? {};
    const title = String(body.title ?? '').trim();
    const rawSlug = String(body.slug ?? title);
    const slug = slugify(rawSlug);

    if (!title || !slug) {
      res.status(400).json({ error: 'Page title and slug are required.' });
      return;
    }

    const defaultSections = [
      {
        id: `sec-${Date.now()}`,
        type: 'rich_text' as const,
        title,
        subtitle: String(body.subtitle ?? ''),
        layout: 'centered' as const,
        visible: true,
        sortOrder: 1,
        backgroundStyle: 'white' as const,
        content: { body: String(body.body ?? 'Editable page content created in TAQVION CMS.') },
      },
    ];

    const [draftRow] = await db
      .insert(pages)
      .values({
        slug,
        status: 'draft',
        title,
        metaTitle: String(body.metaTitle ?? `${title} | TAQVION`),
        metaDescription: String(body.metaDescription ?? ''),
        isSystem: false,
        isPublished: true,
        sections: defaultSections,
      })
      .returning();

    await db.insert(pages).values({
      slug,
      status: 'published',
      title,
      metaTitle: String(body.metaTitle ?? `${title} | TAQVION`),
      metaDescription: String(body.metaDescription ?? ''),
      isSystem: false,
      isPublished: true,
      sections: defaultSections,
    });

    await logAudit(req.dbUser?.email ?? 'admin', 'create', 'page', slug, `Created custom page "${title}"`);
    res.status(201).json({ page: draftRow });
  } catch (error) {
    console.error('Create page failed:', error);
    res.status(500).json({ error: 'Failed to create page (slug may already exist).' });
  }
});

app.delete('/api/admin/pages/:slug', requireAdminPermission('pages'), async (req: AuthRequest, res) => {
  try {
    const slug = String(req.params['slug']);
    const existing = await db.select().from(pages).where(eq(pages.slug, slug)).limit(1);
    if (existing[0]?.isSystem) {
      res.status(400).json({ error: 'Core system pages cannot be deleted; hide sections instead.' });
      return;
    }
    await db.delete(pages).where(eq(pages.slug, slug));
    await logAudit(req.dbUser?.email ?? 'admin', 'delete', 'page', slug, `Deleted page "${slug}"`);
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete page error:', error);
    res.status(500).json({ error: 'Failed to delete page.' });
  }
});

// ============================================================================
// SERVICES & CATEGORIES CRUD
// ============================================================================

app.get('/api/admin/services', requireAdminPermission('services'), async (_req, res) => {
  try {
    const [cats, items] = await Promise.all([
      db.select().from(serviceCategories).orderBy(asc(serviceCategories.sortOrder), asc(serviceCategories.id)),
      db.select().from(services).orderBy(asc(services.sortOrder), asc(services.id)),
    ]);
    res.json({ categories: cats, services: items });
  } catch (error) {
    console.error('Admin services fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch services.' });
  }
});

app.post('/api/admin/service-categories', requireAdminPermission('services'), async (req: AuthRequest, res) => {
  try {
    const b = req.body ?? {};
    const name = String(b.name ?? '').trim();
    const slug = slugify(String(b.slug ?? name));
    if (!name || !slug) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const [created] = await db
      .insert(serviceCategories)
      .values({
        code: String(b.code ?? 'G').slice(0, 4),
        slug,
        name,
        tagline: String(b.tagline ?? ''),
        description: String(b.description ?? ''),
        icon3d: String(b.icon3d ?? 'cube'),
        sortOrder: Number(b.sortOrder ?? 10),
        isPublished: b.isPublished !== false,
      })
      .returning();
    await logAudit(req.dbUser?.email ?? 'admin', 'create', 'service_category', created.id, `Created category "${name}"`);
    res.status(201).json({ category: created });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Failed to create category.' });
  }
});

app.put('/api/admin/service-categories/:id', requireAdminPermission('services'), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    const b = req.body ?? {};
    const [updated] = await db
      .update(serviceCategories)
      .set({
        code: b.code,
        slug: b.slug ? slugify(b.slug) : undefined,
        name: b.name,
        tagline: b.tagline,
        description: b.description,
        icon3d: b.icon3d,
        sortOrder: typeof b.sortOrder === 'number' ? b.sortOrder : undefined,
        isPublished: typeof b.isPublished === 'boolean' ? b.isPublished : undefined,
        updatedAt: new Date(),
      })
      .where(eq(serviceCategories.id, id))
      .returning();
    await logAudit(req.dbUser?.email ?? 'admin', 'update', 'service_category', id, `Updated category "${updated?.name}"`);
    res.json({ category: updated });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Failed to update category.' });
  }
});

app.delete('/api/admin/service-categories/:id', requireAdminPermission('services'), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    await db.delete(serviceCategories).where(eq(serviceCategories.id, id));
    await logAudit(req.dbUser?.email ?? 'admin', 'delete', 'service_category', id, `Deleted service category #${id}`);
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'Failed to delete category.' });
  }
});

app.post('/api/admin/services', requireAdminPermission('services'), async (req: AuthRequest, res) => {
  try {
    const b = req.body ?? {};
    const name = String(b.name ?? '').trim();
    const slug = slugify(String(b.slug ?? name));
    const categoryId = Number(b.categoryId);
    if (!name || !slug || !categoryId) {
      res.status(400).json({ error: 'Service name and category are required.' });
      return;
    }
    const [created] = await db
      .insert(services)
      .values({
        categoryId,
        slug,
        name,
        shortDescription: String(b.shortDescription ?? ''),
        fullDescription: String(b.fullDescription ?? ''),
        icon3d: String(b.icon3d ?? 'cube'),
        features: Array.isArray(b.features) ? b.features : [],
        technologies: Array.isArray(b.technologies) ? b.technologies : [],
        benefits: Array.isArray(b.benefits) ? b.benefits : [],
        pricingModel: b.pricingModel ?? {
          visible: false,
          label: 'Custom Scope',
          startingPrice: '',
          currency: 'USD / INR',
          billingCycle: 'Project-Based',
          customNote: '',
          tiers: [],
        },
        sortOrder: Number(b.sortOrder ?? 10),
        isPublished: b.isPublished !== false,
      })
      .returning();
    await logAudit(req.dbUser?.email ?? 'admin', 'create', 'service', created.id, `Created service "${name}"`);
    res.status(201).json({ service: created });
  } catch (error) {
    console.error('Create service error:', error);
    res.status(500).json({ error: 'Failed to create service.' });
  }
});

app.put('/api/admin/services/:id', requireAdminPermission('services'), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    const b = req.body ?? {};
    const [updated] = await db
      .update(services)
      .set({
        categoryId: b.categoryId ? Number(b.categoryId) : undefined,
        slug: b.slug ? slugify(b.slug) : undefined,
        name: b.name,
        shortDescription: b.shortDescription,
        fullDescription: b.fullDescription,
        icon3d: b.icon3d,
        features: Array.isArray(b.features) ? b.features : undefined,
        technologies: Array.isArray(b.technologies) ? b.technologies : undefined,
        benefits: Array.isArray(b.benefits) ? b.benefits : undefined,
        pricingModel: b.pricingModel,
        sortOrder: typeof b.sortOrder === 'number' ? b.sortOrder : undefined,
        isPublished: typeof b.isPublished === 'boolean' ? b.isPublished : undefined,
        updatedAt: new Date(),
      })
      .where(eq(services.id, id))
      .returning();
    await logAudit(req.dbUser?.email ?? 'admin', 'update', 'service', id, `Updated service "${updated?.name}"`);
    res.json({ service: updated });
  } catch (error) {
    console.error('Update service error:', error);
    res.status(500).json({ error: 'Failed to update service.' });
  }
});

app.delete('/api/admin/services/:id', requireAdminPermission('services'), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    await db.delete(services).where(eq(services.id, id));
    await logAudit(req.dbUser?.email ?? 'admin', 'delete', 'service', id, `Deleted service #${id}`);
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete service error:', error);
    res.status(500).json({ error: 'Failed to delete service.' });
  }
});

// ============================================================================
// PRODUCTS CRUD
// ============================================================================

app.get('/api/admin/products', requireAdminPermission('products'), async (_req, res) => {
  try {
    const rows = await db.select().from(products).orderBy(asc(products.sortOrder), asc(products.id));
    res.json({ products: rows });
  } catch (error) {
    console.error('Admin products error:', error);
    res.status(500).json({ error: 'Failed to fetch products.' });
  }
});

app.post('/api/admin/products', requireAdminPermission('products'), async (req: AuthRequest, res) => {
  try {
    const b = req.body ?? {};
    const name = String(b.name ?? '').trim();
    const slug = slugify(String(b.slug ?? name));
    if (!name || !slug) {
      res.status(400).json({ error: 'Product name and slug are required.' });
      return;
    }
    const [created] = await db
      .insert(products)
      .values({
        slug,
        code: String(b.code ?? '05'),
        name,
        positioning: String(b.positioning ?? ''),
        summary: String(b.summary ?? ''),
        description: String(b.description ?? ''),
        websiteUrl: sanitizeSafeUrl(b.websiteUrl),
        primaryCtaLabel: String(b.primaryCtaLabel ?? `Explore ${name}`),
        secondaryCtaLabel: String(b.secondaryCtaLabel ?? 'Request Demo'),
        showcaseTheme: String(b.showcaseTheme ?? 'erp'),
        features: Array.isArray(b.features) ? b.features : [],
        panels: Array.isArray(b.panels) ? b.panels : [],
        media: Array.isArray(b.media) ? b.media : [],
        pricingNote: String(b.pricingNote ?? ''),
        sortOrder: Number(b.sortOrder ?? 10),
        isPublished: b.isPublished !== false,
      })
      .returning();
    await logAudit(req.dbUser?.email ?? 'admin', 'create', 'product', created.id, `Created product "${name}"`);
    res.status(201).json({ product: created });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Failed to create product.' });
  }
});

app.put('/api/admin/products/:id', requireAdminPermission('products'), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    const b = req.body ?? {};
    const [updated] = await db
      .update(products)
      .set({
        name: b.name,
        code: b.code,
        slug: b.slug ? slugify(b.slug) : undefined,
        positioning: b.positioning,
        summary: b.summary,
        description: b.description,
        websiteUrl: b.websiteUrl !== undefined ? sanitizeSafeUrl(b.websiteUrl) : undefined,
        primaryCtaLabel: b.primaryCtaLabel,
        secondaryCtaLabel: b.secondaryCtaLabel,
        showcaseTheme: b.showcaseTheme,
        features: Array.isArray(b.features) ? b.features : undefined,
        panels: Array.isArray(b.panels) ? b.panels : undefined,
        media: Array.isArray(b.media) ? b.media : undefined,
        pricingNote: b.pricingNote,
        sortOrder: typeof b.sortOrder === 'number' ? b.sortOrder : undefined,
        isPublished: typeof b.isPublished === 'boolean' ? b.isPublished : undefined,
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))
      .returning();
    await logAudit(req.dbUser?.email ?? 'admin', 'update', 'product', id, `Updated product "${updated?.name}"`);
    res.json({ product: updated });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Failed to update product.' });
  }
});

app.delete('/api/admin/products/:id', requireAdminPermission('products'), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    await db.delete(products).where(eq(products.id, id));
    await logAudit(req.dbUser?.email ?? 'admin', 'delete', 'product', id, `Deleted product #${id}`);
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Failed to delete product.' });
  }
});

// ============================================================================
// PORTFOLIO, LEADERSHIP, TESTIMONIALS CRUD
// ============================================================================

app.get('/api/admin/portfolio', requireAdminPermission('portfolio'), async (_req, res) => {
  try {
    const [projects, leaders, reviews] = await Promise.all([
      db.select().from(portfolioProjects).orderBy(asc(portfolioProjects.sortOrder), desc(portfolioProjects.id)),
      db.select().from(leadershipProfiles).orderBy(asc(leadershipProfiles.sortOrder)),
      db.select().from(testimonials).orderBy(desc(testimonials.id)),
    ]);
    res.json({ projects, leadership: leaders, testimonials: reviews });
  } catch (error) {
    console.error('Admin portfolio fetch error:', error);
    res.status(500).json({ error: 'Failed to load portfolio & profiles.' });
  }
});

app.post('/api/admin/portfolio', requireAdminPermission('portfolio'), async (req: AuthRequest, res) => {
  try {
    const b = req.body ?? {};
    const title = String(b.title ?? '').trim();
    const slug = slugify(String(b.slug ?? title));
    if (!title || !slug) {
      res.status(400).json({ error: 'Project title is required.' });
      return;
    }
    const [created] = await db
      .insert(portfolioProjects)
      .values({
        slug,
        title,
        clientName: String(b.clientName ?? ''),
        industry: String(b.industry ?? ''),
        category: String(b.category ?? 'Websites'),
        summary: String(b.summary ?? ''),
        description: String(b.description ?? ''),
        challenge: String(b.challenge ?? ''),
        solution: String(b.solution ?? ''),
        outcome: String(b.outcome ?? ''),
        technologies: Array.isArray(b.technologies) ? b.technologies : [],
        images: Array.isArray(b.images) ? b.images : [],
        videoUrl: sanitizeSafeUrl(b.videoUrl),
        projectUrl: sanitizeSafeUrl(b.projectUrl),
        featured: Boolean(b.featured),
        isPublished: b.isPublished !== false,
        sortOrder: Number(b.sortOrder ?? 0),
      })
      .returning();
    await logAudit(req.dbUser?.email ?? 'admin', 'create', 'portfolio', created.id, `Added project "${title}"`);
    res.status(201).json({ project: created });
  } catch (error) {
    console.error('Create portfolio error:', error);
    res.status(500).json({ error: 'Failed to create portfolio project.' });
  }
});

app.put('/api/admin/portfolio/:id', requireAdminPermission('portfolio'), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    const b = req.body ?? {};
    const [updated] = await db
      .update(portfolioProjects)
      .set({
        title: b.title,
        slug: b.slug ? slugify(b.slug) : undefined,
        clientName: b.clientName,
        industry: b.industry,
        category: b.category,
        summary: b.summary,
        description: b.description,
        challenge: b.challenge,
        solution: b.solution,
        outcome: b.outcome,
        technologies: Array.isArray(b.technologies) ? b.technologies : undefined,
        images: Array.isArray(b.images) ? b.images : undefined,
        videoUrl: b.videoUrl !== undefined ? sanitizeSafeUrl(b.videoUrl) : undefined,
        projectUrl: b.projectUrl !== undefined ? sanitizeSafeUrl(b.projectUrl) : undefined,
        featured: typeof b.featured === 'boolean' ? b.featured : undefined,
        isPublished: typeof b.isPublished === 'boolean' ? b.isPublished : undefined,
        sortOrder: typeof b.sortOrder === 'number' ? b.sortOrder : undefined,
        updatedAt: new Date(),
      })
      .where(eq(portfolioProjects.id, id))
      .returning();
    await logAudit(req.dbUser?.email ?? 'admin', 'update', 'portfolio', id, `Updated project "${updated?.title}"`);
    res.json({ project: updated });
  } catch (error) {
    console.error('Update portfolio error:', error);
    res.status(500).json({ error: 'Failed to update portfolio project.' });
  }
});

app.delete('/api/admin/portfolio/:id', requireAdminPermission('portfolio'), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    await db.delete(portfolioProjects).where(eq(portfolioProjects.id, id));
    await logAudit(req.dbUser?.email ?? 'admin', 'delete', 'portfolio', id, `Deleted portfolio project #${id}`);
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete portfolio error:', error);
    res.status(500).json({ error: 'Failed to delete portfolio project.' });
  }
});

// Leadership Profiles
app.post('/api/admin/leadership', requireAdminPermission('pages'), async (req: AuthRequest, res) => {
  try {
    const b = req.body ?? {};
    const [created] = await db
      .insert(leadershipProfiles)
      .values({
        name: String(b.name ?? '').trim(),
        role: String(b.role ?? '').trim(),
        bio: String(b.bio ?? '').trim(),
        photoUrl: sanitizeSafeUrl(b.photoUrl),
        socialLinks: Array.isArray(b.socialLinks) ? b.socialLinks : [],
        sortOrder: Number(b.sortOrder ?? 1),
        isPublished: b.isPublished !== false,
      })
      .returning();
    await logAudit(req.dbUser?.email ?? 'admin', 'create', 'leadership', created.id, `Added leader "${created.name}"`);
    res.status(201).json({ leader: created });
  } catch (error) {
    console.error('Create leadership error:', error);
    res.status(500).json({ error: 'Failed to create leadership profile.' });
  }
});

app.put('/api/admin/leadership/:id', requireAdminPermission('pages'), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    const b = req.body ?? {};
    const [updated] = await db
      .update(leadershipProfiles)
      .set({
        name: b.name,
        role: b.role,
        bio: b.bio,
        photoUrl: b.photoUrl !== undefined ? sanitizeSafeUrl(b.photoUrl) : undefined,
        socialLinks: Array.isArray(b.socialLinks) ? b.socialLinks : undefined,
        sortOrder: typeof b.sortOrder === 'number' ? b.sortOrder : undefined,
        isPublished: typeof b.isPublished === 'boolean' ? b.isPublished : undefined,
        updatedAt: new Date(),
      })
      .where(eq(leadershipProfiles.id, id))
      .returning();
    await logAudit(req.dbUser?.email ?? 'admin', 'update', 'leadership', id, `Updated profile "${updated?.name}"`);
    res.json({ leader: updated });
  } catch (error) {
    console.error('Update leadership error:', error);
    res.status(500).json({ error: 'Failed to update leadership profile.' });
  }
});

app.delete('/api/admin/leadership/:id', requireAdminPermission('pages'), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    await db.delete(leadershipProfiles).where(eq(leadershipProfiles.id, id));
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete leadership error:', error);
    res.status(500).json({ error: 'Failed to delete leadership profile.' });
  }
});

// Testimonials
app.post('/api/admin/testimonials', requireAdminPermission('portfolio'), async (req: AuthRequest, res) => {
  try {
    const b = req.body ?? {};
    const [created] = await db
      .insert(testimonials)
      .values({
        authorName: String(b.authorName ?? '').trim(),
        authorRole: String(b.authorRole ?? '').trim(),
        company: String(b.company ?? '').trim(),
        quote: String(b.quote ?? '').trim(),
        projectOrProduct: String(b.projectOrProduct ?? '').trim(),
        rating: Number(b.rating ?? 5),
        isPublished: b.isPublished !== false,
      })
      .returning();
    await logAudit(req.dbUser?.email ?? 'admin', 'create', 'testimonial', created.id, `Added testimonial from ${created.authorName}`);
    res.status(201).json({ testimonial: created });
  } catch (error) {
    console.error('Create testimonial error:', error);
    res.status(500).json({ error: 'Failed to create testimonial.' });
  }
});

app.put('/api/admin/testimonials/:id', requireAdminPermission('portfolio'), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    const b = req.body ?? {};
    const [updated] = await db
      .update(testimonials)
      .set({
        authorName: b.authorName,
        authorRole: b.authorRole,
        company: b.company,
        quote: b.quote,
        projectOrProduct: b.projectOrProduct,
        rating: typeof b.rating === 'number' ? b.rating : undefined,
        isPublished: typeof b.isPublished === 'boolean' ? b.isPublished : undefined,
      })
      .where(eq(testimonials.id, id))
      .returning();
    res.json({ testimonial: updated });
  } catch (error) {
    console.error('Update testimonial error:', error);
    res.status(500).json({ error: 'Failed to update testimonial.' });
  }
});

app.delete('/api/admin/testimonials/:id', requireAdminPermission('portfolio'), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    await db.delete(testimonials).where(eq(testimonials.id, id));
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete testimonial error:', error);
    res.status(500).json({ error: 'Failed to delete testimonial.' });
  }
});

// ============================================================================
// INQUIRIES MANAGEMENT
// ============================================================================

app.get('/api/admin/inquiries', requireAdminPermission('inquiries'), async (_req, res) => {
  try {
    const rows = await db.select().from(inquiries).orderBy(desc(inquiries.createdAt));
    res.json({ inquiries: rows });
  } catch (error) {
    console.error('Admin inquiries error:', error);
    res.status(500).json({ error: 'Failed to load inquiries.' });
  }
});

app.patch('/api/admin/inquiries/:id', requireAdminPermission('inquiries'), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    const b = req.body ?? {};
    const [updated] = await db
      .update(inquiries)
      .set({
        status: b.status,
        adminNotes: b.adminNotes,
      })
      .where(eq(inquiries.id, id))
      .returning();
    await logAudit(req.dbUser?.email ?? 'admin', 'update', 'inquiry', id, `Updated inquiry #${id} status to ${b.status}`);
    res.json({ inquiry: updated });
  } catch (error) {
    console.error('Update inquiry error:', error);
    res.status(500).json({ error: 'Failed to update inquiry.' });
  }
});

app.delete('/api/admin/inquiries/:id', requireAdminPermission('inquiries'), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    await db.delete(inquiries).where(eq(inquiries.id, id));
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete inquiry error:', error);
    res.status(500).json({ error: 'Failed to delete inquiry.' });
  }
});

// ============================================================================
// CHATBOT MANAGEMENT
// ============================================================================

app.get('/api/admin/chatbot', requireAdminPermission('chatbot'), async (_req, res) => {
  try {
    const [cfgRows, faqRows, sessionRows, messageRows] = await Promise.all([
      db.select().from(chatbotConfig).limit(1),
      db.select().from(chatbotFaqs).orderBy(asc(chatbotFaqs.sortOrder)),
      db.select().from(chatbotSessions).orderBy(desc(chatbotSessions.updatedAt)).limit(100),
      db.select().from(chatbotMessages).orderBy(asc(chatbotMessages.id)),
    ]);
    res.json({
      config: cfgRows[0] ?? null,
      faqs: faqRows,
      sessions: sessionRows,
      messages: messageRows,
    });
  } catch (error) {
    console.error('Admin chatbot fetch error:', error);
    res.status(500).json({ error: 'Failed to load chatbot settings.' });
  }
});

app.put('/api/admin/chatbot', requireAdminPermission('chatbot'), async (req: AuthRequest, res) => {
  try {
    const b = req.body ?? {};
    const existing = await db.select().from(chatbotConfig).limit(1);
    if (existing.length > 0) {
      const [updated] = await db
        .update(chatbotConfig)
        .set({
          name: b.name,
          enabled: typeof b.enabled === 'boolean' ? b.enabled : undefined,
          welcomeMessage: b.welcomeMessage,
          systemInstructions: b.systemInstructions,
          knowledgeBase: b.knowledgeBase,
          modelName: b.modelName,
          whatsappFallback: b.whatsappFallback,
          updatedAt: new Date(),
        })
        .where(eq(chatbotConfig.id, existing[0].id))
        .returning();
      await logAudit(req.dbUser?.email ?? 'admin', 'update', 'chatbot', existing[0].id, 'Updated AI Assistant settings');
      res.json({ config: updated });
      return;
    }
    res.status(404).json({ error: 'Chatbot config not found' });
  } catch (error) {
    console.error('Update chatbot error:', error);
    res.status(500).json({ error: 'Failed to update chatbot settings.' });
  }
});

app.post('/api/admin/chatbot/faqs', requireAdminPermission('chatbot'), async (req: AuthRequest, res) => {
  try {
    const b = req.body ?? {};
    const [created] = await db
      .insert(chatbotFaqs)
      .values({
        question: String(b.question ?? '').trim(),
        answer: String(b.answer ?? '').trim(),
        category: String(b.category ?? 'General').trim(),
        sortOrder: Number(b.sortOrder ?? 0),
        isPublished: b.isPublished !== false,
      })
      .returning();
    res.status(201).json({ faq: created });
  } catch (error) {
    console.error('Create FAQ error:', error);
    res.status(500).json({ error: 'Failed to add FAQ.' });
  }
});

app.put('/api/admin/chatbot/faqs/:id', requireAdminPermission('chatbot'), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    const b = req.body ?? {};
    const [updated] = await db
      .update(chatbotFaqs)
      .set({
        question: b.question,
        answer: b.answer,
        category: b.category,
        sortOrder: typeof b.sortOrder === 'number' ? b.sortOrder : undefined,
        isPublished: typeof b.isPublished === 'boolean' ? b.isPublished : undefined,
        updatedAt: new Date(),
      })
      .where(eq(chatbotFaqs.id, id))
      .returning();
    res.json({ faq: updated });
  } catch (error) {
    console.error('Update FAQ error:', error);
    res.status(500).json({ error: 'Failed to update FAQ.' });
  }
});

app.delete('/api/admin/chatbot/faqs/:id', requireAdminPermission('chatbot'), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    await db.delete(chatbotFaqs).where(eq(chatbotFaqs.id, id));
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete FAQ error:', error);
    res.status(500).json({ error: 'Failed to delete FAQ.' });
  }
});

// ============================================================================
// MEDIA LIBRARY UPLOAD & MANAGEMENT
// ============================================================================

app.get('/api/admin/media', requireAdminPermission(), async (_req, res) => {
  try {
    const rows = await db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt));
    res.json({ media: rows });
  } catch (error) {
    console.error('Media list error:', error);
    res.status(500).json({ error: 'Failed to load media library.' });
  }
});

app.post(
  '/api/admin/media',
  requireAdminPermission(),
  upload.single('file'),
  async (req: AuthRequest, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No valid image or video file uploaded.' });
        return;
      }

      const folder = String(req.body?.folder ?? 'general').replace(/[^a-zA-Z0-9_-]/g, '');
      const altText = String(req.body?.altText ?? req.file.originalname);
      const url = `/uploads/${req.file.filename}`;

      const [created] = await db
        .insert(mediaAssets)
        .values({
          filename: req.file.filename,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          sizeBytes: req.file.size,
          url,
          folder: folder || 'general',
          altText,
          uploadedBy: req.dbUser?.email ?? 'admin',
        })
        .returning();

      await logAudit(
        req.dbUser?.email ?? 'admin',
        'upload',
        'media',
        created.id,
        `Uploaded ${req.file.originalname} (${req.file.mimetype})`,
      );
      res.status(201).json({ asset: created });
    } catch (error) {
      console.error('Media upload error:', error);
      res.status(500).json({ error: 'Media upload failed.' });
    }
  },
);

app.delete('/api/admin/media/:id', requireAdminPermission(), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    const existing = await db.select().from(mediaAssets).where(eq(mediaAssets.id, id)).limit(1);
    if (existing[0]) {
      const filePath = path.resolve(UPLOADS_DIR, path.basename(existing[0].filename));
      if (filePath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      await db.delete(mediaAssets).where(eq(mediaAssets.id, id));
      await logAudit(req.dbUser?.email ?? 'admin', 'delete', 'media', id, `Deleted media "${existing[0].originalName}"`);
    }
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete media error:', error);
    res.status(500).json({ error: 'Failed to delete media asset.' });
  }
});

// ============================================================================
// USER & PERMISSION MANAGEMENT, BACKUPS, AUDIT LOGS
// ============================================================================

app.get('/api/admin/users', requireAdminPermission('users'), async (_req, res) => {
  try {
    const rows = await db.select().from(users).orderBy(asc(users.id));
    res.json({ users: rows });
  } catch (error) {
    console.error('Users list error:', error);
    res.status(500).json({ error: 'Failed to load team users.' });
  }
});

app.post('/api/admin/users', requireAdminPermission('users'), async (req: AuthRequest, res) => {
  try {
    const b = req.body ?? {};
    const email = String(b.email ?? '').trim().toLowerCase();
    const displayName = String(b.displayName ?? email.split('@')[0] ?? 'Team Member').trim();
    const role = ['admin', 'editor', 'viewer'].includes(b.role) ? b.role : 'editor';
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Valid email address is required.' });
      return;
    }

    const defaultPerms: UserPermissions = b.permissions ?? {
      pages: role !== 'viewer',
      services: role !== 'viewer',
      products: role !== 'viewer',
      portfolio: role !== 'viewer',
      inquiries: true,
      chatbot: role === 'admin',
      theme: role === 'admin',
      users: false,
      settings: role === 'admin',
    };

    const [created] = await db
      .insert(users)
      .values({
        uid: `pending-${crypto.randomBytes(8).toString('hex')}`,
        email,
        displayName,
        role,
        permissions: defaultPerms,
        isActive: true,
      })
      .returning();

    await logAudit(req.dbUser?.email ?? 'admin', 'invite', 'user', created.id, `Added ${email} as ${role}`);
    res.status(201).json({ user: created });
  } catch (error) {
    console.error('Invite user error:', error);
    res.status(500).json({ error: 'Failed to add user.' });
  }
});

app.patch('/api/admin/users/:id', requireAdminPermission('users'), async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    const b = req.body ?? {};
    const existing = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!existing[0]) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    if (existing[0].role === 'founder') {
      res.status(400).json({ error: 'Founder permissions cannot be downgraded.' });
      return;
    }

    const [updated] = await db
      .update(users)
      .set({
        role: b.role ?? existing[0].role,
        permissions: b.permissions ?? existing[0].permissions,
        isActive: typeof b.isActive === 'boolean' ? b.isActive : existing[0].isActive,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();

    await logAudit(req.dbUser?.email ?? 'admin', 'update', 'user', id, `Updated permissions for ${updated.email}`);
    res.json({ user: updated });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user.' });
  }
});

app.get('/api/admin/backup', requireAdminPermission('settings'), async (req: AuthRequest, res) => {
  try {
    const [
      cfgRows,
      pageRows,
      catRows,
      srvRows,
      prodRows,
      portRows,
      leadRows,
      testRows,
      inqRows,
      botRows,
      faqRows,
    ] = await Promise.all([
      db.select().from(siteConfigs),
      db.select().from(pages),
      db.select().from(serviceCategories),
      db.select().from(services),
      db.select().from(products),
      db.select().from(portfolioProjects),
      db.select().from(leadershipProfiles),
      db.select().from(testimonials),
      db.select().from(inquiries),
      db.select().from(chatbotConfig),
      db.select().from(chatbotFaqs),
    ]);

    await logAudit(req.dbUser?.email ?? 'admin', 'export', 'backup', 'full', 'Exported full CMS JSON backup');
    res.json({
      exportedAt: new Date().toISOString(),
      siteConfigs: cfgRows,
      pages: pageRows,
      serviceCategories: catRows,
      services: srvRows,
      products: prodRows,
      portfolioProjects: portRows,
      leadershipProfiles: leadRows,
      testimonials: testRows,
      inquiries: inqRows,
      chatbotConfig: botRows,
      chatbotFaqs: faqRows,
    });
  } catch (error) {
    console.error('Backup export error:', error);
    res.status(500).json({ error: 'Failed to generate backup.' });
  }
});

app.get('/api/admin/audit-logs', requireAdminPermission(), async (_req, res) => {
  try {
    const rows = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(100);
    res.json({ logs: rows });
  } catch (error) {
    console.error('Audit logs error:', error);
    res.status(500).json({ error: 'Failed to load audit logs.' });
  }
});

// Health endpoint
app.get('/api/health', async (_req, res) => {
  try {
    await db.execute(sql`SELECT 1`);
    res.json({ status: 'ok' });
  } catch {
    res.status(500).json({ status: 'error' });
  }
});

// ============================================================================
// VITE MIDDLEWARE (DEV) & STATIC DIST SERVING (PROD)
// ============================================================================

async function startServer() {
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TAQVION full-stack server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
