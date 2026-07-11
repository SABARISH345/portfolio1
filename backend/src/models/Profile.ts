import mongoose, { Schema, Document } from "mongoose";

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

export interface IProfile extends Document {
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

const ProfileSchema: Schema = new Schema(
  {
    // Hero fields
    greeting: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    tagline: {
      type: String,
      required: true,
    },
    contactButtonText: {
      type: String,
      required: true,
    },
    cvButtonText: {
      type: String,
      required: true,
    },
    cvUrl: {
      type: String,
      required: true,
    },
    profilePhotoUrl: {
      type: String,
      required: true,
    },
    profilePhotoPublicId: {
      type: String,
      required: false,
    },
    heroStatus: {
      type: String,
      required: true,
    },
    heroChapter: {
      type: String,
      required: true,
    },
    heroWatermark: {
      type: String,
      required: true,
    },

    // Social links
    socialLinks: {
      linkedin: {
        url: { type: String, required: true },
        enabled: { type: Boolean, required: true, default: true },
      },
      email: {
        url: { type: String, required: true },
        enabled: { type: Boolean, required: true, default: true },
      },
      github: {
        url: { type: String, required: true },
        enabled: { type: Boolean, required: true, default: true },
      },
      phone: {
        url: { type: String, required: true },
        enabled: { type: Boolean, required: true, default: true },
      },
    },

    // About fields
    aboutSectionLabel: {
      type: String,
      required: true,
    },
    aboutHeading: {
      type: String,
      required: true,
    },
    aboutParagraphs: {
      type: [String],
      required: true,
    },
    aboutHighlights: {
      type: [
        {
          label: { type: String, required: true },
          value: { type: String, required: true },
        },
      ],
      required: true,
    },
    aboutCardTitle: {
      type: String,
      required: true,
    },
    aboutCardSubtitle: {
      type: String,
      required: true,
    },
    aboutEducation: {
      type: String,
      required: true,
    },
    aboutLocation: {
      type: String,
      required: true,
    },
    aboutCurrentFocus: {
      type: String,
      required: true,
    },
    aboutCodeBlock: {
      type: String,
      required: true,
    },

    // Contact fields
    contactSectionLabel: {
      type: String,
      required: true,
    },
    contactHeading: {
      type: String,
      required: true,
    },
    contactSubtitle: {
      type: String,
      required: true,
    },
    contactInfoHeading: {
      type: String,
      required: true,
    },
    contactInfoDescription: {
      type: String,
      required: true,
    },
    contactEmail: {
      type: String,
      required: true,
    },
    contactPhone: {
      type: String,
      required: true,
    },
    contactLocation: {
      type: String,
      required: true,
    },
    contactFormHeader: {
      type: String,
      required: true,
    },

    // Section dividers (optional for backward compatibility)
    sectionDividers: {
      hero: {
        sectionNumber: { type: String, default: "01" },
        sectionName: { type: String, default: "HERO SECTION" },
        centerText: { type: String, default: "Available for freelance opportunities" },
        rightText: { type: String, default: "Portfolio 2026" },
      },
      about: {
        sectionNumber: { type: String, default: "02" },
        sectionName: { type: String, default: "ABOUT SECTION" },
        centerText: { type: String, default: "Building • Learning • Creating" },
        rightText: { type: String, default: "Developer Profile" },
      },
      skills: {
        sectionNumber: { type: String, default: "03" },
        sectionName: { type: String, default: "SKILLS SECTION" },
        centerText: { type: String, default: "Tools • Technologies • Expertise" },
        rightText: { type: String, default: "Tech Stack" },
      },
      education: {
        sectionNumber: { type: String, default: "04" },
        sectionName: { type: String, default: "EDUCATION SECTION" },
        centerText: { type: String, default: "Learning • Growth • Foundation" },
        rightText: { type: String, default: "Academic Journey" },
      },
      experience: {
        sectionNumber: { type: String, default: "05" },
        sectionName: { type: String, default: "EXPERIENCE SECTION" },
        centerText: { type: String, default: "Work • Practice • Progress" },
        rightText: { type: String, default: "Professional Journey" },
      },
      projects: {
        sectionNumber: { type: String, default: "06" },
        sectionName: { type: String, default: "PROJECTS SECTION" },
        centerText: { type: String, default: "Ideas • Code • Execution" },
        rightText: { type: String, default: "Selected Work" },
      },
      certificates: {
        sectionNumber: { type: String, default: "07" },
        sectionName: { type: String, default: "CERTIFICATES SECTION" },
        centerText: { type: String, default: "Learning • Validated" },
        rightText: { type: String, default: "Credentials" },
      },
      achievements: {
        sectionNumber: { type: String, default: "08" },
        sectionName: { type: String, default: "ACHIEVEMENTS SECTION" },
        centerText: { type: String, default: "Milestones • Progress" },
        rightText: { type: String, default: "Recognition" },
      },
      contact: {
        sectionNumber: { type: String, default: "09" },
        sectionName: { type: String, default: "CONTACT SECTION" },
        centerText: { type: String, default: "Let's Build Something Meaningful" },
        rightText: { type: String, default: "Get In Touch" },
      },
    },

    // Future resume support
    cvPublicId: {
      type: String,
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

const Profile = mongoose.models.Profile || mongoose.model<IProfile>("Profile", ProfileSchema);

export default Profile;
