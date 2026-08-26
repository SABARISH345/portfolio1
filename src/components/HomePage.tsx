import React, { useEffect } from "react";
import Hero from "./Hero";
import About from "./About";
import Contact from "./Contact";
import GlobalFooter from "./GlobalFooter";
import { ProfileData } from "../types";
import { PORTFOLIO_CONFIG } from "../data/portfolioData";

interface HomePageProps {
  profileData: ProfileData | null;
  profileFetchCompleted: boolean;
}

// Shared scroll helper
const scrollToSection = (sectionId: string): boolean => {
  const element = document.getElementById(sectionId);
  if (!element) return false;

  const navbarOffset = 80;
  const targetTop = element.getBoundingClientRect().top + window.scrollY - navbarOffset;

  window.scrollTo({
    top: targetTop,
    behavior: "smooth"
  });

  return true;
};

export default function HomePage({ profileData, profileFetchCompleted }: HomePageProps) {
  // Handle hash-based scrolling after Home content has mounted
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const sectionId = hash.replace("#", "");
      if (sectionId === "about" || sectionId === "contact") {
        // Use requestAnimationFrame to ensure DOM is fully rendered
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            scrollToSection(sectionId);
          });
        });
      }
    }
  }, []);

  return (
    <>
      <Hero profileData={profileData} staticData={PORTFOLIO_CONFIG} profileFetchCompleted={profileFetchCompleted} />
      <About profileData={profileData} />
      <Contact profileData={profileData} />
      <GlobalFooter 
        sectionNumber={profileData?.sectionDividers?.contact?.sectionNumber || "09"}
        sectionName={profileData?.sectionDividers?.contact?.sectionName || "CONTACT SECTION"}
        centerText={profileData?.sectionDividers?.contact?.centerText || "LET'S BUILD SOMETHING MEANINGFUL"}
        rightText={profileData?.sectionDividers?.contact?.rightText || "GET IN TOUCH"}
      />
    </>
  );
}
