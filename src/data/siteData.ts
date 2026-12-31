import portfolioLogoConcept from '../assets/images/portfolio_logo_concept_1798733036266.jpg';
import portfolioBrandIdentity from '../assets/images/portfolio_brand_identity_1798733037131.jpg';
import portfolioVectorArt from '../assets/images/portfolio_vector_art_1798733036729.jpg';
import portfolioApparelMockup from '../assets/images/portfolio_apparel_mockup_1798733036865.jpg';
import portfolio3dRender from '../assets/images/portfolio_3d_render_1798733037433.jpg';
import servicePhotoshopEditing from '../assets/images/service_photoshop_editing_1798734393334.jpg';
import serviceIllustratorDesign from '../assets/images/service_illustrator_design_1798734393366.jpg';
import serviceCoreldrawDesign from '../assets/images/service_coreldraw_design_1798734394051.jpg';
import serviceAiImageDesign from '../assets/images/service_ai_image_design_1798734394779.jpg';
import serviceGamingGraphics from '../assets/images/service_gaming_graphics_1798734395099.jpg';
import serviceSocialMediaGraphics from '../assets/images/service_social_media_graphics_1798734396704.jpg';

export type PageId = 'home' | 'about' | 'services' | 'portfolio' | 'contact';

export type PortfolioCategory =
  | 'All'
  | 'Logos'
  | 'Vector Art'
  | 'Apparel'
  | 'Branding'
  | 'Photoshop'
  | '3D Design';

export const DEFAULT_WHATSAPP_MESSAGE =
  'Hello GEN DESIGNS! I visited your portfolio website and would like to discuss a graphic design project.';

export const DEFAULT_EMAIL_SUBJECT = 'New Graphic Design Project Inquiry — GEN DESIGNS';

export const BRAND_INFO = {
  name: 'GEN DESIGNS',
  profession: 'Professional Graphic Designer',
  experience: '2–3 Years',
  location: 'Pakistan',
  email: 'graphic7777designer@gmail.com',
  whatsappNumber: '923239282921',
  whatsappDisplay: '+92 323 9282921',
  whatsappBaseUrl: 'https://wa.me/923239282921',
  /**
   * Editable Fiverr Profile URL.
   * Leave empty ('') until your live Fiverr profile link is ready.
   * When empty, Fiverr buttons display an honest setup notice with direct
   * WhatsApp & Email alternatives instead of linking to a fake URL.
   */
  fiverrProfileUrl: '',
  profileImage: `${import.meta.env.BASE_URL}assets/aistudio/WhatsApp_Image_2026-12-31_at_8.56.25_PM_d0949391.jpeg`,
};

export function buildWhatsAppUrl(customMessage?: string): string {
  const message = customMessage || DEFAULT_WHATSAPP_MESSAGE;
  return `${BRAND_INFO.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
}

export function buildEmailUrl(subject?: string, body?: string): string {
  const params = new URLSearchParams();
  params.set('subject', subject || DEFAULT_EMAIL_SUBJECT);
  if (body) {
    params.set('body', body);
  }
  return `mailto:${BRAND_INFO.email}?${params.toString().replace(/\+/g, '%20')}`;
}

export const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'contact', label: 'Contact' },
];

export const PAGE_META: Record<PageId, { title: string; description: string }> = {
  home: {
    title: 'GEN DESIGNS — Creative Graphic Design & Brand Identity',
    description:
      'Portfolio of GEN DESIGNS, a professional graphic designer in Pakistan specializing in logo design, brand identity, vector art, apparel, Photoshop, and 3D visuals.',
  },
  about: {
    title: 'About GEN DESIGNS — Graphic Designer in Pakistan',
    description:
      'Meet the creative behind GEN DESIGNS: 2–3 years of graphic design experience crafting clear, memorable visual identities for global clients.',
  },
  services: {
    title: 'Graphic Design Services — GEN DESIGNS',
    description:
      'Explore 12 visual graphic design services including logos, brand identity, vector art, apparel, Photoshop, Illustrator, CorelDRAW, AI design, 3D visuals, gaming, social media, and digital art.',
  },
  portfolio: {
    title: 'Portfolio Gallery — GEN DESIGNS',
    description:
      'Browse replaceable sample showcase slots across Logos, Vector Art, Apparel, Branding, Photoshop Editing, and 3D Design by GEN DESIGNS.',
  },
  contact: {
    title: 'Contact GEN DESIGNS — Start Your Design Project',
    description:
      'Hire GEN DESIGNS for your next brand identity, logo, or visual project. Email graphic7777designer@gmail.com or reach out via Fiverr and WhatsApp.',
  },
};

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  deliverables: string;
  demoCaption: string;
  highlights: string[];
  demoImage?: string;
  demoVariant?: 'custom-digital-art';
  iconKey:
    | 'hexagon'
    | 'layers'
    | 'pen'
    | 'shirt'
    | 'image'
    | 'bezier'
    | 'ruler'
    | 'wand'
    | 'box'
    | 'gamepad'
    | 'share'
    | 'palette';
  featured?: boolean;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'logo-design',
    number: '01',
    title: 'Professional Logo Design',
    summary:
      'Distinctive geometric, monogram, wordmark, and emblem logos engineered to stay razor-sharp from mobile favicons to large storefront signage.',
    deliverables: 'AI · EPS · SVG · PDF · Transparent PNG',
    demoCaption: 'Concept Demo · Obsidian & Brushed Titanium Monogram Mark',
    demoImage: portfolioLogoConcept,
    highlights: [
      'Original custom concepts with zero template recycling',
      'Optical balance tested in monochrome, dark, and light backgrounds',
      'Full scalable vector masters for print and digital use',
    ],
    iconKey: 'hexagon',
    featured: true,
  },
  {
    id: 'brand-identity',
    number: '02',
    title: 'Brand Identity Design',
    summary:
      'Cohesive visual systems covering color palettes, typography pairings, stationery suites, social kits, and clear brand usage guidelines.',
    deliverables: 'Brand Book · Stationery · Social Kit',
    demoCaption: 'Concept Demo · Matte Black Stationery & Foil Edge Suite',
    demoImage: portfolioBrandIdentity,
    highlights: [
      'Business cards, envelopes, letterheads, and presentation folders',
      'Consistent color specifications across HEX, RGB, CMYK, and Pantone',
      'Typography hierarchy ready for web, print, and packaging',
    ],
    iconKey: 'layers',
    featured: true,
  },
  {
    id: 'vector-tracing',
    number: '03',
    title: 'Vector Tracing & Illustration',
    summary:
      'Precision manual pen-tool vectorization of sketches, low-res logos, and complex line art into infinitely scalable, print-ready artwork.',
    deliverables: 'Clean Anchor Paths · CMYK & RGB Vectors',
    demoCaption: 'Concept Demo · High-Precision Geometric Eagle & Wave Vector',
    demoImage: portfolioVectorArt,
    highlights: [
      '100% hand-traced anchor paths with smooth bezier curves',
      'Pixel-free enlargement for vinyl banners, laser cutting, or embroidery',
      'Color-separated layers ready for screen printing',
    ],
    iconKey: 'pen',
  },
  {
    id: 'apparel-design',
    number: '04',
    title: 'T-Shirt & Apparel Design',
    summary:
      'Streetwear graphics, minimalist chest marks, merchandise drops, and screen-print-ready color separations calibrated for real fabric textures.',
    deliverables: '300 DPI Print File · Mockup Preview',
    demoCaption: 'Concept Demo · Oversized Heavyweight Streetwear Back Print',
    demoImage: portfolioApparelMockup,
    highlights: [
      'Front, back, and sleeve compositions sized to garment specs',
      'Photorealistic dark and light cotton mockup previews',
      'Print-ready transparent PNGs and vector source separations',
    ],
    iconKey: 'shirt',
  },
  {
    id: 'photoshop-editing',
    number: '05',
    title: 'Adobe Photoshop Editing',
    summary:
      'Cinematic photo manipulation, commercial retouching, background removal, product compositing, and dramatic poster color grading.',
    deliverables: 'Layered PSD · Color-Graded Exports',
    demoCaption: 'Concept Demo · Dual-Tone Surreal Hourglass Composite Poster',
    demoImage: servicePhotoshopEditing,
    highlights: [
      'Non-destructive smart-object layer workflows for easy edits',
      'Seamless lighting, shadow matching, and atmospheric depth',
      'High-impact key visuals tailored for ads, posters, and album art',
    ],
    iconKey: 'image',
  },
  {
    id: 'illustrator-design',
    number: '06',
    title: 'Adobe Illustrator Design',
    summary:
      'Vibrant stylized vector illustrations, geometric landscape art, custom icon families, packaging dielines, and crisp marketing collateral.',
    deliverables: 'Editable AI · Vector PDF · SVG Assets',
    demoCaption: 'Concept Demo · Multi-Tone Geometric Mountain Sunrise Poster',
    demoImage: serviceIllustratorDesign,
    highlights: [
      'Bold curated color palettes with crisp layered vector geometry',
      'Organized artboards prepared for digital campaigns or gallery print',
      'Editable text and global color swatches inside master AI files',
    ],
    iconKey: 'bezier',
  },
  {
    id: 'coreldraw-design',
    number: '07',
    title: 'CorelDRAW Design',
    summary:
      'Intricate ornamental patterns, symmetrical mandalas, and production-ready CDR layouts built for commercial printing, signage, and laser cutting.',
    deliverables: 'Print-Ready CDR · Cut Paths · CMYK PDF',
    demoCaption: 'Concept Demo · Antique Gold, Emerald & Sapphire Ornamental Mandala',
    demoImage: serviceCoreldrawDesign,
    highlights: [
      'Symmetrical precision filigree, frames, and decorative patterns',
      'Accurate bleed, crop marks, and vinyl/CNC contour cut paths',
      'Optimized CMYK output for local and international print houses',
    ],
    iconKey: 'ruler',
  },
  {
    id: 'ai-image-design',
    number: '08',
    title: 'AI Image Design',
    summary:
      'Art-directed visual concepts combining imaginative AI generation with meticulous manual compositing, upscaling, color grading, and retouching.',
    deliverables: 'Upscaled High-Res · Manually Refined',
    demoCaption: 'Concept Demo · Crystalline Lotus & Aurora Concept Scene',
    demoImage: serviceAiImageDesign,
    highlights: [
      'Prompt direction guided by lighting, lens, and composition craft',
      'Manual Photoshop cleanup to remove artifacts and sharpen details',
      'High-resolution exports ready for hero banners and campaign launches',
    ],
    iconKey: 'wand',
  },
  {
    id: '3d-graphic-design',
    number: '09',
    title: '3D Graphic Design',
    summary:
      'Glossy 3D logos, refractive glass sculptures, metallic typography treatments, and studio product renders crafted for maximum visual depth.',
    deliverables: '4K Still Renders · Transparent Overlays',
    demoCaption: 'Concept Demo · Smoked Glass Torus & Chrome Monolith Render',
    demoImage: portfolio3dRender,
    highlights: [
      'Realistic studio reflections, rim lighting, and material depth',
      'Multiple camera angles and transparent-background overlays',
      'Ideal for tech launches, hero banners, and brand reveals',
    ],
    iconKey: 'box',
    featured: true,
  },
  {
    id: 'gaming-graphics',
    number: '10',
    title: 'Gaming Graphics',
    summary:
      'High-energy esports mascot logos, bold gaming thumbnails, stream overlays, team shields, and promotional tournament artwork.',
    deliverables: 'Mascot Emblem · Banner · Avatar Kit',
    demoCaption: 'Concept Demo · Cyber-Wolf Esports Shield & Arena Key Visual',
    demoImage: serviceGamingGraphics,
    highlights: [
      'Fierce custom vector mascots with bold shading and glow accents',
      'Matched Twitch, YouTube, Kick, and Discord profile assets',
      'Attention-grabbing contrast built for small mobile thumbnails',
    ],
    iconKey: 'gamepad',
  },
  {
    id: 'social-media-graphics',
    number: '11',
    title: 'Social Media Graphics',
    summary:
      'Scroll-stopping Instagram carousels, product spotlight ads, story templates, and paid campaign creatives designed to boost engagement.',
    deliverables: 'Post & Story Sizes · Editable Source Kit',
    demoCaption: 'Concept Demo · Multi-Category Product Ad Campaign Cards',
    demoImage: serviceSocialMediaGraphics,
    highlights: [
      'Vibrant color-coded visuals tailored to e-commerce and creators',
      'Exported across 1:1, 4:5, 9:16, and 16:9 platform ratios',
      'Optional editable Canva or PSD template packs for quick updates',
    ],
    iconKey: 'share',
  },
  {
    id: 'custom-digital-artwork',
    number: '12',
    title: 'Custom Digital Artwork',
    summary:
      'Original colorful digital compositions blending geometric prisms, luminous lighting, abstract energy forms, and editorial depth for standout visuals.',
    deliverables: 'High-Res Master · Print & Screen Crops',
    demoCaption: 'Concept Demo · Iridescent Prism Horizon Digital Composition',
    demoVariant: 'custom-digital-art',
    highlights: [
      'One-of-a-kind visual direction tailored to music, events, or brands',
      'Vivid chromatic harmony designed to shine on dark or light frames',
      'Color-calibrated RGB digital masters and high-DPI print options',
    ],
    iconKey: 'palette',
  },
];

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  tools: string;
  year: string;
  description: string;
  deliverables: string;
  imageUrl?: string;
  videoUrl?: string;
  primaryMediaType?: 'image' | 'video';
  mediaCount?: number;
  tags?: string[];
  isLive?: boolean;
  firestoreProjectId?: string;
  artworkVariant?:
    | 'logo-grid'
    | 'vector-wave'
    | 'apparel-spec'
    | 'brand-type'
    | 'photoshop-split'
    | 'photoshop-grade'
    | '3d-prism';
  featured?: boolean;
  spanWide?: boolean;
}

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  'All',
  'Logos',
  'Vector Art',
  'Apparel',
  'Branding',
  'Photoshop',
  '3D Design',
];

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'obsidian-monogram',
    title: 'Obsidian Monogram Concept',
    category: 'Logos',
    tools: 'Adobe Illustrator · 3D Mockup',
    year: 'Sample Slot 01',
    description:
      'Replaceable logo presentation slot demonstrating chamfered geometric balance, metallic surface contrast, and high-impact dark-mode presentation.',
    deliverables: 'Master Vector · Dark/Light Marks · Glass Mockup',
    imageUrl: portfolioLogoConcept,
    featured: true,
    spanWide: true,
  },
  {
    id: 'geometric-vector-poster',
    title: 'Precision Vector Study',
    category: 'Vector Art',
    tools: 'Adobe Illustrator · CorelDRAW',
    year: 'Sample Slot 02',
    description:
      'Replaceable vector artwork slot illustrating sharp angular forms, balanced negative space, and screen-print-friendly spot color layering.',
    deliverables: 'AI & SVG Source · Print-Ready Separation',
    imageUrl: portfolioVectorArt,
    featured: true,
  },
  {
    id: 'heavyweight-streetwear-tee',
    title: 'Heavyweight Apparel Graphic',
    category: 'Apparel',
    tools: 'Illustrator · Photoshop Mockup',
    year: 'Sample Slot 03',
    description:
      'Replaceable apparel design slot showcasing oversized back-print composition, halftone accent texture, and dark cotton garment staging.',
    deliverables: '300 DPI Transparent PNG · Front/Back Tech Pack',
    imageUrl: portfolioApparelMockup,
    featured: true,
  },
  {
    id: 'stationery-identity-suite',
    title: 'Executive Brand Stationery',
    category: 'Branding',
    tools: 'Illustrator · CorelDRAW · Photoshop',
    year: 'Sample Slot 04',
    description:
      'Replaceable brand identity slot highlighting embossed matte-black print finishes, colored edge foil details, and cohesive visual hierarchy.',
    deliverables: 'Business Cards · Folder · Envelope · Brand Sheet',
    imageUrl: portfolioBrandIdentity,
  },
  {
    id: 'glass-monolith-3d',
    title: 'Smoked Glass 3D Composition',
    category: '3D Design',
    tools: '3D Studio · Lighting · Retouch',
    year: 'Sample Slot 05',
    description:
      'Replaceable 3D graphic slot featuring refractive glass torus forms, brushed chrome polyhedra, and controlled neon-green rim illumination.',
    deliverables: '4K Render · Alpha Cutout · Social Crops',
    imageUrl: portfolio3dRender,
    spanWide: true,
  },
  {
    id: 'photoshop-retouch-study',
    title: 'Dual-Tone Retouch & Masking',
    category: 'Photoshop',
    tools: 'Adobe Photoshop · Raw Grade',
    year: 'Sample Slot 06',
    description:
      'Replaceable Photoshop slot representing non-destructive layer masking, frequency-separated skin/surface cleanup, and dramatic color grading.',
    deliverables: 'Layered PSD · Before/After Comparison · Web Export',
    artworkVariant: 'photoshop-split',
  },
  {
    id: 'logo-construction-grid',
    title: 'Modular Logo Grid Sheet',
    category: 'Logos',
    tools: 'Adobe Illustrator',
    year: 'Sample Slot 07',
    description:
      'Replaceable logo construction slot illustrating mathematical circle proportions, optical balance checks, and clearspace rules.',
    deliverables: 'Grid Guide PDF · Monochrome Marks',
    artworkVariant: 'logo-grid',
  },
  {
    id: 'bezier-curve-tracing',
    title: 'Contour Vector Tracing Lab',
    category: 'Vector Art',
    tools: 'Illustrator · CorelDRAW',
    year: 'Sample Slot 08',
    description:
      'Replaceable vector tracing slot demonstrating minimal anchor-point curves, clean closed paths, and sharp scalability for vinyl or laser output.',
    deliverables: 'CDR · EPS · DXF · SVG Files',
    artworkVariant: 'vector-wave',
  },
  {
    id: 'apparel-spec-sheet',
    title: 'Garment Print Tech Sheet',
    category: 'Apparel',
    tools: 'Illustrator · CorelDRAW',
    year: 'Sample Slot 09',
    description:
      'Replaceable merchandise spec sheet illustrating exact print chest dimensions, ink color swatches, and fabric placement guides.',
    deliverables: 'Pantone Color Chart · Print Placement Guide',
    artworkVariant: 'apparel-spec',
  },
  {
    id: 'identity-type-system',
    title: 'Typography & Palette Specimen',
    category: 'Branding',
    tools: 'Adobe Illustrator',
    year: 'Sample Slot 10',
    description:
      'Replaceable brand guidelines spread demonstrating primary/secondary type pairings, scale ratios, and dark/light accent contrast rules.',
    deliverables: 'Brand Style Guide PDF · Color Tokens',
    artworkVariant: 'brand-type',
  },
  {
    id: 'photoshop-lighting-grade',
    title: 'Composite Lighting Direction',
    category: 'Photoshop',
    tools: 'Adobe Photoshop',
    year: 'Sample Slot 11',
    description:
      'Replaceable compositing study covering shadow matching, atmospheric haze depth, and controlled highlight contrast for campaign banners.',
    deliverables: 'Key Visual Master · Banner Adaptations',
    artworkVariant: 'photoshop-grade',
  },
  {
    id: '3d-wireframe-prism',
    title: 'Dimensional Prism Architecture',
    category: '3D Design',
    tools: '3D Geometry · Post Grading',
    year: 'Sample Slot 12',
    description:
      'Replaceable 3D visual slot highlighting isometric wireframe depth, edge bevel light catchers, and modular visual balance.',
    deliverables: 'Wireframe Study · Shaded Render',
    artworkVariant: '3d-prism',
  },
];

export const PHILOSOPHY_ITEMS = [
  {
    number: '01',
    title: 'Clarity Over Noise',
    body: 'Strong graphic design communicates instantly. Every shape, line weight, and margin exists to sharpen the brand message—never to fill empty space.',
  },
  {
    number: '02',
    title: 'Built With Precision',
    body: 'From clean bezier anchor points in Illustrator and CorelDRAW to balanced layers in Photoshop, final files are organized so printers and clients can use them effortlessly.',
  },
  {
    number: '03',
    title: 'Distinctive Presence',
    body: 'Generic templates blend into the crowd. I craft visual identities and artwork with strong contrast, crisp hierarchy, and lasting shelf or screen recall.',
  },
];

export const JOURNEY_STEPS = [
  {
    period: 'Year 01',
    title: 'Foundations & Core Print Craft',
    detail:
      'Built strong technical discipline across Adobe Photoshop, Adobe Illustrator, and CorelDRAW—focusing on clean vector tracing, typography fundamentals, and print-ready layouts.',
  },
  {
    period: 'Year 02',
    title: 'Logos, Apparel & Brand Systems',
    detail:
      'Expanded into complete brand identity packages, streetwear apparel graphics, packaging mockups, and commercial photo retouching for growing businesses and online creators.',
  },
  {
    period: 'Year 03',
    title: '3D Visuals & International Focus',
    detail:
      'Integrated 3D graphic presentation and AI-assisted visual concepting into the studio workflow, partnering remotely from Pakistan with international clients and Fiverr buyers.',
  },
];

export const SOFTWARE_SKILLS = [
  { name: 'Adobe Illustrator', focus: 'Logos, Vector Art, Brand Systems', level: 95 },
  { name: 'Adobe Photoshop', focus: 'Retouching, Compositing, Mockups', level: 93 },
  { name: 'CorelDRAW', focus: 'Commercial Print, Signage, Vector Layouts', level: 90 },
  { name: 'Canva', focus: 'Social Media Kits, Pitch Decks, Editable Templates', level: 92 },
  { name: 'Apparel & Print Prep', focus: 'Color Separations, 300 DPI Tech Sheets', level: 88 },
  { name: '3D Graphic Presentation', focus: 'Lighting, Materials, Dimensional Scenes', level: 84 },
  { name: 'AI Image Direction', focus: 'Concept Generation & Manual Finishing', level: 86 },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Brief & Direction',
    detail: 'Share your brand goals, target audience, references, and preferred style.',
  },
  {
    step: '02',
    title: 'Concept Creation',
    detail: 'Thoughtful visual directions presented with clean mockups and clear rationale.',
  },
  {
    step: '03',
    title: 'Focused Refinement',
    detail: 'Tighten proportions, colors, typography, and details until every edge feels right.',
  },
  {
    step: '04',
    title: 'Print & Web Delivery',
    detail: 'Organized final source files (AI, CDR, PSD, SVG, PDF, PNG) ready for immediate use.',
  },
];

export const MARQUEE_PHRASES = [
  'Logo Design',
  'Brand Identity',
  'Vector Tracing',
  'Apparel Graphics',
  'Photoshop Editing',
  'CorelDRAW Print',
  '3D Visual Design',
  'AI Image Direction',
];
