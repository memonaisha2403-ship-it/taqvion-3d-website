import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  chatbotConfig,
  chatbotFaqs,
  leadershipProfiles,
  pages,
  products,
  serviceCategories,
  services,
  siteConfigs,
  type AnimationConfig,
  type ContactConfig,
  type NavItemConfig,
  type PageSectionBlock,
  type SeoConfig,
  type ThemeConfig,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  primaryNavy: '#100c20',
  cyan: '#a9a5f3',
  electricCyan: '#f8ec9e',
  lightBackground: '#fcfcfc',
  lightCyan: '#e8e8e8',
  surfaceWhite: '#ffffff',
  displayFont: 'Inter',
  bodyFont: 'Inter',
  monoFont: 'JetBrains Mono',
  baseFontSize: 16,
  themeMode: 'hybrid',
  buttonRadius: '999px',
  cardRadius: '30px',
  heroBackgroundUrl: '',
};

export const DEFAULT_ANIMATION_CONFIG: AnimationConfig = {
  enabled: true,
  hero3dEnabled: true,
  service3dEnabled: true,
  intensity: 'medium',
  particleDensity: 900,
  globeRotationSpeed: 1,
  scrollParallax: true,
  respectReducedMotion: true,
};

export const DEFAULT_NAV_ITEMS: NavItemConfig[] = [
  { id: 'home', label: 'Home', path: '/', visible: true, sortOrder: 1 },
  { id: 'about', label: 'About', path: '/about', visible: true, sortOrder: 2 },
  { id: 'services', label: 'Services', path: '/services', visible: true, sortOrder: 3 },
  { id: 'products', label: 'Products', path: '/products', visible: true, sortOrder: 4 },
  { id: 'portfolio', label: 'Portfolio', path: '/portfolio', visible: true, sortOrder: 5 },
  { id: 'contact', label: 'Contact', path: '/contact', visible: true, sortOrder: 6 },
  {
    id: 'book-consultation',
    label: 'Book Consultation',
    path: '/book-consultation',
    visible: true,
    isPrimaryCta: true,
    sortOrder: 7,
  },
];

export const DEFAULT_CONTACT_CONFIG: ContactConfig = {
  whatsapp: '+91 74878 61240',
  phone: '+91 84607 68898',
  email: 'taqvion91@gmail.com',
  location: 'India · Serving Businesses Globally',
  officeHours: 'Mon – Sat · 10:00 AM – 7:00 PM IST',
  socialLinks: [
    { platform: 'Website', label: 'taqvion.site', url: 'https://taqvion.site/', visible: true },
    { platform: 'ERP Portal', label: 'taqvionerp.site', url: 'https://taqvionerp.site/', visible: true },
    { platform: 'LinkedIn', label: 'LinkedIn', url: 'https://linkedin.com', visible: true },
    { platform: 'Instagram', label: 'Instagram', url: 'https://instagram.com', visible: true },
    { platform: 'X', label: 'X (Twitter)', url: 'https://x.com', visible: false },
  ],
};

export const DEFAULT_SEO_CONFIG: SeoConfig = {
  siteTitle: 'TAQVION — AI & Technology Agency',
  titleSuffix: ' | TAQVION',
  defaultDescription:
    'TAQVION builds intelligent software, AI-powered systems, business automation and digital experiences that help businesses innovate, operate and grow.',
  ogImageUrl: '/assets/aistudio/logo_9b419a5f.jpeg',
  keywords:
    'TAQVION, AI Technology Agency, Custom Software, ERP, HMS, Billing Software, Cricket Auction Software, AI Automation',
};

const DEFAULT_HOME_SECTIONS: PageSectionBlock[] = [
  {
    id: 'hero',
    type: 'hero',
    title: 'Transforming Ideas Into Intelligent Digital Solutions.',
    subtitle:
      'TAQVION builds intelligent software, AI-powered systems, business automation and digital experiences that help businesses innovate, operate and grow.',
    layout: 'split',
    visible: true,
    sortOrder: 1,
    backgroundStyle: 'navy',
    content: {
      eyebrow: 'TAQVION AI & TECHNOLOGY AGENCY',
      primaryCtaLabel: 'Explore Our Solutions',
      primaryCtaPath: '/services',
      secondaryCtaLabel: 'Discover TAQVION',
      secondaryCtaPath: '/about',
      tertiaryCtaLabel: 'Book a Consultation',
      tertiaryCtaPath: '/book-consultation',
    },
  },
  {
    id: 'ticker',
    type: 'ticker',
    title: 'Capabilities Ticker',
    subtitle: '',
    layout: 'centered',
    visible: true,
    sortOrder: 2,
    backgroundStyle: 'navy',
    content: {
      items: [
        'AI',
        'SOFTWARE',
        'ERP',
        'CRM',
        'AUTOMATION',
        'WEB DEVELOPMENT',
        'MOBILE APPS',
        'DIGITAL TRANSFORMATION',
      ],
    },
  },
  {
    id: 'products_showcase',
    type: 'products_showcase',
    title: 'Our Flagship Software Products',
    subtitle:
      'TAQVION is not just a web development agency. It is a technology company building intelligent digital solutions and its own software products.',
    layout: 'bento',
    visible: true,
    sortOrder: 3,
    backgroundStyle: 'light',
    content: {
      eyebrow: 'Proprietary Product Ecosystem',
    },
  },
  {
    id: 'services_overview',
    type: 'services_overview',
    title: 'Engineering & AI Capabilities',
    subtitle:
      'From custom web platforms and mobile applications to autonomous AI agents and enterprise ERP systems.',
    layout: 'grid',
    visible: true,
    sortOrder: 4,
    backgroundStyle: 'white',
    content: {
      eyebrow: 'Six Core Practice Areas',
    },
  },
  {
    id: 'process_timeline',
    type: 'process_timeline',
    title: 'How TAQVION Delivers',
    subtitle: 'A structured five-step engineering lifecycle built for clarity, automation, and scale.',
    layout: 'centered',
    visible: true,
    sortOrder: 5,
    backgroundStyle: 'navy',
    content: {
      steps: [
        {
          step: '01',
          title: 'Understand the problem.',
          description: 'Analyze business workflows, bottlenecks, and operational goals before writing code.',
        },
        {
          step: '02',
          title: 'Plan the strategy.',
          description: 'Architect scalable data models, cloud topology, and integration milestones.',
        },
        {
          step: '03',
          title: 'Design and develop.',
          description: 'Craft clean interfaces and modular engineering across web, mobile, and enterprise systems.',
        },
        {
          step: '04',
          title: 'Automate and integrate.',
          description: 'Connect AI agents, WhatsApp workflows, APIs, and ERP pipelines for hands-free speed.',
        },
        {
          step: '05',
          title: 'Deliver and grow.',
          description: 'Deploy securely, monitor reliability, and iterate alongside your evolving business.',
        },
      ],
    },
  },
  {
    id: 'why_taqvion',
    type: 'why_taqvion',
    title: 'Why Businesses Choose TAQVION',
    subtitle: 'Product-grade engineering discipline combined with bespoke AI automation.',
    layout: 'grid',
    visible: true,
    sortOrder: 6,
    backgroundStyle: 'cyan_tint',
    content: {
      pillars: [
        {
          title: 'Product Engineering Mindset',
          description:
            'We architect custom client platforms with the same durability, security, and polish as our own commercial software suites.',
        },
        {
          title: 'Workflow-First AI & Automation',
          description:
            'Every chatbot, voice agent, and API integration is built around measurable operational efficiency rather than novelty.',
        },
        {
          title: 'Unified Multi-Platform Delivery',
          description:
            'Web portals, Flutter/native mobile apps, ERP backends, and cloud infrastructure engineered under one cohesive team.',
        },
        {
          title: 'Dedicated Lifecycle Support',
          description:
            'Direct collaboration from discovery through deployment, ongoing AMC, and technical scaling.',
        },
      ],
    },
  },
  {
    id: 'testimonials',
    type: 'testimonials',
    title: 'Client Perspectives',
    subtitle: 'Verified feedback published directly by our leadership team.',
    layout: 'grid',
    visible: true,
    sortOrder: 7,
    backgroundStyle: 'white',
    content: {},
  },
  {
    id: 'cta_banner',
    type: 'cta_banner',
    title: "Let's Build Something Great Together.",
    subtitle:
      'Discuss custom software, AI automation, or schedule a live walkthrough of TAQVION ERP, HMS, Billing, or Cricket Auction.',
    layout: 'centered',
    visible: true,
    sortOrder: 8,
    backgroundStyle: 'navy',
    content: {
      primaryLabel: 'Book a Consultation',
      primaryPath: '/book-consultation',
      secondaryLabel: 'Contact Our Team',
      secondaryPath: '/contact',
    },
  },
];

const DEFAULT_ABOUT_SECTIONS: PageSectionBlock[] = [
  {
    id: 'about_intro',
    type: 'rich_text',
    title: 'About TAQVION',
    subtitle: 'AI & Technology Agency Building Intelligent Software and Digital Products',
    layout: 'split',
    visible: true,
    sortOrder: 1,
    backgroundStyle: 'navy',
    content: {
      intro:
        'TAQVION is an AI and technology agency engineering custom software, intelligent automation, and scalable digital platforms for ambitious businesses worldwide. Alongside bespoke client engineering, TAQVION develops and operates its own flagship software products across ERP, Healthcare, Billing, and Sports Auction management.',
      mission:
        'To empower organizations with intelligent, dependable software and practical AI automation that simplify complex operations and accelerate sustainable growth.',
      vision:
        'To be a globally trusted technology company known equally for transformative custom engineering and category-defining digital products.',
      approach:
        'We begin by dissecting operational bottlenecks, mapping workflows, and designing cohesive architectures where clean interfaces, cloud infrastructure, and AI automation reinforce one another.',
      philosophy:
        'Technology should feel effortless to the end user while remaining uncompromisingly structured under the hood—modular, secure, maintainable, and built for real-world scale.',
      whyChoose: [
        'Full-spectrum execution from UI/UX and web/mobile engineering to cloud DevOps and AI agents.',
        'Proven product DNA forged through TAQVION ERP, TAQVION HMS, Billing & Inventory, and Cricket Auction.',
        'Transparent communication, milestone clarity, and long-term technical stewardship.',
      ],
    },
  },
  {
    id: 'about_timeline',
    type: 'process_timeline',
    title: 'Our Development Process',
    subtitle: 'Five disciplined stages from initial discovery to sustained growth.',
    layout: 'centered',
    visible: true,
    sortOrder: 2,
    backgroundStyle: 'light',
    content: {
      steps: DEFAULT_HOME_SECTIONS[4].content.steps,
    },
  },
  {
    id: 'about_leadership',
    type: 'leadership',
    title: 'Leadership',
    subtitle: 'Guided by hands-on founders committed to engineering excellence and client success.',
    layout: 'grid',
    visible: true,
    sortOrder: 3,
    backgroundStyle: 'white',
    content: {},
  },
];

const DEFAULT_PRIVACY_SECTIONS: PageSectionBlock[] = [
  {
    id: 'privacy_content',
    type: 'rich_text',
    title: 'Privacy Policy',
    subtitle: 'How TAQVION collects, safeguards, and handles consultation and product inquiry data.',
    layout: 'centered',
    visible: true,
    sortOrder: 1,
    backgroundStyle: 'white',
    content: {
      body: `TAQVION AI & Technology Agency respects your privacy and handles all personal and business contact information submitted through our consultation forms, project inquiry channels, and TAQVION AI Assistant with strict confidentiality.\n\n1. Information We Collect\nWhen you book a consultation, request a product demo, or opt in to share contact details during an AI Assistant session, we collect only the details you explicitly submit (such as your name, company name, email address, phone number, country, project scope, and preferred meeting schedule).\n\n2. How We Use Information\nSubmitted details are used solely to respond to your inquiry, schedule consultations, prepare technical proposals, and demonstrate TAQVION products (ERP, HMS, Billing & Inventory, or Cricket Auction). We never sell or rent your contact details to third parties.\n\n3. Data Security & Retention\nAll records are stored in encrypted server-side databases accessible only to authorized TAQVION personnel.\n\n4. Contact Us\nFor privacy inquiries or data deletion requests, contact taqvion91@gmail.com or call +91 84607 68898.`,
    },
  },
];

const DEFAULT_TERMS_SECTIONS: PageSectionBlock[] = [
  {
    id: 'terms_content',
    type: 'rich_text',
    title: 'Terms & Conditions',
    subtitle: 'Terms governing use of the TAQVION website, software demonstrations, and agency engagements.',
    layout: 'centered',
    visible: true,
    sortOrder: 1,
    backgroundStyle: 'white',
    content: {
      body: `By accessing the TAQVION website and digital product previews, you agree to the following terms.\n\n1. Intellectual Property\nThe TAQVION name, official logo, software architectures, product interfaces (TAQVION ERP, TAQVION HMS, TAQVION Billing & Inventory, TAQVION Cricket Auction), and editorial materials remain the intellectual property of TAQVION AI & Technology Agency.\n\n2. Project Scopes & Commercial Agreements\nAll custom software development, AI integration, and enterprise product licensing engagements are governed by mutually executed statements of work and service agreements.\n\n3. Product Demonstrations\nInteractive previews showcased on this website illustrate platform capabilities and workflows. Production deployments are configured to each client's specific operational requirements.\n\n4. Contact\nQuestions regarding these terms may be directed to taqvion91@gmail.com.`,
    },
  },
];

interface SeedCategoryInput {
  code: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon3d: string;
  sortOrder: number;
  items: Array<{
    slug: string;
    name: string;
    shortDescription: string;
    fullDescription: string;
    icon3d: string;
    features: string[];
    technologies: string[];
    benefits: string[];
  }>;
}

const DEFAULT_SERVICE_CATEGORIES: SeedCategoryInput[] = [
  {
    code: 'A',
    slug: 'web-software',
    name: 'Web & Software',
    tagline: 'High-performance websites, portals, and bespoke software engineered for scale.',
    description:
      'From conversion-focused corporate websites and e-commerce storefronts to full-stack custom web applications and enterprise portals.',
    icon3d: 'globe',
    sortOrder: 1,
    items: [
      {
        slug: 'website-development',
        name: 'Website Development',
        shortDescription: 'Fast, responsive, SEO-ready corporate websites engineered to establish authority and drive leads.',
        fullDescription:
          'We design and build custom corporate websites with modern frontend frameworks, semantic SEO architecture, responsive layouts across every device, and CMS manageability.',
        icon3d: 'globe',
        features: ['Responsive mobile-first layout', 'Technical SEO & structured data', 'CMS content control', 'Performance & Core Web Vitals optimization'],
        technologies: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'PostgreSQL'],
        benefits: ['Stronger brand credibility', 'Higher search discoverability', 'Effortless content updates'],
      },
      {
        slug: 'e-commerce-development',
        name: 'E-commerce Development',
        shortDescription: 'Scalable online storefronts with smooth checkout, inventory sync, and payment integration.',
        fullDescription:
          'Complete B2C and B2B e-commerce platforms featuring catalog filtering, cart and checkout pipelines, payment gateway integration, order tracking, and ERP inventory synchronization.',
        icon3d: 'cube',
        features: ['Product catalog & variant management', 'Secure payment gateways', 'Order & shipment workflows', 'Inventory & GST billing sync'],
        technologies: ['React', 'Node.js', 'PostgreSQL', 'Stripe / Razorpay', 'REST APIs'],
        benefits: ['Streamlined digital sales', 'Real-time stock accuracy', 'Frictionless customer checkout'],
      },
      {
        slug: 'custom-web-applications',
        name: 'Custom Web Applications',
        shortDescription: 'Tailor-made SaaS platforms and interactive web tools built around your exact operations.',
        fullDescription:
          'Browser-based software engineered specifically for your team and customers—featuring role-based dashboards, real-time analytics, and secure cloud APIs.',
        icon3d: 'prism',
        features: ['Role-based access control', 'Interactive data dashboards', 'Real-time notifications', 'Modular API architecture'],
        technologies: ['React', 'TypeScript', 'Express', 'PostgreSQL', 'WebSockets'],
        benefits: ['Zero off-the-shelf compromises', 'Unified team workflows', 'Scales smoothly with growth'],
      },
      {
        slug: 'software-development',
        name: 'Software Development',
        shortDescription: 'End-to-end bespoke software engineering built for reliability, security, and maintainability.',
        fullDescription:
          'Full lifecycle software engineering covering requirements modeling, database architecture, automated testing, deployment, and long-term evolution.',
        icon3d: 'cube',
        features: ['Clean modular architecture', 'Relational database design', 'Automated backups & security hardening', 'Comprehensive documentation'],
        technologies: ['TypeScript', 'Node.js', 'Python', 'PostgreSQL', 'Docker'],
        benefits: ['Long-term maintainability', 'Reduced operational bottlenecks', 'Full ownership of workflows'],
      },
      {
        slug: 'business-portals',
        name: 'Business Portals',
        shortDescription: 'Secure client, vendor, partner, and employee portals for seamless self-service.',
        fullDescription:
          'Dedicated digital portals enabling customers, suppliers, or internal departments to submit requests, download invoices, monitor statuses, and collaborate securely.',
        icon3d: 'cloud',
        features: ['Authenticated multi-role access', 'Document & invoice center', 'Ticket & request tracking', 'Audit logs & reporting'],
        technologies: ['React', 'TypeScript', 'PostgreSQL', 'Auth & RBAC', 'Cloud Storage'],
        benefits: ['Fewer manual support calls', 'Transparent stakeholder access', 'Centralized auditability'],
      },
    ],
  },
  {
    code: 'B',
    slug: 'ai-automation',
    name: 'AI & Automation',
    tagline: 'Practical AI agents, chatbots, voice systems, and automated business workflows.',
    description:
      'Eliminate repetitive manual tasks and deliver instant 24/7 customer engagement with production-ready AI and workflow automation.',
    icon3d: 'neural',
    sortOrder: 2,
    items: [
      {
        slug: 'ai-chatbots',
        name: 'AI Chatbots',
        shortDescription: 'Knowledge-grounded conversational assistants that answer questions and capture qualified leads.',
        fullDescription:
          'Custom AI chatbots trained securely on your business documents, product catalog, and FAQs—capable of qualifying prospects, booking appointments, and escalating to human teams.',
        icon3d: 'neural',
        features: ['Grounded company knowledge base', 'Multi-turn contextual memory', 'Consent-based lead capture', 'Human escalation & WhatsApp handoff'],
        technologies: ['Google Gemini', 'TypeScript', 'Node.js', 'PostgreSQL', 'Streaming APIs'],
        benefits: ['Instant 24/7 response times', 'Higher lead conversion', 'Reduced repetitive support load'],
      },
      {
        slug: 'ai-voice-agents',
        name: 'AI Voice Agents',
        shortDescription: 'Natural, low-latency voice assistants for inbound inquiries, appointment booking, and follow-ups.',
        fullDescription:
          'Intelligent conversational voice agents engineered to handle customer phone interactions, qualify inquiries, confirm bookings, and sync outcomes directly into your CRM.',
        icon3d: 'neural',
        features: ['Low-latency speech processing', 'Appointment & reservation routing', 'CRM transcript logging', 'Smart human transfer'],
        technologies: ['Multimodal AI', 'WebRTC / Telephony', 'Node.js', 'CRM Webhooks'],
        benefits: ['Never miss inbound calls', 'Consistent customer experience', 'Automated call summaries'],
      },
      {
        slug: 'ai-automation',
        name: 'AI Automation',
        shortDescription: 'Intelligent document parsing, classification, drafting, and decision pipelines.',
        fullDescription:
          'Embed AI directly inside your internal operations—automating invoice extraction, support triage, report summarization, and structured data routing.',
        icon3d: 'neural',
        features: ['Document & PDF data extraction', 'Automated classification & routing', 'Structured JSON output pipelines', 'Human-in-the-loop review queues'],
        technologies: ['Gemini API', 'Python / Node.js', 'Queue Workers', 'PostgreSQL'],
        benefits: ['Hours saved daily per team', 'Fewer manual entry errors', 'Faster turnaround times'],
      },
      {
        slug: 'whatsapp-automation',
        name: 'WhatsApp Automation',
        shortDescription: 'Automated WhatsApp notifications, order updates, report delivery, and interactive flows.',
        fullDescription:
          'Connect your ERP, HMS, billing, or CRM directly to WhatsApp Business APIs for automated invoice sharing, diagnostic PDF reports, booking reminders, and interactive customer journeys.',
        icon3d: 'neural',
        features: ['Automated PDF & invoice dispatch', 'Interactive menu flows', 'Appointment & payment reminders', 'CRM conversation sync'],
        technologies: ['WhatsApp Business API', 'Webhooks', 'Node.js', 'Queue Automation'],
        benefits: ['High customer open rates', 'Instant report & receipt delivery', 'Streamlined follow-ups'],
      },
      {
        slug: 'workflow-automation',
        name: 'Workflow Automation',
        shortDescription: 'Connect disconnected tools and automate repetitive cross-department handoffs.',
        fullDescription:
          'Replace spreadsheet copy-pasting with reliable event-driven workflows linking forms, CRM, accounting, inventory, email, and team notifications.',
        icon3d: 'cube',
        features: ['Trigger-based task pipelines', 'Cross-app webhook orchestration', 'Scheduled reporting jobs', 'Error alerting & retry logic'],
        technologies: ['Node.js', 'REST / Webhooks', 'n8n / Custom Workers', 'PostgreSQL'],
        benefits: ['Zero manual data re-entry', 'Consistent process execution', 'Real-time operational visibility'],
      },
      {
        slug: 'ai-integration',
        name: 'AI Integration',
        shortDescription: 'Integrate LLM capabilities securely into your existing web, mobile, or ERP software.',
        fullDescription:
          'Upgrade existing business platforms with server-side AI search, smart recommendations, natural language analytics queries, and assistant copilots.',
        icon3d: 'neural',
        features: ['Server-side API key protection', 'Semantic search & embeddings', 'Context-aware product assistants', 'Usage logging & guardrails'],
        technologies: ['@google/genai', 'Vector Search', 'Express / Next.js', 'PostgreSQL'],
        benefits: ['Modernizes legacy tools', 'Protected enterprise data boundaries', 'Measurable team productivity'],
      },
    ],
  },
  {
    code: 'C',
    slug: 'erp-crm',
    name: 'ERP & CRM',
    tagline: 'Unified enterprise resource planning, customer pipelines, and inventory control.',
    description:
      'Centralize sales, purchases, inventory, billing, HR, and customer relationships inside systems built specifically around your business model.',
    icon3d: 'cube',
    sortOrder: 3,
    items: [
      {
        slug: 'erp-development',
        name: 'ERP Development',
        shortDescription: 'Custom multi-department ERP systems unifying finance, inventory, operations, and reporting.',
        fullDescription:
          'End-to-end ERP platforms tailored to manufacturing, trading, retail, healthcare, or service organizations—combining role-based access, approvals, GST compliance, and live dashboards.',
        icon3d: 'cube',
        features: ['Multi-branch & warehouse control', 'Sales, purchase & GST billing', 'Role & approval hierarchies', 'Executive financial & stock reports'],
        technologies: ['React', 'TypeScript', 'PostgreSQL', 'Node.js', 'Barcode / QR'],
        benefits: ['Single source of operational truth', 'Accurate real-time margins', 'Eliminates siloed spreadsheets'],
      },
      {
        slug: 'crm-development',
        name: 'CRM Development',
        shortDescription: 'Lead pipelines, follow-up reminders, client histories, and team performance tracking.',
        fullDescription:
          'Custom CRM solutions matched to your sales motion—capturing leads from web, WhatsApp, and phone while tracking quotations, follow-ups, and conversions.',
        icon3d: 'cube',
        features: ['Visual lead & deal pipelines', 'Automated follow-up scheduling', 'Quotation & proposal tracking', 'Communication & activity logs'],
        technologies: ['React', 'PostgreSQL', 'WhatsApp & Email Sync', 'REST APIs'],
        benefits: ['Zero dropped leads', 'Predictable sales forecasting', 'Faster quote-to-close cycles'],
      },
      {
        slug: 'business-management-systems',
        name: 'Business Management Systems',
        shortDescription: 'Integrated internal operations hubs for projects, approvals, HR, and compliance.',
        fullDescription:
          'Centralized digital workspaces tailored to service firms, institutions, and multi-unit enterprises requiring structured workflows and clear accountability.',
        icon3d: 'prism',
        features: ['Task & project tracking', 'Staff & attendance workflows', 'Document & policy repositories', 'Custom KPI dashboards'],
        technologies: ['TypeScript', 'React', 'PostgreSQL', 'RBAC'],
        benefits: ['Clear operational accountability', 'Faster internal approvals', 'Organized institutional memory'],
      },
      {
        slug: 'inventory-management',
        name: 'Inventory Management',
        shortDescription: 'Real-time stock tracking, barcode/QR labeling, low-stock alerts, and warehouse transfers.',
        fullDescription:
          'Precision inventory systems supporting batch tracking, supplier management, thermal label printing, stock audits, and multi-location valuation.',
        icon3d: 'cube',
        features: ['Barcode & QR stock scanning', 'Low-stock reorder alerts', 'Batch, expiry & SKU tracking', 'Stock movement & audit trails'],
        technologies: ['React', 'Node.js', 'PostgreSQL', 'Thermal Print / Barcode'],
        benefits: ['Prevents stockouts & overstocking', 'Speeds up warehouse dispatch', 'Eliminates shrinkage surprises'],
      },
      {
        slug: 'custom-enterprise-software',
        name: 'Custom Enterprise Software',
        shortDescription: 'Mission-critical software engineered for complex multi-department organizations.',
        fullDescription:
          'High-security enterprise software architectures designed for strict auditability, legacy system integration, custom reporting, and high concurrent usage.',
        icon3d: 'cloud',
        features: ['Granular permissions & audit logs', 'Legacy ERP/API connectors', 'Custom export & compliance engines', 'High-availability cloud deployment'],
        technologies: ['TypeScript', 'PostgreSQL', 'Cloud Infrastructure', 'Docker'],
        benefits: ['Tailored to regulatory needs', 'Seamless data migration', 'Dependable long-term scaling'],
      },
    ],
  },
  {
    code: 'D',
    slug: 'mobile-applications',
    name: 'Mobile Applications',
    tagline: 'Fluid native and cross-platform mobile apps for Android and iOS.',
    description:
      'Deliver intuitive mobile experiences for customers, field teams, doctors, or store operators with reliable offline sync and crisp interfaces.',
    icon3d: 'mobile',
    sortOrder: 4,
    items: [
      {
        slug: 'android-applications',
        name: 'Android Applications',
        shortDescription: 'High-performance Android apps tailored for consumer engagement and field operations.',
        fullDescription:
          'Clean, responsive Android applications engineered for diverse screen sizes, hardware integrations (scanners, thermal Bluetooth printers), and Play Store readiness.',
        icon3d: 'mobile',
        features: ['Material-aligned responsive UI', 'Bluetooth printer & scanner support', 'Push notifications & deep links', 'Offline-capable local caching'],
        technologies: ['Kotlin', 'Flutter', 'Firebase', 'REST / GraphQL APIs'],
        benefits: ['Broad reach across Android devices', 'Hardware-ready field workflows', 'Smooth everyday usability'],
      },
      {
        slug: 'ios-applications',
        name: 'iOS Applications',
        shortDescription: 'Refined iPhone and iPad applications adhering strictly to Apple ergonomics and App Store standards.',
        fullDescription:
          'Fast, secure iOS applications delivering crisp animations, biometric authentication, real-time cloud synchronization, and App Store compliance.',
        icon3d: 'mobile',
        features: ['Fluid gesture & layout polish', 'Face ID / biometric auth', 'Real-time backend sync', 'App Store release management'],
        technologies: ['Swift', 'Flutter', 'REST APIs', 'Cloud Push'],
        benefits: ['Premium customer touchpoint', 'High user retention', 'Enterprise security compliance'],
      },
      {
        slug: 'flutter-applications',
        name: 'Flutter Applications',
        shortDescription: 'Single-codebase Flutter apps delivering native 60fps performance on both Android and iOS.',
        fullDescription:
          'Accelerate mobile launches with a unified Flutter architecture sharing business logic, custom design systems, and real-time API integrations across platforms.',
        icon3d: 'mobile',
        features: ['Unified Android & iOS codebase', 'Custom branded UI components', 'Fast iteration & feature parity', 'Clean state management'],
        technologies: ['Flutter', 'Dart', 'Firebase', 'PostgreSQL Backends'],
        benefits: ['Faster time to market', 'Lower maintenance cost', 'Consistent brand experience'],
      },
      {
        slug: 'cross-platform-applications',
        name: 'Cross-platform Applications',
        shortDescription: 'Cohesive mobile, tablet, and web companion apps synchronized in real time.',
        fullDescription:
          'Multi-device ecosystems connecting mobile operators, web administrators, and customer apps through one shared backend and authentication layer.',
        icon3d: 'mobile',
        features: ['Shared API & data sync', 'Multi-device responsive layouts', 'Push alerts & live updates', 'Role-specific mobile views'],
        technologies: ['Flutter', 'React Native', 'React PWA', 'Node.js'],
        benefits: ['Connected mobile & desktop teams', 'Unified user accounts', 'Scalable multi-platform roadmap'],
      },
    ],
  },
  {
    code: 'E',
    slug: 'design',
    name: 'Design',
    tagline: 'Intentional UI/UX, product interfaces, websites, and digital brand identities.',
    description:
      'Design systems that balance futuristic visual authority with effortless everyday clarity across web, SaaS, and mobile products.',
    icon3d: 'prism',
    sortOrder: 5,
    items: [
      {
        slug: 'ui-ux-design',
        name: 'UI/UX Design',
        shortDescription: 'User research, wireframes, interactive prototypes, and scalable design systems.',
        fullDescription:
          'Human-centered interface architecture focused on reducing cognitive friction, clarifying complex SaaS workflows, and establishing measurable conversion paths.',
        icon3d: 'prism',
        features: ['User journey & workflow mapping', 'Interactive clickable prototypes', 'Component design systems', 'Accessibility & contrast compliance'],
        technologies: ['Figma', 'Design Tokens', 'Interactive Prototyping', 'Usability Testing'],
        benefits: ['Higher user adoption', 'Faster engineering handoff', 'Reduced onboarding friction'],
      },
      {
        slug: 'website-design',
        name: 'Website Design',
        shortDescription: 'Editorial and 3D-enhanced corporate web design built to make an unforgettable first impression.',
        fullDescription:
          'Distinctive visual direction, structured typography, and responsive grid systems crafted specifically for technology-forward brands.',
        icon3d: 'prism',
        features: ['Custom visual art direction', 'Responsive desktop-to-mobile layouts', 'Conversion-focused hierarchy', 'Interactive motion specification'],
        technologies: ['Figma', 'Tailwind Design Tokens', 'WebGL Art Direction'],
        benefits: ['Immediate market differentiation', 'Clearer value communication', 'Higher visitor engagement'],
      },
      {
        slug: 'application-design',
        name: 'Application Design',
        shortDescription: 'Clean, scannable dashboards and mobile workflows designed for daily operational speed.',
        fullDescription:
          'Specialized SaaS, ERP, healthcare, and mobile app UI design prioritizing data clarity, keyboard/touch ergonomics, and zero visual noise.',
        icon3d: 'prism',
        features: ['Complex table & dashboard ergonomics', 'Mobile touch-target precision', 'Role-specific interface views', 'Dark & light theme pairing'],
        technologies: ['Figma', 'Component Libraries', 'Design Systems'],
        benefits: ['Faster operator task completion', 'Fewer user input mistakes', 'Cohesive multi-screen polish'],
      },
      {
        slug: 'branding-digital-identity',
        name: 'Branding and Digital Identity',
        shortDescription: 'Cohesive visual identities, brand guidelines, typography systems, and digital collateral.',
        fullDescription:
          'Strategic brand identity systems defining color discipline, typographic voice, visual motifs, and digital presentation guidelines.',
        icon3d: 'prism',
        features: ['Visual identity guidelines', 'Color & typography architecture', 'Social & pitch deck templates', 'Digital brand consistency'],
        technologies: ['Brand Systems', 'Vector Guidelines', 'Digital Collateral'],
        benefits: ['Memorable market positioning', 'Consistent multi-channel presence', 'Enterprise-ready presentation'],
      },
    ],
  },
  {
    code: 'F',
    slug: 'cloud-technology',
    name: 'Cloud & Technology',
    tagline: 'Resilient cloud infrastructure, API integrations, DevOps, consulting, and AMC.',
    description:
      'Keep your digital infrastructure fast, interconnected, secure, and continuously supported after launch.',
    icon3d: 'cloud',
    sortOrder: 6,
    items: [
      {
        slug: 'cloud-infrastructure',
        name: 'Cloud Infrastructure',
        shortDescription: 'Scalable, secure cloud deployments engineered for uptime, backups, and cost efficiency.',
        fullDescription:
          'Architecture and management of cloud servers, managed databases, SSL/TLS routing, automated backups, and performance monitoring.',
        icon3d: 'cloud',
        features: ['Managed database & server setup', 'Automated backup strategies', 'Security & firewall hardening', 'Autoscaling architecture'],
        technologies: ['Google Cloud', 'AWS', 'PostgreSQL', 'Linux / Nginx'],
        benefits: ['High uptime reliability', 'Protected customer data', 'Predictable infrastructure scaling'],
      },
      {
        slug: 'api-integration',
        name: 'API Integration',
        shortDescription: 'Connect payment gateways, WhatsApp, ERPs, shipping partners, and third-party SaaS.',
        fullDescription:
          'Clean, fault-tolerant REST, GraphQL, and webhook integrations unifying external platforms with your core database and operational tools.',
        icon3d: 'cloud',
        features: ['Payment, GST & logistics APIs', 'Webhook signature verification', 'Rate-limit & retry handling', 'Bi-directional data sync'],
        technologies: ['Node.js', 'TypeScript', 'REST / Webhooks', 'OAuth 2.0'],
        benefits: ['Eliminates manual bridge work', 'Accurate cross-system sync', 'Extends platform capabilities'],
      },
      {
        slug: 'devops',
        name: 'DevOps',
        shortDescription: 'CI/CD pipelines, containerization, automated deployments, and environment parity.',
        fullDescription:
          'Streamline engineering velocity with containerized builds, automated quality checks, zero-downtime releases, and centralized observability.',
        icon3d: 'cloud',
        features: ['Automated CI/CD workflows', 'Docker containerization', 'Environment secret governance', 'Uptime & log alerting'],
        technologies: ['Docker', 'GitHub Actions', 'Cloud Run', 'Nginx'],
        benefits: ['Faster, safer releases', 'Repeatable deployments', 'Rapid issue diagnostics'],
      },
      {
        slug: 'it-consulting',
        name: 'IT Consulting',
        shortDescription: 'Technical architecture audits, build-vs-buy advisory, and digital transformation roadmaps.',
        fullDescription:
          'Senior technical guidance helping founders and leadership teams select the right stack, modernize legacy systems, and plan realistic delivery phases.',
        icon3d: 'cloud',
        features: ['Architecture & stack advisory', 'Workflow digitization audits', 'Security & scalability reviews', 'Phased roadmap planning'],
        technologies: ['Enterprise Architecture', 'AI Readiness', 'Cloud Strategy'],
        benefits: ['Avoids costly rebuilds', 'Clear investment priorities', 'Aligned business & tech teams'],
      },
      {
        slug: 'amc-technical-support',
        name: 'AMC and Technical Support',
        shortDescription: 'Ongoing Annual Maintenance Contracts for updates, monitoring, backups, and enhancements.',
        fullDescription:
          'Dedicated post-launch technical support keeping your websites, custom applications, and enterprise portals updated, secure, and evolving.',
        icon3d: 'cloud',
        features: ['Proactive security & dependency updates', 'Scheduled database & file backups', 'Priority bug resolution', 'Continuous feature enhancements'],
        technologies: ['Monitoring', 'SLA Support', 'Full-Stack Maintenance'],
        benefits: ['Peace of mind post-launch', 'Protected long-term uptime', 'Responsive engineering partner'],
      },
    ],
  },
];

const DEFAULT_PRODUCTS = [
  {
    slug: 'erp',
    code: '01',
    name: 'TAQVION ERP',
    positioning: 'Complete Business Management. One Intelligent Platform.',
    summary:
      'A unified enterprise resource planning platform bringing inventory, sales, purchases, GST billing, CRM, HR, barcode/QR workflows, and business automation into one portal.',
    description:
      'TAQVION ERP connects every department in real time—giving business owners, finance teams, warehouse operators, and sales managers complete operational visibility across multi-industry workflows.',
    websiteUrl: 'https://taqvionerp.site/',
    primaryCtaLabel: 'Explore TAQVION ERP',
    secondaryCtaLabel: 'Request ERP Demo',
    showcaseTheme: 'erp',
    sortOrder: 1,
    isPublished: true,
    pricingNote: 'Configurable per industry modules and user seats. Managed via Admin.',
    features: [
      { title: 'Inventory Management', description: 'Real-time stock levels, warehouse tracking, batch control, and reorder thresholds.', category: 'Operations' },
      { title: 'Sales Management', description: 'Quotations, sales orders, dispatch tracking, and customer invoicing.', category: 'Revenue' },
      { title: 'Purchase Management', description: 'Vendor management, purchase orders, GRN verification, and supplier payables.', category: 'Procurement' },
      { title: 'Billing and GST', description: 'GST-compliant invoicing, tax summaries, credit/debit notes, and ledger reconciliation.', category: 'Finance' },
      { title: 'CRM', description: 'Lead pipelines, follow-up tracking, customer history, and conversion workflows.', category: 'Growth' },
      { title: 'HR Management', description: 'Employee profiles, attendance logs, leave workflows, and payroll structure.', category: 'People' },
      { title: 'Barcode and QR', description: 'Instant barcode and QR code generation, scanning, and label printing.', category: 'Warehouse' },
      { title: 'Business Reports', description: 'Financial statements, stock valuation, GST returns, and operational analytics.', category: 'Intelligence' },
      { title: 'Automation', description: 'Automated stock alerts, approval triggers, and notification workflows.', category: 'Efficiency' },
      { title: 'Multi-industry business solutions', description: 'Adaptable industry configurations tailored for retail, distribution, manufacturing, and services.', category: 'Scale' },
    ],
    panels: [
      {
        id: 'overview',
        title: 'Executive Command',
        role: 'Business Owner & Management',
        description: 'Live visibility across revenue, receivables, payables, stock movement, and pending approvals.',
        workflows: ['Sales & Purchase Summary', 'GST Tax Readiness', 'Branch Performance Comparison'],
      },
      {
        id: 'inventory',
        title: 'Inventory & Barcode Hub',
        role: 'Warehouse & Store Teams',
        description: 'Track SKU quantities, generate QR/barcode labels, and manage inter-warehouse transfers.',
        workflows: ['SKU Stock Ledger', 'Barcode & QR Generation', 'Reorder Threshold Alerts'],
      },
      {
        id: 'crm_hr',
        title: 'CRM & HR Operations',
        role: 'Sales & People Operations',
        description: 'Keep customer pipelines moving while managing team attendance and roles in the same platform.',
        workflows: ['Lead to Quote Conversion', 'Customer Follow-up Log', 'Staff Attendance & Roles'],
      },
    ],
    media: [],
  },
  {
    slug: 'hms',
    code: '02',
    name: 'TAQVION HMS',
    positioning: 'Intelligent Hospital Management. Connected Healthcare Operations.',
    summary:
      'A connected healthcare operations platform linking Hospital Administration, Doctors, Reception, Laboratory, and Medical/Pharmacy teams in real time.',
    description:
      'TAQVION HMS streamlines every clinical and administrative touchpoint—from patient registration and appointments to diagnostic lab workflows, pharmacy dispensing, hospital billing, video consultations, and WhatsApp PDF report sharing.',
    websiteUrl: '',
    primaryCtaLabel: 'Explore HMS',
    secondaryCtaLabel: 'Request Hospital Demo',
    showcaseTheme: 'hms',
    sortOrder: 2,
    isPublished: true,
    pricingNote: 'Modular deployment tailored to clinic or multi-department hospital scale.',
    features: [
      { title: 'Patient management', description: 'Unified patient profiles, visit history, vitals, and clinical timeline.', category: 'Clinical' },
      { title: 'Patient registration', description: 'Fast OPD/IPD intake with unique patient IDs and demographic capture.', category: 'Front Desk' },
      { title: 'Appointment management', description: 'Doctor slot scheduling, queue coordination, and visit status updates.', category: 'Scheduling' },
      { title: 'Doctor management', description: 'Doctor rosters, department mapping, consultation fees, and availability.', category: 'Staff' },
      { title: 'Department management', description: 'Structured hospital departments with dedicated workflows and permissions.', category: 'Admin' },
      { title: 'Laboratory workflows', description: 'Test orders, sample tracking, structured diagnostic entry, and verification.', category: 'Diagnostics' },
      { title: 'Medical and pharmacy workflows', description: 'Prescription fulfillment, batch stock control, and pharmacy billing.', category: 'Pharmacy' },
      { title: 'Hospital billing', description: 'Consolidated consultation, lab, pharmacy, and service invoicing.', category: 'Finance' },
      { title: 'Patient records', description: 'Secure digital medical history accessible across authorized care teams.', category: 'Records' },
      { title: 'PDF reports', description: 'Clean branded diagnostic and discharge PDF report generation.', category: 'Documents' },
      { title: 'WhatsApp report sharing', description: 'Instant, convenient delivery of PDF lab reports and receipts via WhatsApp.', category: 'Communication' },
      { title: 'Video consultations', description: 'Integrated remote doctor-patient video consultation workflows.', category: 'Telehealth' },
      { title: 'Hospital-specific access control', description: 'Strict role-based isolation across administration, clinicians, lab, and pharmacy.', category: 'Security' },
    ],
    panels: [
      {
        id: 'admin',
        title: 'Hospital Administration',
        role: 'Medical Director & Admin',
        description: 'Govern departments, doctor schedules, hospital-specific access control, and consolidated billing.',
        workflows: ['Department Configuration', 'Role & Access Governance', 'Revenue & Billing Overview'],
      },
      {
        id: 'doctor',
        title: 'Doctor',
        role: 'Physicians & Specialists',
        description: 'Review queued appointments, patient medical records, digital prescriptions, and video consultations.',
        workflows: ['Patient Clinical History', 'Digital Prescription & Lab Orders', 'Video Consultation Room'],
      },
      {
        id: 'reception',
        title: 'Reception',
        role: 'Front Desk & Intake',
        description: 'Handle rapid patient registration, appointment booking, token queues, and OPD billing.',
        workflows: ['New Patient Registration', 'Appointment Slot Assignment', 'Reception Billing Desk'],
      },
      {
        id: 'laboratory',
        title: 'Laboratory',
        role: 'Pathology & Diagnostics',
        description: 'Process ordered tests, record verified results, generate PDF reports, and share via WhatsApp.',
        workflows: ['Sample & Test Queue', 'Verified PDF Report Generation', 'WhatsApp Report Dispatch'],
      },
      {
        id: 'pharmacy',
        title: 'Medical / Pharmacy',
        role: 'Dispensary & Inventory',
        description: 'Receive doctor prescriptions directly, manage medicine batches, and issue pharmacy bills.',
        workflows: ['Prescription Dispensing', 'Medicine Stock & Expiry Control', 'Pharmacy Counter Billing'],
      },
    ],
    media: [],
  },
  {
    slug: 'billing',
    code: '03',
    name: 'TAQVION Billing & Inventory',
    positioning: 'Smarter Billing. Better Inventory. Faster Business.',
    summary:
      'High-speed billing, GST invoicing, A4/A5/custom invoice formatting, barcode & QR label printing, and thermal/Bluetooth printer support.',
    description:
      'Built for retail counters, wholesalers, and growing stores that need effortless invoice creation, real-time sales & purchase control, GST readiness, and reliable hardware printing.',
    websiteUrl: '',
    primaryCtaLabel: 'Explore Billing Software',
    secondaryCtaLabel: 'Request Demo',
    showcaseTheme: 'billing',
    sortOrder: 3,
    isPublished: true,
    pricingNote: 'Flexible licensing for single-store counters or multi-terminal retail setups.',
    features: [
      { title: 'Smart billing', description: 'Fast keyboard & barcode-driven checkout with instant tax and discount calculation.', category: 'POS' },
      { title: 'Invoice creation', description: 'Clean professional invoices generated in seconds with customer history.', category: 'Billing' },
      { title: 'A4, A5 and custom invoice formats', description: 'Switch effortlessly between full A4 statements, compact A5 sheets, and thermal rolls.', category: 'Formats' },
      { title: 'Inventory management', description: 'Live stock updates on every sale and purchase entry.', category: 'Stock' },
      { title: 'Sales and purchase', description: 'Track daily sales invoices alongside supplier purchase bills.', category: 'Operations' },
      { title: 'GST management', description: 'HSN/SAC codes, CGST/SGST/IGST splits, and GST-ready summaries.', category: 'Tax' },
      { title: 'Barcode generation', description: 'Generate custom product barcodes for rapid counter scanning.', category: 'Labels' },
      { title: 'QR code generation', description: 'Embed scannable QR codes on product tags and invoices.', category: 'Labels' },
      { title: 'Product label printing', description: 'Print formatted price, SKU, and barcode/QR shelf & item stickers.', category: 'Hardware' },
      { title: 'Thermal printing', description: '58mm and 80mm thermal receipt printing for fast retail counters.', category: 'Hardware' },
      { title: 'Bluetooth and wired printer support', description: 'Seamless printing over USB wired setups and portable Bluetooth printers.', category: 'Hardware' },
      { title: 'Business analytics', description: 'Monitor top-selling items, daily cashflow, and category trends.', category: 'Analytics' },
      { title: 'Reports', description: 'Exportable sales, purchase, tax, and inventory valuation reports.', category: 'Reporting' },
      { title: 'Customer management', description: 'Customer profiles, credit balances, and purchase history lookup.', category: 'CRM' },
    ],
    panels: [
      {
        id: 'invoice_formats',
        title: 'A4, A5 & Thermal Invoices',
        role: 'Billing Counter',
        description: 'Generate compliant GST invoices formatted cleanly for A4 laser, A5 compact, or thermal printers.',
        workflows: ['A4 Tax Invoice', 'A5 Half-Sheet Bill', '80mm Thermal Receipt'],
      },
      {
        id: 'barcode_labels',
        title: 'Barcode, QR & Label Printing',
        role: 'Stock & Packaging',
        description: 'Create scannable barcode and QR stickers with SKU, MRP, and batch labels ready for Bluetooth or wired printers.',
        workflows: ['Barcode Generation', 'QR Label Preview', 'Thermal & Wired Print Queue'],
      },
    ],
    media: [],
  },
  {
    slug: 'cricket-auction',
    code: '04',
    name: 'TAQVION Cricket Auction',
    positioning: 'Make Every Auction Smarter, Faster and More Exciting.',
    summary:
      'A real-time stadium-grade cricket auction and tournament platform with dedicated Auctioneer, Team Owner, Assistant, Scorer, and Organizer dashboards.',
    description:
      'Engineered for cricket leagues and tournament organizers to run live bidding smoothly—supporting player pools, purse limits, multi-role panels, round-robin, second-leg, and knockout tournament formats with instant auction statistics.',
    websiteUrl: '',
    primaryCtaLabel: 'Explore Cricket Auction',
    secondaryCtaLabel: 'Request Demo',
    showcaseTheme: 'cricket',
    sortOrder: 4,
    isPublished: true,
    pricingNote: 'Available per tournament season or white-label league licensing.',
    features: [
      { title: 'Live cricket auctions', description: 'High-energy live auction stage built for big screens and remote bidders.', category: 'Live Stage' },
      { title: 'Real-time bidding', description: 'Instant synchronized bid increments, sold/unsold calls, and purse updates.', category: 'Bidding' },
      { title: 'Player management', description: 'Player registration, base price tiers, roles, and category pools.', category: 'Roster' },
      { title: 'Team management', description: 'Franchise profiles, squad caps, remaining purse, and max-bid calculations.', category: 'Teams' },
      { title: 'Team owner dashboard', description: 'Live purse tracker, squad balance view, and real-time bidding controls.', category: 'Role Panel' },
      { title: 'Auctioneer panel', description: 'Dedicated control room to spotlight players, increment bids, and hammer sales.', category: 'Role Panel' },
      { title: 'Assistant panel', description: 'Co-operator panel for rapid player queuing, corrections, and verification.', category: 'Role Panel' },
      { title: 'Scorer panel', description: 'Tournament match scoring and live fixture result recording.', category: 'Role Panel' },
      { title: 'Organizer dashboard', description: 'Master league governance across teams, rules, fixtures, and finances.', category: 'Role Panel' },
      { title: 'Round-robin tournaments', description: 'Automated group-stage scheduling and points table tracking.', category: 'Formats' },
      { title: 'Second-leg tournaments', description: 'Support for multi-leg and re-auction league phases.', category: 'Formats' },
      { title: 'Knockout tournaments', description: 'Bracket progression from qualifiers to semifinals and finals.', category: 'Formats' },
      { title: 'Auction results', description: 'Complete sold/unsold logs and finalized franchise squad rosters.', category: 'Results' },
      { title: 'Reports and statistics', description: 'Exportable purse utilization, top buys, and tournament analytics.', category: 'Analytics' },
    ],
    panels: [
      {
        id: 'auctioneer',
        title: 'Auctioneer Panel',
        role: 'Stage Host & Controller',
        description: 'Spotlight players on the live board, trigger bid increments, and finalize SOLD / UNSOLD calls.',
        workflows: ['Player Spotlight Control', 'Bid Increment Triggers', 'Hammer & Purse Validation'],
      },
      {
        id: 'team_owner',
        title: 'Team Owner Dashboard',
        role: 'Franchise Owners',
        description: 'Monitor remaining budget, required squad slots, and place real-time bids securely.',
        workflows: ['Live Purse & Max Bid Guard', 'Squad Composition Tracker', 'Instant Bid Submission'],
      },
      {
        id: 'assistant_scorer',
        title: 'Assistant & Scorer Panels',
        role: 'Operations & Match Officials',
        description: 'Keep player queues moving smoothly during auctions and record live scores during tournament play.',
        workflows: ['Queue & Pool Management', 'Unsold Re-Entry', 'Match Scorecard Entry'],
      },
      {
        id: 'organizer',
        title: 'Organizer Dashboard',
        role: 'League Commissioners',
        description: 'Configure Round-robin, Second-leg, or Knockout formats and export complete auction reports.',
        workflows: ['Tournament Format Setup', 'Team & Player Approval', 'Results & Statistics Export'],
      },
    ],
    media: [],
  },
];

const DEFAULT_LEADERSHIP = [
  {
    name: 'Aisha J Memon',
    role: 'Founder & CEO',
    bio: 'Leads TAQVION’s vision, product architecture, and enterprise AI strategy—driving custom software engineering and flagship platforms across ERP, healthcare, billing, and live sports technology.',
    photoUrl: '',
    socialLinks: [
      { platform: 'Website', url: 'https://taqvion.site/' },
      { platform: 'Email', url: 'mailto:taqvion91@gmail.com' },
    ],
    sortOrder: 1,
    isPublished: true,
  },
  {
    name: 'Aynul Memon',
    role: 'Co-Founder',
    bio: 'Spearheads operational execution, client partnerships, and scalable systems delivery—ensuring every TAQVION engagement translates business requirements into dependable digital products.',
    photoUrl: '',
    socialLinks: [{ platform: 'Website', url: 'https://taqvion.site/' }],
    sortOrder: 2,
    isPublished: true,
  },
];

const DEFAULT_CHATBOT_FAQS = [
  {
    question: 'What services does TAQVION provide?',
    answer:
      'TAQVION delivers Web & Software Development, AI & Automation (chatbots, voice agents, WhatsApp and workflow automation), ERP & CRM systems, Android/iOS/Flutter Mobile Applications, UI/UX & Brand Design, and Cloud & DevOps support.',
    category: 'Services',
    sortOrder: 1,
    isPublished: true,
  },
  {
    question: 'What software products has TAQVION built?',
    answer:
      'TAQVION builds and operates four flagship products: TAQVION ERP (https://taqvionerp.site/), TAQVION HMS (Hospital Management System), TAQVION Billing & Inventory Software, and TAQVION Cricket Auction Software.',
    category: 'Products',
    sortOrder: 2,
    isPublished: true,
  },
  {
    question: 'How can I book a consultation or product demo?',
    answer:
      'You can book a consultation directly on our /book-consultation page, submit your details here with consent, call +91 84607 68898, or message us on WhatsApp at +91 74878 61240.',
    category: 'Consultation',
    sortOrder: 3,
    isPublished: true,
  },
];

async function runSeed() {
  // 1. Site Configs (published + draft)
  const existingPublishedConfig = await db
    .select()
    .from(siteConfigs)
    .where(eq(siteConfigs.status, 'published'))
    .limit(1);

  if (existingPublishedConfig.length === 0) {
    await db
      .insert(siteConfigs)
      .values([
        {
          status: 'published',
          themeConfig: DEFAULT_THEME_CONFIG,
          animationConfig: DEFAULT_ANIMATION_CONFIG,
          navigationItems: DEFAULT_NAV_ITEMS,
          contactConfig: DEFAULT_CONTACT_CONFIG,
          seoConfig: DEFAULT_SEO_CONFIG,
          logoUrl: '/assets/aistudio/logo_9b419a5f.jpeg',
          updatedBy: 'system',
        },
        {
          status: 'draft',
          themeConfig: DEFAULT_THEME_CONFIG,
          animationConfig: DEFAULT_ANIMATION_CONFIG,
          navigationItems: DEFAULT_NAV_ITEMS,
          contactConfig: DEFAULT_CONTACT_CONFIG,
          seoConfig: DEFAULT_SEO_CONFIG,
          logoUrl: '/assets/aistudio/logo_9b419a5f.jpeg',
          updatedBy: 'system',
        },
      ])
      .onConflictDoNothing();
  } else if (
    existingPublishedConfig[0].updatedBy === 'system' &&
    existingPublishedConfig[0].themeConfig?.primaryNavy === '#020B2D'
  ) {
    await db
      .update(siteConfigs)
      .set({ themeConfig: DEFAULT_THEME_CONFIG })
      .where(eq(siteConfigs.updatedBy, 'system'));
  }

  // 2. Pages (published + draft)
  const existingPages = await db.select({ id: pages.id }).from(pages).limit(1);
  if (existingPages.length === 0) {
    const pageSeeds = [
      {
        slug: 'home',
        title: 'Home',
        metaTitle: 'TAQVION — AI & Technology Agency | Intelligent Digital Solutions',
        metaDescription:
          'Transforming Ideas Into Intelligent Digital Solutions. TAQVION builds intelligent software, AI-powered systems, business automation and digital products.',
        sections: DEFAULT_HOME_SECTIONS,
      },
      {
        slug: 'about',
        title: 'About TAQVION',
        metaTitle: 'About TAQVION — Leadership, Mission & Engineering Process',
        metaDescription:
          'Meet the leadership behind TAQVION AI & Technology Agency and explore our five-step intelligent software development process.',
        sections: DEFAULT_ABOUT_SECTIONS,
      },
      {
        slug: 'privacy-policy',
        title: 'Privacy Policy',
        metaTitle: 'Privacy Policy | TAQVION',
        metaDescription: 'Privacy Policy for TAQVION AI & Technology Agency.',
        sections: DEFAULT_PRIVACY_SECTIONS,
      },
      {
        slug: 'terms',
        title: 'Terms & Conditions',
        metaTitle: 'Terms & Conditions | TAQVION',
        metaDescription: 'Terms and Conditions for TAQVION AI & Technology Agency.',
        sections: DEFAULT_TERMS_SECTIONS,
      },
    ];

    for (const p of pageSeeds) {
      await db
        .insert(pages)
        .values([
          { ...p, status: 'published', isSystem: true, isPublished: true },
          { ...p, status: 'draft', isSystem: true, isPublished: true },
        ])
        .onConflictDoNothing();
    }
  }

  // 3. Service Categories & Services
  const existingCategories = await db.select({ id: serviceCategories.id }).from(serviceCategories).limit(1);
  if (existingCategories.length === 0) {
    for (const cat of DEFAULT_SERVICE_CATEGORIES) {
      const [insertedCat] = await db
        .insert(serviceCategories)
        .values({
          code: cat.code,
          slug: cat.slug,
          name: cat.name,
          tagline: cat.tagline,
          description: cat.description,
          icon3d: cat.icon3d,
          sortOrder: cat.sortOrder,
          isPublished: true,
        })
        .onConflictDoNothing()
        .returning();

      if (insertedCat) {
        let idx = 1;
        for (const item of cat.items) {
          await db
            .insert(services)
            .values({
              categoryId: insertedCat.id,
              slug: item.slug,
              name: item.name,
              shortDescription: item.shortDescription,
              fullDescription: item.fullDescription,
              icon3d: item.icon3d,
              features: item.features,
              technologies: item.technologies,
              benefits: item.benefits,
              pricingModel: {
                visible: false,
                label: 'Custom Scope',
                startingPrice: '',
                currency: 'USD / INR',
                billingCycle: 'Project-Based',
                customNote: 'Contact us for a tailored proposal or configure transparent pricing in Admin.',
                tiers: [],
              },
              sortOrder: idx++,
              isPublished: true,
            })
            .onConflictDoNothing();
        }
      }
    }
  }

  // 4. Products
  const existingProducts = await db.select({ id: products.id }).from(products).limit(1);
  if (existingProducts.length === 0) {
    await db.insert(products).values(DEFAULT_PRODUCTS).onConflictDoNothing();
  }

  // 5. Leadership
  const existingLeadership = await db.select({ id: leadershipProfiles.id }).from(leadershipProfiles).limit(1);
  if (existingLeadership.length === 0) {
    await db.insert(leadershipProfiles).values(DEFAULT_LEADERSHIP).onConflictDoNothing();
  }

  // 6. Chatbot Config & FAQs
  const existingBot = await db.select({ id: chatbotConfig.id }).from(chatbotConfig).limit(1);
  if (existingBot.length === 0) {
    await db.insert(chatbotConfig).values({
      name: 'TAQVION AI Assistant',
      enabled: true,
      welcomeMessage:
        "Hello! Welcome to TAQVION. I'm your AI assistant. Are you looking for business software, AI automation, website development or one of our digital products?",
      systemInstructions:
        'You are the official TAQVION AI Assistant representing TAQVION AI & Technology Agency. Be intelligent, concise, professional, and helpful. Never invent fake client names, fake statistics, or hardcoded prices unless explicitly listed in the provided CMS context. Guide visitors to relevant TAQVION services or products (TAQVION ERP at https://taqvionerp.site/, TAQVION HMS, TAQVION Billing & Inventory, TAQVION Cricket Auction), offer to book a consultation (/book-consultation), or share WhatsApp (+91 74878 61240) and Phone (+91 84607 68898) when appropriate. If the visitor wants a proposal or demo, politely ask for their name, email, and phone number with consent.',
      knowledgeBase:
        'TAQVION AI & Technology Agency (https://taqvion.site/) builds custom software, websites, e-commerce platforms, AI chatbots, AI voice agents, WhatsApp & workflow automation, ERP & CRM systems, Android/iOS/Flutter mobile apps, UI/UX design, and Cloud/DevOps/AMC solutions. Leadership: Aisha J Memon (Founder & CEO) and Aynul Memon (Co-Founder). Contact: WhatsApp +91 74878 61240, Call +91 84607 68898, Email taqvion91@gmail.com.',
      modelName: 'gemini-4-hydrogen',
      whatsappFallback: '+91 74878 61240',
    });
  }

  const existingFaqs = await db.select({ id: chatbotFaqs.id }).from(chatbotFaqs).limit(1);
  if (existingFaqs.length === 0) {
    await db.insert(chatbotFaqs).values(DEFAULT_CHATBOT_FAQS);
  }
}

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((error) => {
      seedPromise = null;
      console.error('Database seed failed:', error);
      throw error;
    });
  }
  return seedPromise;
}
