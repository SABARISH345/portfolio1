import "dotenv/config";
import mongoose from "mongoose";
import Profile from "../models/Profile.js";
import { connectDatabase } from "../config/database.js";

async function createProfile(): Promise<void> {
  let isConnected = false;

  try {
    // Connect to database
    await connectDatabase();
    isConnected = true;

    // Check if profile already exists
    const existingProfile = await Profile.findOne();
    if (existingProfile) {
      console.log("Profile already exists. No action taken.");
      await mongoose.disconnect();
      process.exit(0);
    }

    // Create profile with exact current frontend content
    await Profile.create({
      // Hero fields - exact values from src/data/portfolioData.ts
      greeting: "Hi, I'm",
      name: "SABARISH M",
      title: "Full Stack Developer",
      tagline: "A passionate developer focused on learning, building, and creating meaningful digital experiences.",
      contactButtonText: "Contact Me",
      cvButtonText: "Download CV",
      cvUrl: "#",
      profilePhotoUrl: "/profile.png",
      heroStatus: "STATUS / BUILDING",
      heroChapter: "PROLOGUE 00",
      heroWatermark: "SYS / DEV",

      // Social links - exact values from src/data/portfolioData.ts
      socialLinks: {
        linkedin: {
          url: "https://www.linkedin.com/in/sabarish-m-2310a527b/",
          enabled: true,
        },
        email: {
          url: "mailto:mmsabarishmohan2@gmail.com",
          enabled: true,
        },
        github: {
          url: "https://github.com/SABARISH345",
          enabled: true,
        },
        phone: {
          url: "tel:+919944036296",
          enabled: true,
        },
      },

      // About fields - exact values from src/components/About.tsx
      aboutSectionLabel: "About Me",
      aboutHeading: "Building, Learning & Creating",
      aboutParagraphs: [
        "I'm Sabarish M, a Computer Science and Engineering student and aspiring Full Stack Developer who enjoys turning ideas into practical digital experiences.",
        "I work with technologies across frontend, backend, and databases, and I'm continuously strengthening my problem-solving skills through development projects and DSA practice.",
        "I enjoy building applications that are not only functional, but also clean, responsive, and easy to use. My current focus is on becoming a strong full-stack developer and preparing for software development opportunities.",
      ],
      aboutHighlights: [
        {
          label: "Focus",
          value: "Full Stack Development",
        },
        {
          label: "Currently",
          value: "Building & Learning",
        },
        {
          label: "Interest",
          value: "Problem Solving",
        },
      ],
      aboutCardTitle: "SABARISH M",
      aboutCardSubtitle: "Full Stack Developer",
      aboutEducation: "Computer Science & Engineering",
      aboutLocation: "India",
      aboutCurrentFocus: "Building full-stack applications & optimizing code",
      aboutCodeBlock: `const developer = {
  name: "Sabarish M",
  role: "Full Stack Dev",
  mindset: "Keep Building"
};`,

      // Contact fields - exact values from src/components/Contact.tsx
      contactSectionLabel: "GET IN TOUCH",
      contactHeading: "Let's Connect",
      contactSubtitle: "Have a question, opportunity, or project in mind? Feel free to reach out.",
      contactInfoHeading: "Let's Talk",
      contactInfoDescription: "Whether you have an interesting freelance project, a career opportunity, or simply want to chat about tech and developer tools, my inbox is always open.",
      contactEmail: "mmsabarishmohan2@gmail.com",
      contactPhone: "+91 9944036296",
      contactLocation: "Tamil Nadu, India",
      contactFormHeader: "SEND A MESSAGE",
    });

    console.log("Profile created successfully with current Home page content");

    // Disconnect from database
    await mongoose.disconnect();
  } catch (error) {
    console.error("Error creating profile:");
    
    // Log error details for debugging
    if (error instanceof Error) {
      console.error("Error name:", error.name);
      console.error("Error message:", error.message);
      if (error.stack) {
        console.error("Stack trace:", error.stack);
      }
    } else {
      console.error("Unknown error:", error);
    }

    // Disconnect if connection was established
    if (isConnected) {
      await mongoose.disconnect();
    }

    process.exit(1);
  }
}

createProfile();
