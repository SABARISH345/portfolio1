import { HeroData } from "../types";

export const PORTFOLIO_CONFIG: HeroData = {
  greeting: "Hi, I'm",
  name: "SABARISH M",
  title: "Full Stack Developer",
  tagline: "A passionate developer focused on learning, building, and creating meaningful digital experiences.",
  contactButtonText: "Contact Me",
  cvButtonText: "Download CV",
  cvUrl: "#", // Add CV PDF path here, e.g. "/sabarish_m_resume.pdf"
  profilePhotoUrl: "/profile.png", // High-quality professional studio portrait from Unsplash
  socialLinks: [
    {
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/sabarish-m-2310a527b/",
      iconName: "Linkedin",
      ariaLabel: "Visit Sabarish M's LinkedIn Profile",
      tooltip: "Connect on LinkedIn",
    },
    {
      name: "Email",
      url: "mailto:mmsabarishmohan2@gmail.com", // From the user email in metadata
      iconName: "Mail",
      ariaLabel: "Email Sabarish M",
      tooltip: "Send an Email",
    },
    {
      name: "GitHub",
      url: "https://github.com/SABARISH345",
      iconName: "Github",
      ariaLabel: "Visit Sabarish M's GitHub Profile",
      tooltip: "View GitHub Repositories",
    },
    {
      name: "Phone",
      url: "tel:+919944036296", // Replace with real Phone Number
      iconName: "Phone",
      ariaLabel: "Call Sabarish M",
      tooltip: "Call directly",
    },
  ],
};
