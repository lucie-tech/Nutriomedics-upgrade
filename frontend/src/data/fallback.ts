import type {
  BlogPost,
  FaqItem,
  HeroSlide,
  Partnership,
  Product,
  ResearchArea,
  ServiceItem,
} from '../types';

export const FALLBACK_HERO_SLIDES: HeroSlide[] = [
  {
    id: 1,
    tag: 'Our Services',
    title: 'Clinical Nutrition Services',
    description:
      'Specialised clinical nutrition consultancy and formulation services tailored to hospitals, clinics, and healthcare providers across Tanzania and East Africa.',
    imageUrl: '/assets/images/service.jpeg',
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 2,
    tag: 'Partnership',
    title: 'Strategic Partnerships',
    description:
      "Collaborating with global research institutions and healthcare organisations to co-develop solutions that address Africa's chronic disease burden.",
    imageUrl: '/assets/images/prod.jpeg',
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 3,
    tag: 'Community Outreach',
    title: 'Reaching Communities',
    description:
      'Educating patients, caregivers, and frontline health workers on the role of medical nutrition in managing chronic conditions.',
    imageUrl: '/assets/images/part.jpeg',
    displayOrder: 3,
    isActive: true,
  },
  {
    id: 4,
    tag: 'Research & Products',
    title: 'Innovation & Product Pipeline',
    description:
      'Next-generation nutraceuticals validated by clinical evidence, targeting diabetes, renal disease, and cardiovascular conditions.',
    imageUrl: '/assets/images/research.jpeg',
    displayOrder: 4,
    isActive: true,
  },
];

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Diabro',
    tagline: 'Metabolic nutrition support',
    description:
      'Evidence-based therapeutic nutrition formulated to support blood sugar management in clinical and community care.',
    category: 'Metabolic',
    slug: 'diabro',
    status: 'active',
    featured: true,
    clinicalBenefits: 'Supports glycaemic balance and daily micronutrient needs.',
    imageUrl: '/assets/images/Diabro.jpg',
  },
  {
    id: 2,
    name: 'Clinical Nutrition Formula',
    tagline: 'Hospital & outpatient support',
    description:
      'Balanced formulations developed with local adaptability and patient safety at every step.',
    category: 'Clinical',
    slug: 'clinical-nutrition-formula',
    status: 'active',
    featured: false,
    clinicalBenefits: 'Designed for recovery and chronic care protocols.',
    imageUrl: '/assets/images/product1.jpg',
  },
];

export const FALLBACK_SERVICES: ServiceItem[] = [
  {
    id: 1,
    title: 'Clinical Nutrition Consultancy',
    description:
      'Specialised advisory for hospitals, clinics, and healthcare providers across Tanzania and East Africa.',
    isActive: true,
  },
  {
    id: 2,
    title: 'Therapeutic Nutrition Formulation',
    description:
      'Evidence-based product design focused on chronic disease management and local adaptability.',
    isActive: true,
  },
  {
    id: 3,
    title: 'Nutrition Research & Evaluation',
    description:
      'Clinical studies and nutritional assessments that strengthen healthcare interventions.',
    isActive: true,
  },
];

export const FALLBACK_RESEARCH: ResearchArea[] = [
  {
    id: 1,
    title: 'Chronic Disease Management',
    focusTag: 'Metabolic Care',
    description:
      'Studying the role of medical nutrition therapy in diabetes, renal disease, and cardiovascular health.',
    isActive: true,
  },
  {
    id: 2,
    title: 'Paediatric & Micronutrient Nutrition',
    focusTag: 'Public Health',
    description:
      'Addressing paediatric malnutrition and micronutrient deficiencies through evidence-based dietary interventions.',
    isActive: true,
  },
];

export const FALLBACK_PARTNERSHIPS: Partnership[] = [
  {
    id: 1,
    partnerType: 'Research Institutions',
    organizationName: 'Academic & Clinical Collaborations',
    description:
      'Co-developing rigorous clinical evidence and nutrition innovations across East Africa.',
    logoUrl: '/assets/images/partner.jpeg',
    isActive: true,
  },
  {
    id: 2,
    partnerType: 'Healthcare Providers',
    organizationName: 'Hospitals & Distribution Partners',
    description:
      'Working with clinics and hospitals to make therapeutic nutrition accessible to patients.',
    logoUrl: '/assets/images/part.jpeg',
    isActive: true,
  },
];

export const FALLBACK_BLOG_POSTS: BlogPost[] = [
  {
    id: 1,
    title: 'Why Evidence-Based Medical Nutrition Matters',
    content:
      'Live articles will appear here once the backend is back online. In the meantime, you can explore Nutriomedics services, research, and direct contact details.',
    status: 'published',
    imageUrl: '/assets/images/clinical.jpeg',
  },
];

export const FALLBACK_FAQS: FaqItem[] = [
  {
    id: 1,
    question: 'What services does Nutriomedics offer?',
    answer:
      'Nutriomedics offers clinical nutrition consultancy, therapeutic nutrition formulation, nutrition research, and strategic partnership services.',
    additionalInfo: 'Available to hospitals, clinics, and healthcare providers across Tanzania and East Africa.',
    category: 'General',
    isActive: true,
  },
  {
    id: 2,
    question: 'How can I partner with Nutriomedics?',
    answer:
      'We welcome partnerships with research institutions, healthcare organisations, and industry partners. Reach out via our contact page or email info@nutriomedics.co.tz.',
    category: 'Partnership',
    isActive: true,
  },
  {
    id: 3,
    question: 'Are your products available for retail purchase?',
    answer:
      'Our therapeutic nutrition products are currently distributed through healthcare providers. Contact us for distribution enquiries.',
    category: 'Products',
    isActive: true,
  },
];
