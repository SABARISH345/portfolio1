import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  Code2, 
  Database, 
  Terminal, 
  Cpu, 
  ArrowLeft, 
  Sparkles,
  RefreshCw,
  AlertCircle
} from "lucide-react";
import { getSkillIconMeta, hexToRgba } from "../utils/skillIcons";
import SectionDivider from "./SectionDivider";
import { getSectionDivider } from "../utils/sectionDividerDefaults";

// Backend API skill type
interface BackendSkill {
  _id: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  order: number;
  isVisible: boolean;
  createdAt: string;
  updatedAt: string;
}

// UI-facing skill type
interface SkillDetail {
  name: string;
  category: "languages" | "frontend" | "backend" | "databases" | "tools";
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  typeDescription: string;
}

// Category normalization function
function normalizeCategory(category: string): "languages" | "frontend" | "backend" | "databases" | "tools" {
  const normalized = category.toLowerCase().trim();
  if (normalized.includes("language")) return "languages";
  if (normalized.includes("frontend")) return "frontend";
  if (normalized.includes("backend")) return "backend";
  if (normalized.includes("database")) return "databases";
  if (normalized.includes("tool") || normalized.includes("git")) return "tools";
  // Default fallback
  return "tools";
}

// Transform backend skill to UI skill
function transformBackendSkill(backendSkill: BackendSkill): SkillDetail {
  const iconMeta = getSkillIconMeta(backendSkill.icon);
  return {
    name: backendSkill.name,
    category: normalizeCategory(backendSkill.category),
    icon: iconMeta.component,
    color: iconMeta.color,
    typeDescription: backendSkill.description,
  };
}

const CATEGORIES = [
  { id: "all", label: "All Skills", icon: Code2 },
  { id: "languages", label: "Languages", icon: Terminal },
  { id: "frontend", label: "Frontend", icon: Cpu },
  { id: "backend", label: "Backend", icon: Code2 },
  { id: "databases", label: "Databases", icon: Database },
  { id: "tools", label: "Tools & Git", icon: Terminal }
] as const;

export default function Skills() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [skills, setSkills] = useState<SkillDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch skills from API
  const fetchSkills = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/skills');
      if (!response.ok) {
        throw new Error('Failed to fetch skills');
      }
      const data = await response.json();
      if (data.success && Array.isArray(data.skills)) {
        const transformedSkills = data.skills
          .filter((skill: BackendSkill) => skill.isVisible)
          .map(transformBackendSkill)
          .sort((a, b) => a.name.localeCompare(b.name));
        setSkills(transformedSkills);
      } else {
        setSkills([]);
      }
    } catch (err) {
      setError('Unable to load skills. Please try again.');
      console.error('Error fetching skills:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const filteredSkills = useMemo(() => {
    return skills.filter((skill) => {
      const matchesCategory = selectedCategory === "all" || skill.category === selectedCategory;
      const matchesSearch = skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        skill.typeDescription.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery, skills]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const handleBackToHome = (e: React.MouseEvent) => {
    e.preventDefault();
    window.history.pushState(null, "", "/");
    window.dispatchEvent(new Event("pushstate"));
    // Wait a brief tick for render then scroll
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 50);
  };

  return (
    <section id="skills" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8 md:pb-12 flex flex-col items-center relative overflow-hidden min-h-[calc(100vh-8rem)]" style={{ isolation: "isolate" }}>
      
      {/* HEADER SECTION */}
      <div className="w-full text-center space-y-4 mb-12 sm:mb-16">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 dark:bg-blue-500/15 rounded-full border border-blue-500/20 text-[#3b82f6] text-xs font-semibold tracking-wider uppercase"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Full Skills Experience</span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-primary tracking-tight leading-none"
        >
          My Technical <span className="text-[#3b82f6]">Expertise</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="font-sans text-base sm:text-lg text-secondary max-w-2xl mx-auto leading-relaxed"
        >
          Explore a comprehensive overview of my tech stack, frameworks, database environments, and software development utilities.
        </motion.p>
      </div>

      {/* CONTROLS: SEARCH & CATEGORIES */}
      <div className="w-full space-y-6 sm:space-y-8 mb-10 sm:mb-12">
        <div className="flex flex-col sm:flex-row gap-4 w-full items-center justify-between">
          
          {/* Back button */}
          <motion.button
            whileHover={{ x: -4 }}
            onClick={handleBackToHome}
            className="flex items-center gap-2 text-sm font-bold text-[#3b82f6] hover:text-blue-600 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Portfolio</span>
          </motion.button>

          {/* Search Bar */}
          <div className="relative w-full sm:max-w-md">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-muted">
              <Search className="w-4.5 h-4.5" />
            </span>
            <input
              type="text"
              placeholder="Search skills (e.g. React, Java, SQL)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:border-[#3b82f6] focus:ring-[#3b82f6]/20 text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all"
            />
          </div>
        </div>

        {/* Category Pill Filters */}
        <div className="flex items-center justify-start gap-2 overflow-x-auto pb-2 scrollbar-none w-full border-b-2 border-[#151515]/10 dark:border-slate-800/60">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-sans font-semibold transition-all cursor-pointer flex-shrink-0 focus:outline-none ${
                  isSelected
                    ? "bg-[#3b82f6] text-[#FAF8F2] dark:text-[#F2EFE7] border-2 border-[#151515] dark:border-[#2D2D35] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35]"
                    : "bg-[#FAF8F2] dark:bg-[#161618] text-[#151515] dark:text-[#CCCCCC] border-2 border-[#151515] dark:border-[#2D2D35] hover:bg-[#EFEBE0] dark:hover:bg-[#232328]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* GRID DISPLAY */}
      <AnimatePresence mode="popLayout">
        {isLoading ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full text-center py-20 border-2 border-dashed border-[#151515] dark:border-[#2D2D35] bg-[#F7F2E8] dark:bg-[#161618] rounded-xl flex flex-col items-center justify-center space-y-4 relative z-10 shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]"
          >
            <div className="w-12 h-12 bg-[#FAF8F2] dark:bg-[#232328] border-2 border-[#151515] dark:border-[#2D2D35] rounded-full flex items-center justify-center text-[#3b82f6] animate-spin">
              <RefreshCw className="w-6 h-6" />
            </div>
            <p className="font-sans font-extrabold text-primary text-lg">Loading skills...</p>
          </motion.div>
        ) : error ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full text-center py-20 border-2 border-dashed border-[#151515] dark:border-[#2D2D35] bg-[#F7F2E8] dark:bg-[#161618] rounded-xl flex flex-col items-center justify-center space-y-4 relative z-10 shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]"
          >
            <div className="w-12 h-12 bg-[#FAF8F2] dark:bg-[#232328] border-2 border-[#151515] dark:border-[#2D2D35] rounded-full flex items-center justify-center text-red-600">
              <AlertCircle className="w-6 h-6" />
            </div>
            <p className="font-sans font-extrabold text-primary text-lg">Error loading skills</p>
            <p className="font-sans text-sm text-secondary max-w-md leading-relaxed px-4">
              {error}
            </p>
            <button
              onClick={fetchSkills}
              className="px-4 py-2 bg-[#3b82f6] text-[#FAF8F2] dark:text-[#F2EFE7] border-2 border-[#151515] dark:border-[#2D2D35] font-sans font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] hover:bg-blue-600 dark:hover:bg-blue-500"
            >
              Retry
            </button>
          </motion.div>
        ) : skills.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full text-center py-20 border-2 border-dashed border-[#151515] dark:border-[#2D2D35] bg-[#F7F2E8] dark:bg-[#161618] rounded-xl flex flex-col items-center justify-center space-y-4 relative z-10 shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]"
          >
            <div className="w-12 h-12 bg-[#FAF8F2] dark:bg-[#232328] border-2 border-[#151515] dark:border-[#2D2D35] rounded-full flex items-center justify-center text-muted">
              <Code2 className="w-6 h-6" />
            </div>
            <p className="font-sans font-extrabold text-primary text-lg">No skills available</p>
            <p className="font-sans text-sm text-secondary max-w-md leading-relaxed px-4">
              Skills will appear here once they are added to the portfolio.
            </p>
          </motion.div>
        ) : filteredSkills.length > 0 ? (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6 w-full"
            style={{ opacity: 1 }}
          >
            {filteredSkills.map((skill) => {
              const Icon = skill.icon;
              return (
                <motion.div
                  key={skill.name}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 25
                  }}
                  className="rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary p-5 flex flex-col items-start justify-center shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] hover:shadow-[6px_6px_0px_0px_#3b82f6] dark:hover:shadow-[6px_6px_0px_0px_#3b82f6] hover:border-[#3b82f6] dark:hover:border-[#3b82f6] hover:-translate-y-1 transition-all duration-300 relative group overflow-hidden"
                >
                  {/* Subtle color flare on hover */}
                  <div 
                    className="absolute -top-16 -right-16 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-10 dark:group-hover:opacity-15 transition-opacity duration-300 pointer-events-none"
                    style={{ backgroundColor: skill.color }}
                  />

                  {/* Icon */}
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center border-2 border-[#151515] dark:border-[#2D2D35] mb-3.5 relative z-10"
                    style={{ backgroundColor: hexToRgba(skill.color, 0.12) }}
                  >
                    <Icon className="w-6 h-6 transition-transform duration-300 group-hover:scale-110" style={{ color: skill.color }} />
                  </div>

                  {/* Skill Name */}
                  <h3 className="font-display text-base sm:text-lg font-bold text-primary mb-0.5 group-hover:text-[#3b82f6] dark:group-hover:text-[#3b82f6] transition-colors relative z-10">
                    {skill.name}
                  </h3>

                  {/* Short category/type description */}
                  <span className="font-sans text-xs text-muted font-semibold tracking-wide relative z-10">
                    {skill.typeDescription}
                  </span>
                </motion.div>
              );
            })}
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full text-center py-12 border-2 border-solid border-[#151515] dark:border-[#2D2D35] bg-surface-primary rounded-xl flex flex-col items-center justify-center space-y-4 relative z-10 shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]"
          >
            <div className="w-12 h-12 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-full flex items-center justify-center text-muted">
              <Search className="w-6 h-6" />
            </div>
            <p className="font-sans font-extrabold text-primary text-lg">No skills match your search</p>
            <p className="font-sans text-sm text-secondary max-w-md leading-relaxed px-4">
              Try searching with another keyword or selecting a different category filter above.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
              }}
              className="px-4 py-2 bg-[#3b82f6] text-[#FAF8F2] dark:text-[#F2EFE7] border-2 border-[#151515] dark:border-[#2D2D35] font-sans font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] hover:bg-blue-600 dark:hover:bg-blue-500"
            >
              Clear filters
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      
      <SectionDivider 
        sectionNumber={getSectionDivider(undefined, "skills").sectionNumber}
        sectionName={getSectionDivider(undefined, "skills").sectionName}
        centerText={getSectionDivider(undefined, "skills").centerText}
        rightText={getSectionDivider(undefined, "skills").rightText}
      />
    </section>
  );
}
