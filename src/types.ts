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
