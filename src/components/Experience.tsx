import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Briefcase, 
  Building, 
  Clock, 
  Laptop, 
  FileText, 
  Calendar, 
  MapPin, 
  ArrowLeft, 
  Sparkles,
  MoreHorizontal,
  RefreshCw,
  AlertCircle,
  ExternalLink
} from "lucide-react";
import SectionDivider from "./SectionDivider";
import { getSectionDivider } from "../utils/sectionDividerDefaults";

// Backend API experience type
interface ExperienceItem {
  _id: string;
  company: string;
  role: string;
  employmentType: "Internship" | "Full-time" | "Part-time" | "Freelance" | "Contract" | "Other";
  location?: string;
  startDate: string;
  endDate?: string;
  currentlyWorking: boolean;
  description: string;
  technologies: string[];
  companyUrl?: string;
  order: number;
  isVisible: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Helper function to get readable label for employment type
const getEmploymentTypeLabel = (type: string): string => {
  const labels: Record<string, string> = {
    'Internship': 'Internship',
    'Full-time': 'Full-time',
    'Part-time': 'Part-time',
    'Freelance': 'Freelance',
    'Contract': 'Contract',
    'Other': 'Other'
  };
  return labels[type] || type;
};

const ICONS = {
  Internship: Briefcase,
  "Full-time": Building,
  "Part-time": Clock,
  Freelance: Laptop,
  Contract: FileText,
  Other: MoreHorizontal,
};

function ExperienceCard({ item }: { item: ExperienceItem }) {
  const IconComponent = ICONS[item.employmentType];
  
  // Format date display
  const formatDateRange = () => {
    if (item.currentlyWorking) {
      return `${item.startDate} — Present`;
    }
    if (item.endDate) {
      return `${item.startDate} — ${item.endDate}`;
    }
    return item.startDate;
  };

  return (
    <motion.div
      className="rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] hover:shadow-[6px_6px_0px_0px_#3b82f6] dark:hover:shadow-[6px_6px_0px_0px_#3b82f6] hover:border-[#3b82f6] dark:hover:border-[#3b82f6] hover:-translate-y-1 transition-all duration-300 relative group"
    >
      {/* Subtle background color glow on hover */}
      <div 
        className="absolute -top-16 -right-16 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-10 dark:group-hover:opacity-15 transition-opacity duration-300 pointer-events-none bg-[#3b82f6]"
      />

      {/* Card Header */}
      <div className="px-5 py-4">
        {/* Top row: employment type and order */}
        <div className="flex items-center justify-between mb-3">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#3b82f6] text-[#FAF8F2] dark:text-[#F2EFE7] border border-[#151515] dark:border-[#2D2D35]">
            {getEmploymentTypeLabel(item.employmentType)}
          </span>
          <span className="text-[10px] font-bold text-muted">
            Order: {item.order}
          </span>
        </div>

        {/* Role */}
        <h3 className="font-display text-lg font-bold text-primary mb-1">
          {item.role}
        </h3>

        {/* Company */}
        <p className="font-sans text-sm font-semibold text-secondary mb-2">
          {item.companyUrl ? (
            <a 
              href={item.companyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#3b82f6] transition-colors flex items-center gap-1"
            >
              <span className="font-bold text-primary">{item.company}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          ) : (
            <span className="font-bold text-primary">{item.company}</span>
          )}
        </p>

        {/* Date range */}
        <div className="flex items-center gap-1.5 text-[11px] font-sans text-muted font-semibold mb-2">
          <Calendar className="w-3.5 h-3.5 text-[#3b82f6]" />
          <span>{formatDateRange()}</span>
          {item.currentlyWorking && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-emerald-500 text-white border border-[#151515] dark:border-[#2D2D35]">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              PRESENT
            </span>
          )}
        </div>

        {/* Location if available */}
        {item.location && (
          <div className="flex items-center gap-1 text-[11px] font-sans text-muted font-semibold">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span>{item.location}</span>
          </div>
        )}
      </div>

      {/* Full-width divider */}
      <div className="border-t border-[#151515]/10 dark:border-[#2D2D35]/10" />

      {/* Card Body */}
      <div className="p-5 pt-4">
        {/* Description */}
        <p className="font-sans text-xs text-secondary leading-relaxed mb-4">
          {item.description}
        </p>

        {/* Technology tags */}
        {item.technologies && item.technologies.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {item.technologies.map((tech, idx) => (
              <span 
                key={idx}
                className="px-2 py-0.5 rounded-md text-[10px] font-sans font-semibold bg-surface-primary text-primary border border-[#151515]/30 dark:border-slate-700/60 hover:border-[#3b82f6]/50 dark:hover:border-[#3b82f6]/50 hover:text-[#3b82f6] dark:hover:text-[#3b82f6] transition-colors"
              >
                {tech}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function Experience() {
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch experiences from API
  const fetchExperiences = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/experiences');
      if (!response.ok) {
        throw new Error('Failed to fetch experiences');
      }
      const data = await response.json();
      if (data.success && Array.isArray(data.experiences)) {
        // Sort by order ascending, then by createdAt ascending
        const sortedExperiences = [...data.experiences].sort((a: ExperienceItem, b: ExperienceItem) => {
          if (a.order !== b.order) {
            return a.order - b.order;
          }
          if (a.createdAt && b.createdAt) {
            return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          }
          return 0;
        });
        setExperiences(sortedExperiences);
      } else {
        setExperiences([]);
      }
    } catch (err) {
      setError('Unable to load experience. Please try again.');
      console.error('Error fetching experiences:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExperiences();
  }, []);

  const handleBackToHome = (e: React.MouseEvent) => {
    e.preventDefault();
    window.history.pushState(null, "", "/");
    window.dispatchEvent(new Event("pushstate"));
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 50);
  };

  return (
    <section id="experience" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8 md:pb-12 flex flex-col items-center relative overflow-hidden min-h-[calc(100vh-8rem)]" style={{ isolation: "isolate" }}>
      
      {/* HEADER SECTION */}
      <div className="w-full text-center space-y-4 mb-16 relative z-10">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 dark:bg-blue-500/15 rounded-full border border-blue-500/20 text-[#3b82f6] text-xs font-semibold tracking-wider uppercase"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>My Journey</span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-primary tracking-tight leading-none"
        >
          Professional <span className="text-[#3b82f6]">Experience</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="font-sans text-base sm:text-lg text-secondary max-w-2xl mx-auto leading-relaxed"
        >
          Practical work experience, internships, and professional milestones in technology.
        </motion.p>
      </div>

      {/* BACK TO PORTFOLIO BUTTON */}
      <div className="w-full mb-12 flex justify-start relative z-10">
        <motion.button
          whileHover={{ x: -4 }}
          onClick={handleBackToHome}
          className="flex items-center gap-2 text-sm font-bold text-[#3b82f6] hover:text-blue-600 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Portfolio</span>
        </motion.button>
      </div>

      {/* VERTICAL TIMELINE CONTAINER */}
      {!isLoading && !error && experiences.length > 0 && (
        <div className="relative w-full max-w-5xl mx-auto px-2 sm:px-6 mb-12">
        
          {/* ONE Continuous Vertical Line */}
          <div className="absolute top-0 bottom-0 left-[24px] md:left-1/2 w-1.5 bg-[#151515]/20 dark:bg-[#2D2D35]/60 -translate-x-1/2">
            <motion.div 
              initial={{ height: 0 }}
              whileInView={{ height: "100%" }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1.2, ease: "easeInOut" }}
              className="w-full bg-[#3b82f6] shadow-[0_0_8px_rgba(59,130,246,0.6)] origin-top"
            />
          </div>

          {/* TIMELINE ITEMS */}
          <div className="space-y-12 md:space-y-16 w-full relative">
            {experiences.map((item, index) => {
              const IconComponent = ICONS[item.employmentType];
              const isEven = index % 2 === 0;

              return (
                <div 
                  key={item._id} 
                  className="relative flex flex-row md:grid md:grid-cols-9 w-full gap-4 md:gap-0"
                >
                  {/* Left Side (Desktop Only: shows odd indices on Left) */}
                  <div className="hidden md:flex md:col-span-4 justify-end">
                    {!isEven && (
                      <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.6, delay: 0.1, type: "spring", stiffness: 100 }}
                        className="w-full max-w-md pr-8"
                      >
                        <ExperienceCard item={item} />
                      </motion.div>
                    )}
                  </div>

                  {/* Center Node (Always Visible) */}
                  <div className="flex-shrink-0 w-12 md:w-auto md:col-span-1 flex justify-center items-center relative">
                    <div className="relative flex items-center justify-center z-10">
                      {/* Node ring / outer glow */}
                      <div className="absolute inset-0 bg-blue-500/10 dark:bg-blue-500/15 rounded-full scale-150 animate-pulse duration-2000 pointer-events-none" />
                      
                      <motion.div
                        initial={{ scale: 0.6, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.5, type: "spring", stiffness: 220, damping: 15 }}
                        whileHover={{ scale: 1.15 }}
                        className="w-10 h-10 rounded-full bg-[#FAF8F2] dark:bg-[#232328] border-2 border-[#151515] dark:border-[#2D2D35] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] flex items-center justify-center text-[#3b82f6] hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                      >
                        <IconComponent className="w-5 h-5" />
                      </motion.div>
                    </div>
                  </div>

                  {/* Right Side (Visible for even indices on Desktop, and ALL on Mobile) */}
                  <div className="flex-grow md:col-span-4 flex justify-start pl-2 md:pl-8">
                    {/* Desktop wrapper */}
                    <div className="w-full max-w-md md:block hidden">
                      {isEven && (
                        <motion.div
                          initial={{ opacity: 0, x: 30 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, margin: "-100px" }}
                          transition={{ duration: 0.6, delay: 0.1, type: "spring", stiffness: 100 }}
                        >
                          <ExperienceCard item={item} />
                        </motion.div>
                      )}
                    </div>

                    {/* Mobile wrapper (always visible) */}
                    <div className="w-full block md:hidden">
                      <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.6, delay: 0.1, type: "spring", stiffness: 100 }}
                      >
                        <ExperienceCard item={item} />
                      </motion.div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LOADING STATE */}
      {isLoading && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="w-full max-w-5xl mx-auto px-2 sm:px-6 py-20 border-2 border-solid border-[#151515] dark:border-[#2D2D35] bg-surface-primary rounded-xl flex flex-col items-center justify-center space-y-4 relative z-10 shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]"
        >
          <div className="w-12 h-12 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-full flex items-center justify-center text-[#3b82f6] animate-spin">
            <RefreshCw className="w-6 h-6" />
          </div>
          <p className="font-sans font-extrabold text-primary text-lg">Loading experience...</p>
        </motion.div>
      )}

      {/* ERROR STATE */}
      {error && !isLoading && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="w-full max-w-5xl mx-auto px-2 sm:px-6 py-20 border-2 border-solid border-red-700 dark:border-red-800 bg-red-50 dark:bg-red-900/20 rounded-xl flex flex-col items-center justify-center space-y-4 relative z-10 shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]"
        >
          <div className="w-12 h-12 bg-surface-primary border-2 border-red-700 dark:border-red-800 rounded-full flex items-center justify-center text-red-600 dark:text-red-400">
            <AlertCircle className="w-6 h-6" />
          </div>
          <p className="font-sans font-extrabold text-red-800 dark:text-red-200 text-lg">Error loading experience</p>
          <p className="font-sans text-sm text-red-700 dark:text-red-300 max-w-md leading-relaxed px-4">
            {error}
          </p>
          <button
            onClick={fetchExperiences}
            className="px-4 py-2 bg-[#3b82f6] text-[#FAF8F2] dark:text-[#F2EFE7] border-2 border-[#151515] dark:border-[#2D2D35] font-sans font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] hover:bg-blue-600 dark:hover:bg-blue-500"
          >
            Retry
          </button>
        </motion.div>
      )}

      {/* EMPTY STATE */}
      {!isLoading && !error && experiences.length === 0 && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="w-full max-w-5xl mx-auto px-2 sm:px-6 py-20 border-2 border-solid border-[#151515] dark:border-[#2D2D35] bg-surface-primary rounded-xl flex flex-col items-center justify-center space-y-4 relative z-10 shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]"
        >
          <div className="w-12 h-12 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-full flex items-center justify-center text-muted">
            <Briefcase className="w-6 h-6" />
          </div>
          <p className="font-sans font-extrabold text-primary text-lg">No experience available yet.</p>
        </motion.div>
      )}
      
      <SectionDivider 
        sectionNumber={getSectionDivider(undefined, "experience").sectionNumber}
        sectionName={getSectionDivider(undefined, "experience").sectionName}
        centerText={getSectionDivider(undefined, "experience").centerText}
        rightText={getSectionDivider(undefined, "experience").rightText}
      />
    </section>
  );
}
