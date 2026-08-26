import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Linkedin, Mail, Github, Phone, ArrowUpRight, FileText } from "lucide-react";
import { PORTFOLIO_CONFIG } from "../data/portfolioData";
import { ProfileData, SocialLink } from "../types";
import RunningSkillsBackground from "./RunningSkillsBackground";
import SectionDivider from "./SectionDivider";
import { getSectionDivider } from "../utils/sectionDividerDefaults";

// Dynamic map for the social icons
const IconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Linkedin: Linkedin,
  Mail: Mail,
  Github: Github,
  Phone: Phone,
};

interface HeroProps {
  profileData: ProfileData | null;
  staticData: typeof PORTFOLIO_CONFIG;
  profileFetchCompleted: boolean;
}

export default function Hero({ profileData, staticData, profileFetchCompleted }: HeroProps) {
  // Hidden admin trigger: 7 clicks on profile picture
  const [clickCount, setClickCount] = useState(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Error state for failed image URLs
  const [failedPhotoUrl, setFailedPhotoUrl] = useState<string | null>(null);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Reset error state when profile photo URL changes
  useEffect(() => {
    setFailedPhotoUrl(null);
  }, [profileData?.profilePhotoUrl]);

  const handleProfileClick = () => {
    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Increment click count
    const newCount = clickCount + 1;
    setClickCount(newCount);

    // If 7 clicks, navigate to admin login
    if (newCount === 7) {
      setClickCount(0);
      window.history.pushState(null, "", "/admin/login");
      window.dispatchEvent(new Event("pushstate"));
      return;
    }

    // Set/reset 3-second timeout to reset count
    timeoutRef.current = setTimeout(() => {
      setClickCount(0);
    }, 3000);
  };

  // Use profileData if available, otherwise fall back to staticData
  const data = profileData || {
    greeting: staticData.greeting,
    name: staticData.name,
    title: staticData.title,
    tagline: staticData.tagline,
    contactButtonText: staticData.contactButtonText,
    cvButtonText: staticData.cvButtonText,
    cvUrl: staticData.cvUrl,
    profilePhotoUrl: staticData.profilePhotoUrl,
    heroStatus: "STATUS / BUILDING",
    heroChapter: "PROLOGUE 00",
    heroWatermark: "SYS / DEV",
    socialLinks: {
      linkedin: { url: staticData.socialLinks.find(s => s.iconName === "Linkedin")?.url || "", enabled: true },
      email: { url: staticData.socialLinks.find(s => s.iconName === "Mail")?.url || "", enabled: true },
      github: { url: staticData.socialLinks.find(s => s.iconName === "Github")?.url || "", enabled: true },
      phone: { url: staticData.socialLinks.find(s => s.iconName === "Phone")?.url || "", enabled: true },
    },
  };

  const {
    greeting,
    name,
    title,
    tagline,
    contactButtonText,
    cvButtonText,
    cvUrl,
    profilePhotoUrl,
    heroStatus,
    heroChapter,
    heroWatermark,
    socialLinks,
  } = data;

  // Convert new socialLinks structure to old SocialLink array format for rendering
  const socialLinksArray: SocialLink[] = [
    {
      name: "LinkedIn",
      url: socialLinks.linkedin.url,
      iconName: "Linkedin",
      ariaLabel: "Visit Sabarish M's LinkedIn Profile",
      tooltip: "Connect on LinkedIn",
    },
    {
      name: "Email",
      url: socialLinks.email.url.startsWith("mailto:") ? socialLinks.email.url : `mailto:${socialLinks.email.url}`,
      iconName: "Mail",
      ariaLabel: "Email Sabarish M",
      tooltip: "Send an Email",
    },
    {
      name: "GitHub",
      url: socialLinks.github.url,
      iconName: "Github",
      ariaLabel: "Visit Sabarish M's GitHub Profile",
      tooltip: "View GitHub Repositories",
    },
    {
      name: "Phone",
      url: socialLinks.phone.url,
      iconName: "Phone",
      ariaLabel: "Call Sabarish M",
      tooltip: "Call directly",
    },
  ].filter(social => {
    // Filter out disabled social links
    const platform = social.iconName.toLowerCase() as keyof typeof socialLinks;
    return socialLinks[platform]?.enabled !== false;
  });

  // Track cursor position on portrait panel for subtle interactive parallax
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Determine the photo URL to use
  const photoUrl = profileData?.profilePhotoUrl?.trim() || staticData.profilePhotoUrl;

  // Check if we have a usable backend photo (not static fallback and not failed)
  const hasUsableBackendPhoto =
    profileData?.profilePhotoUrl &&
    profileData.profilePhotoUrl !== "#" &&
    profileData.profilePhotoUrl !== "/profile.png" &&
    failedPhotoUrl !== profileData.profilePhotoUrl;

  // Final URL to render
  const finalPhotoUrl = hasUsableBackendPhoto ? profileData!.profilePhotoUrl : "/profile.png";

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };
  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  const handleDownloadCv = () => {
    // Check if CV is available
    if (!cvUrl || cvUrl === "#") {
      alert("CV is not available yet.");
      return;
    }

    // Step 1: Open viewer tab immediately using the public backend endpoint (synchronous)
    window.open("http://localhost:5000/api/profile/view-cv", "_blank", "noopener,noreferrer");

    // Step 2: Trigger download immediately using the public backend endpoint
    const downloadLink = document.createElement("a");
    downloadLink.href = "http://localhost:5000/api/profile/download-cv";
    downloadLink.download = "Sabarish-M-Resume.pdf";
    downloadLink.style.display = "none";
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-transparent text-[var(--text-main)] px-4 w-full min-h-[calc(100vh-6rem)] flex flex-col"
      style={{ isolation: "isolate" }}
    >
      {/* Dynamic Skewed Background Running Skills Marquee */}
      <RunningSkillsBackground />

      {/* Screen texture overlays */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(45deg,transparent_48%,rgba(59,130,246,0.03)_49%,rgba(59,130,246,0.03)_51%,transparent_52%)] [background-size:40px_40px] z-0" />

      {/* Responsive Grid Layout Container */}
      <div 
        className="relative z-10 w-full max-w-[95vw] lg:max-w-[92vw] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:grid lg:grid-cols-12 gap-8 lg:gap-16 items-center justify-between flex-1"
      >
        
        {/* LEFT COLUMN: OPEN IDENTITY AREA (No heavy card container) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          className="lg:col-span-4 flex flex-col justify-center items-start text-left relative z-10 lg:justify-self-start"
        >
          {/* Header chapter marker */}
          <div className="flex items-center gap-4 border-b border-slate-950/10 dark:border-white/10 pb-3 mb-6 w-full max-w-md">
            <span className="font-mono text-[10px] font-black uppercase tracking-widest bg-[#3b82f6] text-white px-2.5 py-0.5 rounded border-2 border-slate-950 dark:border-white shadow-[2px_2px_0px_#000] dark:shadow-[2px_2px_0px_rgba(255,255,255,0.15)]">
              {heroChapter}
            </span>
            <span className="font-mono text-[10px] text-muted font-extrabold tracking-widest uppercase">
              {heroStatus}
            </span>
          </div>

          {/* Greeting */}
          <p className="font-mono text-xs sm:text-sm font-black text-[#3b82f6] uppercase tracking-widest mb-3">
            {greeting}
          </p>
          
          {/* Manga Cover Heading Style Name */}
          <h1 className="font-display text-[clamp(2.5rem,7.5vw,5.5rem)] sm:text-7xl md:text-8xl font-extrabold text-primary uppercase tracking-tighter leading-[0.85] select-none flex items-baseline flex-nowrap whitespace-nowrap gap-[0.15em] drop-shadow-[4px_4px_0px_rgba(59,130,246,0.25)] mb-4">
            <span className="whitespace-nowrap">SABARISH</span>
            <span className="text-[#3b82f6] relative inline-block whitespace-nowrap">
              M.
              <span className="absolute left-0 bottom-1 w-full h-2 bg-[#3b82f6]/10 -z-10" />
            </span>
          </h1>

          {/* Subtitle Caption */}
          <div className="flex items-center gap-3 mt-2 mb-6">
            <span className="w-2.5 h-2.5 bg-[#3b82f6] rotate-45 border border-slate-950 dark:border-white" />
            <h2 className="font-mono text-sm sm:text-base font-black tracking-widest uppercase text-primary border-b-2 border-[#3b82f6]/40 pb-0.5">
              {title}
            </h2>
          </div>

          {/* Tagline / Narration text with high contrast */}
          <p className="text-sm sm:text-base md:text-lg text-secondary max-w-xl leading-relaxed font-semibold">
            {tagline}
          </p>

          {/* Tactical Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <a
              href="#contact"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#3b82f6] text-[#FAF8F2] dark:text-[#F2EFE7] font-extrabold rounded border-2 border-slate-950 dark:border-white shadow-[3px_3px_0px_#000] dark:shadow-[3px_3px_0px_rgba(255,255,255,0.15)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_#000] dark:hover:shadow-[4px_4px_0px_rgba(255,255,255,0.2)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#000] transition-all text-xs uppercase tracking-widest cursor-pointer group"
              aria-label="Navigate to contact section"
            >
              <span className="text-[#FAF8F2] dark:text-[#F2EFE7]">{contactButtonText}</span>
              <ArrowUpRight className="w-4.5 h-4.5 text-[#FAF8F2] dark:text-[#F2EFE7]" />
            </a>

            <button
              onClick={handleDownloadCv}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#FAF8F2] dark:bg-[#161618] text-slate-950 dark:text-[#F2EFE7] hover:text-slate-950 dark:hover:text-[#F2EFE7] font-bold rounded border-2 border-slate-950 dark:border-slate-800 hover:bg-[#E6DFD0] dark:hover:bg-slate-800/40 shadow-[3px_3px_0px_rgba(59,130,246,0.15)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_rgba(59,130,246,0.2)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_rgba(59,130,246,0.1)] transition-all text-xs uppercase tracking-widest cursor-pointer group"
              aria-label="Download my resume"
            >
              <FileText className="w-4.5 h-4.5 text-[#3b82f6] group-hover:text-[#3b82f6] transition-colors" />
              <span className="text-slate-950 dark:text-[#F2EFE7] group-hover:text-slate-950 dark:group-hover:text-[#F2EFE7] transition-colors duration-300">{cvButtonText}</span>
            </button>
          </div>
        </motion.div>

        {/* CENTER COLUMN: SOCIAL LINKS IN A NARROW OPEN MANGA SIDE STRIP */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="lg:col-span-3 flex lg:flex-col items-center justify-center relative min-h-[50px] lg:min-h-[220px] w-full"
        >
          {/* Aesthetic guiding lines */}
          <div className="absolute w-[2px] h-[80%] bg-slate-950/10 dark:bg-white/10 -z-10 hidden lg:block" />
          <div className="absolute h-[2px] w-[50%] bg-slate-950/10 dark:bg-white/10 -z-10 block lg:hidden" />

          <div className="flex flex-row lg:flex-col gap-5 justify-center items-center z-10">
            {socialLinksArray.map((social) => {
              const IconComponent = IconMap[social.iconName];
              if (!IconComponent) return null;

              return (
                <div key={social.name} className="relative group">
                  <a
                    href={social.url}
                    target={social.url.startsWith("http") || (social.name === "Email" && social.url.startsWith("mailto:")) ? "_blank" : undefined}
                    rel={social.url.startsWith("http") || (social.name === "Email" && social.url.startsWith("mailto:")) ? "noopener noreferrer" : undefined}
                    className="flex items-center justify-center w-10 h-10 rounded-full border-2 border-slate-950 dark:border-slate-800 bg-[var(--bg-social-icon)] text-[var(--text-social-icon)] hover:bg-[#3b82f6] hover:text-white dark:hover:text-white hover:border-slate-950 dark:hover:border-white transition-all duration-200 shadow-[2px_2px_0px_#000] dark:shadow-[2px_2px_0px_rgba(255,255,255,0.08)] hover:-translate-y-0.5 active:translate-y-0"
                    aria-label={social.ariaLabel}
                  >
                    <IconComponent className="w-4.5 h-4.5" />
                  </a>

                  {/* Tactile Tooltip Label */}
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-3 lg:left-full lg:translate-x-0 lg:-translate-y-1/2 lg:top-1/2 lg:bottom-auto lg:ml-4 px-2 py-0.5 bg-slate-950 text-white text-[9px] font-mono rounded border border-white/20 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 whitespace-nowrap shadow-md z-50 uppercase tracking-widest">
                    {social.name}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* RIGHT COLUMN: REFINED INTERACTIVE PORTRAIT PANEL */}
        <motion.div
          initial={{ opacity: 0, x: 25 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          className="lg:col-span-5 flex items-center justify-center w-full lg:justify-self-end"
        >
          <div
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="w-full max-w-[280px] sm:max-w-[320px] aspect-[4/5] sm:aspect-[3/4] lg:aspect-[4/5] relative group bg-transparent overflow-visible flex items-center justify-center"
          >
            {/* Outer Manga Offset Shadow Border */}
            <div 
              style={{
                transform: `translate(${mousePos.x * 5}px, ${mousePos.y * 5}px)`,
                transition: "transform 0.1s ease-out"
              }}
              className="absolute inset-0 bg-transparent border-4 border-slate-950 dark:border-white translate-x-2.5 translate-y-2.5 -z-10 rounded-[4px_24px_4px_24px]"
            />

            {/* Main Interactive Frame Panel */}
            <div 
              className="w-full h-full relative overflow-hidden border-4 border-slate-950 dark:border-white rounded-[4px_24px_4px_24px] bg-[var(--background-app)] shadow-[3px_3px_0px_rgba(0,0,0,1)] dark:shadow-[3px_3px_0px_rgba(255,255,255,0.15)] group-hover:shadow-[6px_6px_0px_rgba(0,0,0,1)] dark:group-hover:shadow-[6px_6px_0px_rgba(255,255,255,0.2)] transition-shadow duration-300"
            >
              {/* Halftone pattern overlay shift */}
              <div 
                style={{
                  transform: `translate(${mousePos.x * -6}px, ${mousePos.y * -6}px)`,
                  transition: "transform 0.1s ease-out"
                }}
                className="absolute inset-0 pointer-events-none opacity-15 bg-[radial-gradient(#151515_1px,transparent_1px)] dark:bg-[radial-gradient(#f2efe7_1.2px,transparent_1.2px)] [background-size:8px_8px] z-0" 
              />

              {/* Faint manga action speed lines inside panel */}
              <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(45deg,transparent_46%,#3b82f6_47%,#3b82f6_53%,transparent_54%)] [background-size:16px_16px] z-0" />

              {/* Dynamic Blue Accent sticker bar */}
              <div 
                style={{
                  transform: `translate(${mousePos.x * 3}px, ${mousePos.y * -3}px)`,
                  transition: "transform 0.1s ease-out"
                }}
                className="absolute top-5 left-0 w-3 h-12 bg-[#3b82f6] border-y border-r-2 border-slate-950 dark:border-white z-10"
              />

              {/* Real Profile Image container with micro-parallax */}
              <div
                onClick={handleProfileClick}
                className="w-full h-full relative z-10 p-2 overflow-hidden cursor-pointer"
              >
                {/* Render the image directly when URL exists */}
                {profileFetchCompleted && (
                  <img
                    key={finalPhotoUrl}
                    src={finalPhotoUrl}
                    alt={`${name} Portrait`}
                    style={{
                      transform: `translate(${mousePos.x * 8}px, ${mousePos.y * 8}px) scale(1.03)`,
                      transition: "transform 0.1s ease-out",
                    }}
                    onError={() => {
                      setFailedPhotoUrl(finalPhotoUrl);
                    }}
                    className="w-full h-full object-cover select-none"
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>

              {/* Sub-label watermark corner */}
              <div className="absolute bottom-3 right-3 bg-slate-950 dark:bg-white text-white dark:text-slate-950 px-2 py-0.5 border border-slate-950 dark:border-white text-[8px] font-mono tracking-widest uppercase font-black z-20">
                {heroWatermark}
              </div>
            </div>
          </div>
        </motion.div>

      </div>
      
      <div className="mt-auto">
        <SectionDivider 
          sectionNumber={getSectionDivider(profileData?.sectionDividers, "hero").sectionNumber}
          sectionName={getSectionDivider(profileData?.sectionDividers, "hero").sectionName}
          centerText={getSectionDivider(profileData?.sectionDividers, "hero").centerText}
          rightText={getSectionDivider(profileData?.sectionDividers, "hero").rightText}
        />
      </div>
    </section>
  );
}
