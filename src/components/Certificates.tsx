import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  Award, 
  Shield, 
  ExternalLink, 
  Calendar, 
  Sparkles, 
  ArrowLeft, 
  X,
  CheckCircle,
  FileText,
  RefreshCw,
  AlertCircle
} from "lucide-react";
import SectionDivider from "./SectionDivider";
import { getSectionDivider } from "../utils/sectionDividerDefaults";

interface CertificateItem {
  _id: string;
  title: string;
  issuer: string;
  issueDate: string;
  skills: string[];
  credentialUrl?: string;
  featured: boolean;
  category: "Development" | "Networking" | "Cybersecurity" | "Cloud" | "Database" | "AI / ML" | "Other";
  order: number;
  isVisible: boolean;
  certificateUrl?: string;
  certificatePublicId?: string;
  certificateResourceType?: "image" | "raw";
  certificateFormat?: string;
}

const FILTERS = [
  { id: "all", label: "All Certificates" },
  { id: "Development", label: "Development" },
  { id: "Networking", label: "Networking" },
  { id: "Cybersecurity", label: "Cybersecurity" },
  { id: "Cloud", label: "Cloud" },
  { id: "Database", label: "Database" },
  { id: "AI / ML", label: "AI / ML" },
  { id: "Other", label: "Other" }
] as const;

// Custom hook to detect document dark mode state dynamically via MutationObserver
const useIsDark = () => {
  const [isDark, setIsDark] = useState(() => {
    if (typeof document !== "undefined") {
      return document.documentElement.classList.contains("dark");
    }
    return false;
  });

  useEffect(() => {
    if (typeof document === "undefined") return;
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return isDark;
};

// High-fidelity certificate rendering component
const CertificateSVG = ({ 
  title, 
  issuer, 
  date, 
  category 
  }: { 
  title: string; 
  issuer: string; 
  date: string; 
  category: string; 
}) => {
  const isDark = useIsDark();

  let primaryColor = "#3b82f6"; // Blue
  let secondaryColor = "#1e3a8a"; // Navy
  let accentColor = "#eab308"; // Gold

  if (isDark) {
    // Dark Mode Theme Safe Category Palettes
    if (category === "Cybersecurity") {
      primaryColor = "#cbd5e1"; // Light Slate
      secondaryColor = "#f87171"; // Light Red
      accentColor = "#ef4444";
    } else if (category === "Networking") {
      primaryColor = "#38bdf8"; // Light Sky
      secondaryColor = "#e2e8f0"; // Light Slate
      accentColor = "#0ea5e9";
    } else if (category === "Development") {
      primaryColor = "#818cf8"; // Light Indigo
      secondaryColor = "#c7d2fe"; // Soft Indigo
      accentColor = "#fbbf24";
    } else {
      primaryColor = "#34d399"; // Light Emerald
      secondaryColor = "#a7f3d0"; // Soft Mint
      accentColor = "#f59e0b";
    }
  } else {
    // Light Mode Theme Safe Category Palettes
    if (category === "Cybersecurity") {
      primaryColor = "#0f172a"; // Dark Slate
      secondaryColor = "#ef4444"; // Red accent
      accentColor = "#dc2626";
    } else if (category === "Networking") {
      primaryColor = "#0284c7"; // Sky
      secondaryColor = "#0f172a"; // Slate
      accentColor = "#0ea5e9";
    } else if (category === "Development") {
      primaryColor = "#6366f1"; // Indigo
      secondaryColor = "#312e81"; // Deep Indigo
      accentColor = "#fbbf24";
    } else {
      primaryColor = "#10b981"; // Emerald
      secondaryColor = "#064e3b"; // Deep green
      accentColor = "#f59e0b";
    }
  }

  return (
    <svg 
      viewBox="0 0 420 280" 
      className="w-full h-full select-none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background Frame - Utilizing semantic colors for absolute readability */}
      <rect width="420" height="280" rx="12" fill="var(--surface-secondary)" stroke="var(--border-color)" strokeWidth="4" />
      <rect x="8" y="8" width="404" height="264" rx="8" fill="var(--surface-primary)" stroke={primaryColor} strokeWidth="1.5" strokeOpacity="0.4" />
      
      {/* Corner Ornaments */}
      <path d="M 12 28 L 12 12 L 28 12" fill="none" stroke={primaryColor} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M 408 28 L 408 12 L 392 12" fill="none" stroke={primaryColor} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M 12 252 L 12 268 L 28 268" fill="none" stroke={primaryColor} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M 408 252 L 408 268 L 392 268" fill="none" stroke={primaryColor} strokeWidth="2.5" strokeLinecap="round" />

      {/* Grid Pattern Background */}
      <defs>
        <pattern id={`cert-grid-${category}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="var(--border-color)" strokeWidth="0.5" strokeOpacity="0.08" />
        </pattern>
      </defs>
      <rect x="12" y="12" width="396" height="256" fill={`url(#cert-grid-${category})`} rx="8" />

      {/* Header Label */}
      <text x="210" y="48" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="10" fontWeight="800" fill={primaryColor} letterSpacing="2.5">
        CERTIFICATE OF LEARNING
      </text>

      {/* Divider */}
      <path d="M 180 60 L 240 60" stroke={secondaryColor} strokeWidth="1" strokeLinecap="round" opacity="0.3" />

      {/* Presentational Text */}
      <text x="210" y="85" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="7" fontWeight="600" fill="var(--text-muted)" letterSpacing="1">
        THIS IS PROUDLY PRESENTED TO
      </text>

      {/* Recipient Name */}
      <text x="210" y="112" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="18" fontWeight="800" fill="var(--text-primary)" letterSpacing="0.5">
        SABARISH M
      </text>

      {/* Description */}
      <text x="210" y="132" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="7.5" fontWeight="500" fill="var(--text-muted)">
        for successfully completing and mastering the curriculum of
      </text>

      {/* Certificate Title */}
      <text x="210" y="162" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="12" fontWeight="800" fill={primaryColor} letterSpacing="0.2">
        {title}
      </text>

      {/* Thin Line divider */}
      <line x1="100" y1="180" x2="320" y2="180" stroke="var(--border-color)" strokeWidth="1" strokeOpacity="0.15" />

      {/* Issuer Block */}
      <g transform="translate(80, 205)">
        <text x="0" y="0" fontFamily="system-ui, sans-serif" fontSize="6.5" fontWeight="600" fill="var(--text-muted)" letterSpacing="0.5">ISSUED BY</text>
        <text x="0" y="14" fontFamily="system-ui, sans-serif" fontSize="9" fontWeight="800" fill="var(--text-primary)">{issuer}</text>
      </g>

      {/* Date Block */}
      <g transform="translate(260, 205)">
        <text x="0" y="0" fontFamily="system-ui, sans-serif" fontSize="6.5" fontWeight="600" fill="var(--text-muted)" letterSpacing="0.5">DATE OF ISSUANCE</text>
        <text x="0" y="14" fontFamily="system-ui, sans-serif" fontSize="9" fontWeight="800" fill="var(--text-primary)">{date}</text>
      </g>

      {/* Decorative Seal or Badge */}
      <g transform="translate(210, 218) scale(0.85)">
        {/* Seal Outer Ribbon */}
        <path d="M -10 10 L -18 32 L 0 25 L 18 32 L 10 10 Z" fill={primaryColor} opacity="0.15" />
        <path d="M -5 10 L -10 32 L 5 27 L 20 32 L 12 10 Z" fill={secondaryColor} opacity="0.25" />
        
        {/* Seal Body */}
        <circle cx="0" cy="0" r="16" fill={accentColor} />
        <circle cx="0" cy="0" r="13" fill="none" stroke="#ffffff" strokeWidth="1" strokeDasharray="3 1.5" />
        
        {/* Inner Star */}
        <path d="M 0 -8 L 2.4 -2.5 L 8.3 -2.5 L 3.5 1 L 5.3 6.8 L 0 3.3 L -5.3 6.8 L -3.5 1 L -8.3 -2.5 L -2.4 -2.5 Z" fill="#ffffff" />
      </g>
    </svg>
  );
};

export default function Certificates() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeModalCert, setActiveModalCert] = useState<CertificateItem | null>(null);
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch certificates from API
  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await fetch('/api/certificates');
        const data = await response.json();
        
        if (data.success && Array.isArray(data.certificates)) {
          setCertificates(data.certificates);
        } else {
          setError('Invalid response format from server.');
          setCertificates([]);
        }
      } catch (err) {
        setError('Unable to load certificates. Please try again.');
        setCertificates([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCertificates();
  }, []);

  // Sort certificates by order ascending, then title alphabetically
  const sortedCertificates = useMemo(() => {
    return [...certificates].sort((a, b) => {
      if (a.order !== b.order) {
        return a.order - b.order;
      }
      return a.title.localeCompare(b.title);
    });
  }, [certificates]);

  const filteredCertificates = useMemo(() => {
    return sortedCertificates.filter((cert) => {
      const matchesCategory = selectedCategory === "all" || cert.category === selectedCategory;
      const matchesSearch = cert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cert.issuer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cert.skills.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [sortedCertificates, selectedCategory, searchQuery]);

  // Sync keyboard escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveModalCert(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleBackToHome = (e: React.MouseEvent) => {
    e.preventDefault();
    window.history.pushState(null, "", "/");
    window.dispatchEvent(new Event("pushstate"));
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 50);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        type: "spring", 
        stiffness: 100, 
        damping: 18 
      } 
    }
  };

  return (
    <section id="certificates" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8 md:pb-12 flex flex-col items-center relative overflow-visible min-h-[calc(100vh-8rem)]" style={{ isolation: "isolate" }}>
      
      {/* HEADER SECTION */}
      <div className="w-full text-center space-y-4 mb-12 sm:mb-16 relative z-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 dark:bg-blue-500/15 rounded-full border border-blue-500/20 text-[#3b82f6] text-xs font-semibold tracking-wider uppercase">
          <Award className="w-3.5 h-3.5" />
          <span>My Credentials</span>
        </div>

        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-primary tracking-tight leading-none">
          Certificates & <span className="text-[#3b82f6]">Achievements</span>
        </h1>

        <p className="font-sans text-base sm:text-lg text-secondary max-w-2xl mx-auto leading-relaxed">
          Certifications and learning milestones that reflect my continuous growth in technology.
        </p>
      </div>

      {/* CONTROLS: BACK BUTTON, SEARCH & FILTERS */}
      <div className="w-full space-y-6 sm:space-y-8 mb-10 sm:mb-12 relative z-10">
        <div className="flex flex-col sm:flex-row gap-4 w-full items-center justify-between">
          
          {/* Back button */}
          <button
            onClick={handleBackToHome}
            className="flex items-center gap-2 text-sm font-bold text-[#3b82f6] hover:text-blue-600 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Portfolio</span>
          </button>

          {/* Search Bar */}
          <div className="relative w-full sm:max-w-md">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-muted">
              <Search className="w-4.5 h-4.5" />
            </span>
            <input
              type="text"
              placeholder="Search certificates by name, issuer, or skill..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-[#FAF8F2] dark:bg-[#161618] border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary shadow-sm transition-all"
            />
          </div>
        </div>

        {/* Filter Pill Tabs */}
        <div className="flex items-center justify-start gap-2 overflow-x-auto pb-2 scrollbar-none w-full border-b-2 border-[#151515]/10 dark:border-slate-800/60">
          {FILTERS.map((filter) => {
            const isSelected = selectedCategory === filter.id;
            return (
              <button
                key={filter.id}
                onClick={() => setSelectedCategory(filter.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-sans font-semibold transition-all cursor-pointer flex-shrink-0 focus:outline-none ${
                  isSelected
                    ? "bg-[#3b82f6] text-[#FAF8F2] dark:text-[#F2EFE7] border-2 border-[#151515] dark:border-[#2D2D35] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35]"
                    : "bg-[#FAF8F2] dark:bg-[#161618] text-[#151515] dark:text-[#CCCCCC] border-2 border-[#151515] dark:border-[#2D2D35] hover:bg-[#EFEBE0] dark:hover:bg-[#232328]"
                }`}
              >
                <span>{filter.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* COMPACT CERTIFICATE SHOWCASE GRID */}
      {isLoading ? (
        <div className="w-full flex items-center justify-center py-16 sm:py-24 relative z-10">
          <RefreshCw className="w-8 h-8 text-[#3b82f6] animate-spin" />
        </div>
      ) : error ? (
        <div className="w-full p-6 rounded-xl border-2 border-red-700 dark:border-red-800 bg-red-50 dark:bg-red-950/30 mb-6 relative z-10">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-700 dark:text-red-400 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-sans text-sm font-semibold text-red-700 dark:text-red-400">
                {error}
              </p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-sans font-bold text-sm rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] transition-all duration-300 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      ) : certificates.length === 0 ? (
        <div className="w-full text-center py-16 sm:py-24 relative z-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#FAF8F2] dark:bg-[#232328] border-2 border-[#151515] dark:border-[#2D2D35] text-[#151515] dark:text-[#7E7F87] mb-4">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="font-display text-lg font-extrabold text-primary mb-1">
            No certificates available yet.
          </h3>
        </div>
      ) : filteredCertificates.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full relative z-10">
          {filteredCertificates.map((cert) => {
              const hasVerify = !!cert.credentialUrl;

              return (
                <div
                  key={cert._id}
                  className="rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary p-4 flex flex-col justify-between shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] hover:shadow-[6px_6px_0px_0px_#3b82f6] dark:hover:shadow-[6px_6px_0px_0px_#3b82f6] hover:border-[#3b82f6] dark:hover:border-[#3b82f6] hover:-translate-y-1 transition-all duration-300 relative group overflow-hidden"
                >
                  
                  {/* Subtle top edge thin blue highlight line */}
                  <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-transparent via-[#3b82f6]/50 to-transparent opacity-75 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Top Portion: Preview frame, title, issuer, issueDate, skills */}
                  <div>
                    {/* Certificate Preview Frame with a different layer tone */}
                    <div 
                      onClick={() => setActiveModalCert(cert)}
                      className="relative aspect-[4/3] sm:aspect-video rounded-lg overflow-hidden bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] mb-4 p-2 transition-all duration-300 group-hover:border-blue-500/20 cursor-pointer flex items-center justify-center shadow-inner"
                    >
                      <div className="w-full h-full transform group-hover:scale-[1.02] transition-transform duration-300 select-none">
                        {cert.certificateUrl && cert.certificateResourceType === "image" ? (
                          <img
                            src={cert.certificateUrl}
                            alt={cert.title}
                            className="w-full h-full object-contain"
                          />
                        ) : cert.certificateUrl && (cert.certificateResourceType === "raw" || cert.certificateFormat === "pdf") ? (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-surface-primary">
                            <FileText className="w-16 h-16 text-muted mb-2" />
                            <span className="text-xs font-bold text-muted">PDF Certificate</span>
                          </div>
                        ) : (
                          <CertificateSVG 
                            title={cert.title} 
                            issuer={cert.issuer} 
                            date={cert.issueDate} 
                            category={cert.category} 
                          />
                        )}
                      </div>
                      
                      {/* Hover Overlay with magnification indicator */}
                      <div className="absolute inset-0 bg-blue-500/0 group-hover:bg-blue-500/5 backdrop-blur-[1px] transition-all duration-300 flex items-center justify-center">
                        <span className="opacity-0 group-hover:opacity-100 px-3 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-md text-[#FAF8F2] text-[11px] font-sans font-bold flex items-center gap-1 shadow-md transition-all duration-300 scale-90 group-hover:scale-100">
                          <Search className="w-3.5 h-3.5" />
                          <span>Click to Enlarge</span>
                        </span>
                      </div>

                      {/* Featured Badge */}
                      {cert.featured && (
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#3b82f6] text-[#FAF8F2] dark:text-[#F2EFE7] border border-[#151515] dark:border-[#2D2D35] shadow-sm z-10">
                          FEATURED
                        </span>
                      )}
                    </div>

                    {/* Metadata Section */}
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-base sm:text-lg font-extrabold text-primary leading-snug group-hover:text-[#3b82f6] dark:group-hover:text-[#3b82f6] transition-colors">
                          {cert.title}
                        </h3>
                      </div>

                      {/* Issuer Name */}
                      <p className="font-sans text-xs sm:text-sm font-bold text-secondary">
                        {cert.issuer}
                      </p>

                      {/* Optional Issue Date */}
                      {cert.issueDate && (
                        <div className="flex items-center gap-1.5 text-[11px] font-sans text-muted font-semibold">
                          <Calendar className="w-3.5 h-3.5 text-[#3b82f6]" />
                          <span>Issued: {cert.issueDate}</span>
                        </div>
                      )}

                      {/* Skills / Topics Tags */}
                      <div className="flex flex-wrap gap-1.5 pt-3">
                        {cert.skills.map(skill => (
                          <span 
                            key={skill}
                            className="px-2 py-0.5 rounded-md text-[10px] font-sans font-semibold bg-surface-primary text-primary border border-[#151515]/30 dark:border-slate-700/60 hover:border-[#3b82f6]/50 dark:hover:border-[#3b82f6]/50 hover:text-[#3b82f6] dark:hover:text-[#3b82f6] transition-colors"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Portion: View Certificate & Verify Credential action links */}
                  <div className="flex items-center gap-4 pt-4 mt-4 border-t border-[#151515]/10 dark:border-slate-800/40 text-xs font-bold">
                    <button 
                      onClick={() => setActiveModalCert(cert)}
                      className="flex items-center gap-1 text-[#3b82f6] dark:text-[#3b82f6] hover:text-[#2563eb] transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>View Certificate</span>
                    </button>

                    {hasVerify && (
                      <a 
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[#151515] dark:text-[#CCCCCC] hover:text-[#3b82f6] dark:hover:text-[#3b82f6] transition-colors ml-auto"
                      >
                        <span>Verify Credential</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                </div>
              );
            })}
        </div>
      ) : (
        <div className="w-full text-center py-16 sm:py-24 relative z-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#FAF8F2] dark:bg-[#232328] border-2 border-[#151515] dark:border-[#2D2D35] text-[#151515] dark:text-[#7E7F87] mb-4">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="font-display text-lg font-extrabold text-primary mb-1">
            No Certificates Found
          </h3>
          <p className="font-sans text-sm text-secondary max-w-sm mx-auto">
            We couldn't find any certificates matching "{searchQuery}" in this category.
          </p>
        </div>
      )}

      {/* LIGHTBOX MODAL VIEWER */}
      <AnimatePresence>
        {activeModalCert && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
            onClick={() => setActiveModalCert(null)}
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className="relative w-full max-w-3xl bg-[#F7F2E8] dark:bg-[#161618] border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl overflow-hidden shadow-2xl p-6 sm:p-8 flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button 
                onClick={() => setActiveModalCert(null)}
                className="absolute top-4 right-4 flex items-center justify-center w-10 h-10 rounded-full bg-[#FAF8F2] hover:bg-[#EFEBE0] dark:bg-[#232328] dark:hover:bg-[#2F2F35] border-2 border-[#151515] dark:border-[#2D2D35] text-[#151515] dark:text-[#CCCCCC] transition-colors cursor-pointer"
                aria-label="Close viewer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Title & Issuer Header */}
              <div className="w-full text-center pr-8 mb-6">
                <span className="text-[10px] sm:text-xs font-sans font-bold text-[#3b82f6] tracking-wider uppercase mb-1 block">
                  {activeModalCert.category} Certificate
                </span>
                <h2 className="font-display text-lg sm:text-2xl font-black text-[#151515] dark:text-[#F2EFE7] leading-tight">
                  {activeModalCert.title}
                </h2>
                <p className="font-sans text-xs sm:text-sm text-[#302F2D] dark:text-[#C5C6C9] font-bold mt-1">
                  Issued by {activeModalCert.issuer} • {activeModalCert.issueDate}
                </p>
              </div>

              {/* Certificate Image Frame */}
              <div className="w-full aspect-[4/3] sm:aspect-video rounded-xl overflow-hidden bg-[#FAF8F2] dark:bg-[#232328] border-2 border-[#151515] dark:border-[#2D2D35] p-4 sm:p-6 flex items-center justify-center relative mb-6 shadow-inner select-none">
                <div className="w-full h-full max-h-[420px]">
                  {activeModalCert.certificateUrl && activeModalCert.certificateResourceType === "image" ? (
                    <img
                      src={activeModalCert.certificateUrl}
                      alt={activeModalCert.title}
                      className="w-full h-full object-contain"
                    />
                  ) : activeModalCert.certificateUrl && (activeModalCert.certificateResourceType === "raw" || activeModalCert.certificateFormat === "pdf") ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-surface-primary">
                      <FileText className="w-24 h-24 text-muted mb-4" />
                      <span className="text-sm font-bold text-muted mb-2">PDF Certificate</span>
                      <a
                        href={activeModalCert.certificateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-[#3b82f6] text-white font-bold text-sm rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] hover:bg-blue-600 transition-colors cursor-pointer"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Open PDF</span>
                      </a>
                    </div>
                  ) : (
                    <CertificateSVG 
                      title={activeModalCert.title} 
                      issuer={activeModalCert.issuer} 
                      date={activeModalCert.issueDate} 
                      category={activeModalCert.category} 
                    />
                  )}
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
                {activeModalCert.credentialUrl && (
                  <a 
                    href={activeModalCert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 px-6 py-3 w-full sm:w-auto rounded-xl bg-[#3b82f6] text-[#FAF8F2] dark:text-[#F2EFE7] border-2 border-[#151515] dark:border-[#2D2D35] font-sans font-bold text-sm transition-colors shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] cursor-pointer hover:bg-blue-600 dark:hover:bg-blue-500"
                  >
                    <span>Verify Credential on Official Site</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                
                <button 
                  onClick={() => setActiveModalCert(null)}
                  className="flex items-center justify-center gap-2 px-6 py-3 w-full sm:w-auto rounded-xl bg-[#FAF8F2] dark:bg-[#232328] text-[#151515] dark:text-[#CCCCCC] border-2 border-[#151515] dark:border-[#2D2D35] font-sans font-bold text-sm transition-colors cursor-pointer sm:ml-auto hover:bg-[#EFEBE0] dark:hover:bg-[#2F2F35]"
                >
                  <span>Close Viewer</span>
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <SectionDivider 
        sectionNumber={getSectionDivider(undefined, "certificates").sectionNumber}
        sectionName={getSectionDivider(undefined, "certificates").sectionName}
        centerText={getSectionDivider(undefined, "certificates").centerText}
        rightText={getSectionDivider(undefined, "certificates").rightText}
      />
    </section>
  );
}
