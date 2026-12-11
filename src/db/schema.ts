import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export interface ThemeConfig {
  primaryNavy: string;
  cyan: string;
  electricCyan: string;
  lightBackground: string;
  lightCyan: string;
  surfaceWhite: string;
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  baseFontSize: number;
  themeMode: 'hybrid' | 'dark' | 'light';
  buttonRadius: string;
  cardRadius: string;
  heroBackgroundUrl: string;
}

export interface AnimationConfig {
  enabled: boolean;
  hero3dEnabled: boolean;
  service3dEnabled: boolean;
  intensity: 'low' | 'medium' | 'high';
  particleDensity: number;
  globeRotationSpeed: number;
  scrollParallax: boolean;
  respectReducedMotion: boolean;
}

export interface NavItemConfig {
  id: string;
  label: string;
  path: string;
  visible: boolean;
  isPrimaryCta?: boolean;
  sortOrder: number;
}

export interface SocialLinkConfig {
  platform: string;
  label: string;
  url: string;
  visible: boolean;
}

export interface ContactConfig {
  whatsapp: string;
  phone: string;
  email: string;
  location: string;
  officeHours: string;
  socialLinks: SocialLinkConfig[];
}

export interface SeoConfig {
  siteTitle: string;
  titleSuffix: string;
  defaultDescription: string;
  ogImageUrl: string;
  keywords: string;
}

export interface PageSectionBlock {
  id: string;
  type:
    | 'hero'
    | 'ticker'
    | 'services_overview'
    | 'products_showcase'
    | 'process_timeline'
    | 'why_taqvion'
    | 'testimonials'
    | 'cta_banner'
    | 'rich_text'
    | 'leadership'
    | 'custom_cards';
  title: string;
  subtitle: string;
  layout: 'split' | 'centered' | 'grid' | 'bento';
  visible: boolean;
  sortOrder: number;
  backgroundStyle: 'navy' | 'light' | 'white' | 'cyan_tint';
  content: Record<string, unknown>;
}

export interface ServicePricingTier {
  name: string;
  price: string;
  scope: string;
  deliverables: string[];
}

export interface ServicePricingModel {
  visible: boolean;
  label: string;
  startingPrice: string;
  currency: string;
  billingCycle: string;
  customNote: string;
  tiers: ServicePricingTier[];
}

export interface ProductFeatureItem {
  title: string;
  description: string;
  category?: string;
}

export interface ProductPanelItem {
  id: string;
  title: string;
  role?: string;
  description: string;
  workflows: string[];
}

export interface ProductMediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  caption: string;
}

export interface UserPermissions {
  pages: boolean;
  services: boolean;
  products: boolean;
  portfolio: boolean;
  inquiries: boolean;
  chatbot: boolean;
  theme: boolean;
  users: boolean;
  settings: boolean;
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  role: text('role').notNull().default('viewer'),
  permissions: jsonb('permissions').$type<UserPermissions>().notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const siteConfigs = pgTable('site_configs', {
  id: serial('id').primaryKey(),
  status: text('status').notNull().unique(), // 'draft' | 'published'
  themeConfig: jsonb('theme_config').$type<ThemeConfig>().notNull(),
  animationConfig: jsonb('animation_config').$type<AnimationConfig>().notNull(),
  navigationItems: jsonb('navigation_items').$type<NavItemConfig[]>().notNull(),
  contactConfig: jsonb('contact_config').$type<ContactConfig>().notNull(),
  seoConfig: jsonb('seo_config').$type<SeoConfig>().notNull(),
  logoUrl: text('logo_url').notNull().default('/assets/aistudio/logo_9b419a5f.jpeg'),
  updatedBy: text('updated_by').default('system'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const pages = pgTable(
  'pages',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull(),
    status: text('status').notNull().default('published'), // 'draft' | 'published'
    title: text('title').notNull(),
    metaTitle: text('meta_title').notNull(),
    metaDescription: text('meta_description').notNull(),
    ogImage: text('og_image').default('/assets/aistudio/logo_9b419a5f.jpeg'),
    isSystem: boolean('is_system').notNull().default(true),
    isPublished: boolean('is_published').notNull().default(true),
    sections: jsonb('sections').$type<PageSectionBlock[]>().notNull(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => [uniqueIndex('pages_slug_status_idx').on(table.slug, table.status)],
);

export const serviceCategories = pgTable('service_categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  code: text('code').notNull(),
  name: text('name').notNull(),
  tagline: text('tagline').notNull(),
  description: text('description').notNull(),
  icon3d: text('icon_3d').notNull().default('globe'),
  sortOrder: integer('sort_order').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  categoryId: integer('category_id')
    .references(() => serviceCategories.id, { onDelete: 'cascade' })
    .notNull(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  shortDescription: text('short_description').notNull(),
  fullDescription: text('full_description').notNull(),
  icon3d: text('icon_3d').notNull().default('cube'),
  features: jsonb('features').$type<string[]>().notNull(),
  technologies: jsonb('technologies').$type<string[]>().notNull(),
  benefits: jsonb('benefits').$type<string[]>().notNull(),
  pricingModel: jsonb('pricing_model').$type<ServicePricingModel>().notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  code: text('code').notNull(),
  name: text('name').notNull(),
  positioning: text('positioning').notNull(),
  summary: text('summary').notNull(),
  description: text('description').notNull(),
  websiteUrl: text('website_url').default(''),
  primaryCtaLabel: text('primary_cta_label').notNull(),
  secondaryCtaLabel: text('secondary_cta_label').notNull(),
  showcaseTheme: text('showcase_theme').notNull().default('erp'),
  features: jsonb('features').$type<ProductFeatureItem[]>().notNull(),
  panels: jsonb('panels').$type<ProductPanelItem[]>().notNull(),
  media: jsonb('media').$type<ProductMediaItem[]>().notNull(),
  pricingNote: text('pricing_note').default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const portfolioProjects = pgTable('portfolio_projects', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  clientName: text('client_name').notNull(),
  industry: text('industry').notNull(),
  category: text('category').notNull(),
  summary: text('summary').notNull(),
  description: text('description').notNull(),
  challenge: text('challenge').default(''),
  solution: text('solution').default(''),
  outcome: text('outcome').default(''),
  technologies: jsonb('technologies').$type<string[]>().notNull(),
  images: jsonb('images').$type<string[]>().notNull(),
  videoUrl: text('video_url').default(''),
  projectUrl: text('project_url').default(''),
  featured: boolean('featured').notNull().default(false),
  isPublished: boolean('is_published').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const leadershipProfiles = pgTable('leadership_profiles', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  role: text('role').notNull(),
  bio: text('bio').notNull(),
  photoUrl: text('photo_url').default(''),
  socialLinks: jsonb('social_links').$type<Array<{ platform: string; url: string }>>().notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const testimonials = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  authorName: text('author_name').notNull(),
  authorRole: text('author_role').notNull(),
  company: text('company').notNull(),
  quote: text('quote').notNull(),
  projectOrProduct: text('project_or_product').default(''),
  rating: integer('rating').notNull().default(5),
  isPublished: boolean('is_published').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const inquiries = pgTable('inquiries', {
  id: serial('id').primaryKey(),
  type: text('type').notNull().default('consultation'),
  fullName: text('full_name').notNull(),
  companyName: text('company_name').default(''),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  country: text('country').default(''),
  interestedService: text('interested_service').default(''),
  interestedProduct: text('interested_product').default(''),
  projectBudget: text('project_budget').default(''),
  projectDescription: text('project_description').default(''),
  preferredDate: text('preferred_date').default(''),
  preferredTime: text('preferred_time').default(''),
  sourcePage: text('source_page').default('/contact'),
  consentGiven: boolean('consent_given').notNull().default(true),
  status: text('status').notNull().default('new'),
  adminNotes: text('admin_notes').default(''),
  createdAt: timestamp('created_at').defaultNow(),
});

export const chatbotConfig = pgTable('chatbot_config', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().default('TAQVION AI Assistant'),
  enabled: boolean('enabled').notNull().default(true),
  welcomeMessage: text('welcome_message').notNull(),
  systemInstructions: text('system_instructions').notNull(),
  knowledgeBase: text('knowledge_base').notNull(),
  modelName: text('model_name').notNull().default('gemini-4-hydrogen'),
  whatsappFallback: text('whatsapp_fallback').notNull().default('+91 74878 61240'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const chatbotFaqs = pgTable('chatbot_faqs', {
  id: serial('id').primaryKey(),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  category: text('category').notNull().default('General'),
  sortOrder: integer('sort_order').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const chatbotSessions = pgTable('chatbot_sessions', {
  id: serial('id').primaryKey(),
  sessionId: text('session_id').notNull().unique(),
  visitorName: text('visitor_name').default(''),
  visitorEmail: text('visitor_email').default(''),
  visitorPhone: text('visitor_phone').default(''),
  leadCaptured: boolean('lead_captured').notNull().default(false),
  escalatedToHuman: boolean('escalated_to_human').notNull().default(false),
  pageUrl: text('page_url').default('/'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const chatbotMessages = pgTable('chatbot_messages', {
  id: serial('id').primaryKey(),
  sessionId: text('session_id').notNull(),
  role: text('role').notNull(), // 'user' | 'assistant'
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const mediaAssets = pgTable('media_assets', {
  id: serial('id').primaryKey(),
  filename: text('filename').notNull(),
  originalName: text('original_name').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  url: text('url').notNull(),
  folder: text('folder').notNull().default('general'),
  altText: text('alt_text').default(''),
  uploadedBy: text('uploaded_by').default(''),
  createdAt: timestamp('created_at').defaultNow(),
});

export const analyticsEvents = pgTable('analytics_events', {
  id: serial('id').primaryKey(),
  eventType: text('event_type').notNull(),
  path: text('path').notNull(),
  label: text('label').default(''),
  metadata: jsonb('metadata').$type<Record<string, unknown>>().default({}),
  createdAt: timestamp('created_at').defaultNow(),
});

export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  actorEmail: text('actor_email').notNull(),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').default(''),
  summary: text('summary').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});
