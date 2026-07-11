export interface SocialLink {
  name: string;
  url: string;
  iconName: string;
  ariaLabel: string;
  tooltip: string;
}

export interface HeroData {
  greeting: string;
  name: string;
  title: string;
  tagline: string;
  contactButtonText: string;
  cvButtonText: string;
  cvUrl: string;
  profilePhotoUrl: string;
  socialLinks: SocialLink[];
}

export interface SocialLinks {
  linkedin: {
    url: string;
    enabled: boolean;
  };
  email: {
    url: string;
    enabled: boolean;
  };
  github: {
    url: string;
    enabled: boolean;
  };
  phone: {
    url: string;
    enabled: boolean;
  };
}

export interface AboutHighlight {
  label: string;
  value: string;
}

export interface SectionDivider {
  sectionNumber: string;
  sectionName: string;
  centerText: string;
  rightText: string;
}

export interface SectionDividers {
  hero: SectionDivider;
  about: SectionDivider;
  skills: SectionDivider;
  education: SectionDivider;
  experience: SectionDivider;
  projects: SectionDivider;
  certificates: SectionDivider;
  achievements: SectionDivider;
  contact: SectionDivider;
}

export interface ProfileData {
  _id?: string;
  createdAt?: string;
  updatedAt?: string;
  
  // Hero fields
  greeting: string;
  name: string;
  title: string;
  tagline: string;
  contactButtonText: string;
  cvButtonText: string;
  cvUrl: string;
  profilePhotoUrl: string;
  profilePhotoPublicId?: string;
  heroStatus: string;
  heroChapter: string;
  heroWatermark: string;

  // Social links
  socialLinks: SocialLinks;

  // About fields
  aboutSectionLabel: string;
  aboutHeading: string;
  aboutParagraphs: string[];
  aboutHighlights: AboutHighlight[];
  aboutCardTitle: string;
  aboutCardSubtitle: string;
  aboutEducation: string;
  aboutLocation: string;
  aboutCurrentFocus: string;
  aboutCodeBlock: string;

  // Contact fields
  contactSectionLabel: string;
  contactHeading: string;
  contactSubtitle: string;
  contactInfoHeading: string;
  contactInfoDescription: string;
  contactEmail: string;
  contactPhone: string;
  contactLocation: string;
  contactFormHeader: string;

  // Section dividers
  sectionDividers?: SectionDividers;

  // Future resume support
  cvPublicId?: string;
}
