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

export interface SiteConfigRecord {
  id: number;
  status: string;
  themeConfig: ThemeConfig;
  animationConfig: AnimationConfig;
  navigationItems: NavItemConfig[];
  contactConfig: ContactConfig;
  seoConfig: SeoConfig;
  logoUrl: string;
  updatedBy?: string;
  updatedAt?: string;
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
  content: Record<string, any>;
}

export interface PageRecord {
  id?: number;
  slug: string;
  status: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  ogImage?: string;
  isSystem: boolean;
  isPublished: boolean;
  sections: PageSectionBlock[];
}

export interface ServiceCategoryRecord {
  id: number;
  slug: string;
  code: string;
  name: string;
  tagline: string;
  description: string;
  icon3d: string;
  sortOrder: number;
  isPublished: boolean;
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

export interface ServiceRecord {
  id: number;
  categoryId: number;
  slug: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  icon3d: string;
  features: string[];
  technologies: string[];
  benefits: string[];
  pricingModel: ServicePricingModel;
  sortOrder: number;
  isPublished: boolean;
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

export interface ProductRecord {
  id: number;
  slug: string;
  code: string;
  name: string;
  positioning: string;
  summary: string;
  description: string;
  websiteUrl: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  showcaseTheme: string;
  features: ProductFeatureItem[];
  panels: ProductPanelItem[];
  media: ProductMediaItem[];
  pricingNote: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface PortfolioProjectRecord {
  id: number;
  slug: string;
  title: string;
  clientName: string;
  industry: string;
  category: string;
  summary: string;
  description: string;
  challenge: string;
  solution: string;
  outcome: string;
  technologies: string[];
  images: string[];
  videoUrl: string;
  projectUrl: string;
  featured: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export interface LeadershipProfileRecord {
  id: number;
  name: string;
  role: string;
  bio: string;
  photoUrl: string;
  socialLinks: Array<{ platform: string; url: string }>;
  sortOrder: number;
  isPublished: boolean;
}

export interface TestimonialRecord {
  id: number;
  authorName: string;
  authorRole: string;
  company: string;
  quote: string;
  projectOrProduct: string;
  rating: number;
  isPublished: boolean;
}

export interface ChatbotFaqRecord {
  id: number;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface PublicChatbotInfo {
  name: string;
  enabled: boolean;
  welcomeMessage: string;
  whatsappFallback: string;
  faqs: ChatbotFaqRecord[];
}

export interface BootstrapPayload {
  mode: 'draft' | 'published';
  siteConfig: SiteConfigRecord | null;
  pages: PageRecord[];
  serviceCategories: ServiceCategoryRecord[];
  services: ServiceRecord[];
  products: ProductRecord[];
  portfolio: PortfolioProjectRecord[];
  leadership: LeadershipProfileRecord[];
  testimonials: TestimonialRecord[];
  chatbot: PublicChatbotInfo | null;
}
