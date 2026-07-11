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

export const DEFAULT_SECTION_DIVIDERS: SectionDividers = {
  hero: {
    sectionNumber: "01",
    sectionName: "HERO SECTION",
    centerText: "Available for freelance opportunities",
    rightText: "Portfolio 2026",
  },
  about: {
    sectionNumber: "02",
    sectionName: "ABOUT SECTION",
    centerText: "Building • Learning • Creating",
    rightText: "Developer Profile",
  },
  skills: {
    sectionNumber: "03",
    sectionName: "SKILLS SECTION",
    centerText: "Tools • Technologies • Expertise",
    rightText: "Tech Stack",
  },
  education: {
    sectionNumber: "04",
    sectionName: "EDUCATION SECTION",
    centerText: "Learning • Growth • Foundation",
    rightText: "Academic Journey",
  },
  experience: {
    sectionNumber: "05",
    sectionName: "EXPERIENCE SECTION",
    centerText: "Work • Practice • Progress",
    rightText: "Professional Journey",
  },
  projects: {
    sectionNumber: "06",
    sectionName: "PROJECTS SECTION",
    centerText: "Ideas • Code • Execution",
    rightText: "Selected Work",
  },
  certificates: {
    sectionNumber: "07",
    sectionName: "CERTIFICATES SECTION",
    centerText: "Learning • Validated",
    rightText: "Credentials",
  },
  achievements: {
    sectionNumber: "08",
    sectionName: "ACHIEVEMENTS SECTION",
    centerText: "Milestones • Progress",
    rightText: "Recognition",
  },
  contact: {
    sectionNumber: "09",
    sectionName: "CONTACT SECTION",
    centerText: "Let's Build Something Meaningful",
    rightText: "Get In Touch",
  },
};

export function getSectionDivider(
  sectionDividers: SectionDividers | undefined,
  section: keyof SectionDividers
): SectionDivider {
  return sectionDividers?.[section] || DEFAULT_SECTION_DIVIDERS[section];
}
