export type ProductIconName =
  | "droplets"
  | "axis"
  | "tilt"
  | "gauge"
  | "ruler"
  | "database";

export type NavItem = {
  href: string;
  label: string;
};

/** Job / discipline filters for the marketing catalog (not dashboard device types). */
export type ProductCategoryId =
  | "geotechnical"
  | "structural"
  | "environmental"
  | "construction"
  | "acquisition";

export type ProductSpec = { label: string; value: string };

export type ProductFaq = { q: string; a: string };

export type Product = {
  id: string;
  name: string;
  shortDescription: string;
  description: string;
  applications: string;
  capability: string;
  icon: ProductIconName;
  categories: ProductCategoryId[];
  /** Representative marketing specs — validate before procurement. */
  specifications: ProductSpec[];
  highlights: string[];
  platformIntegration: string;
  datasheetHref?: string;
  datasheetLabel?: string;
  faqs?: ProductFaq[];
  /** Standards this product family is designed to comply with. */
  standards?: string[];
  /** Headline accuracy or resolution spec. */
  accuracy?: string;
  /** Preferred or supported wireless connectivity protocols. */
  connectivity?: string[];
  /** Ingress protection rating. */
  ipRating?: string;
};

export type HomeSolution = {
  id: string;
  title: string;
  description: string;
  bullets: string[];
};

export type TechPillar = {
  title: string;
  description: string;
};

export type TrustItem = {
  title: string;
  description: string;
};

export type SolutionsPillar = {
  title: string;
  description: string;
  points: string[];
};

export type TechEcosystemStep = {
  title: string;
  description: string;
};

export type AboutSection = {
  /** Short chapter label, e.g. "Chapter 01" */
  eyebrow: string;
  title: string;
  paragraphs: string[];
};

export type AboutValuePillar = {
  title: string;
  body: string;
};

export type AboutTeamMember = {
  name: string;
  role: string;
  bio: string;
  /** Path under `public/`, e.g. `/images/team/name.png` */
  imageSrc: string;
};
