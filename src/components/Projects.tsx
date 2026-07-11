import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ExternalLink, 
  Github, 
  Sparkles, 
  ArrowLeft, 
  Code,
  Layout,
  Terminal,
  Layers,
  Search,
  RefreshCw,
  AlertCircle
} from "lucide-react";
import SectionDivider from "./SectionDivider";
import { getSectionDivider } from "../utils/sectionDividerDefaults";

interface ProjectItem {
  _id: string;
  title: string;
  image: string;
  description: string;
  technologies: string[];
  liveUrl?: string;
  githubUrl?: string;
  featured: boolean;
  category: "Full Stack" | "Frontend" | "Backend" | "Mobile" | "AI / ML" | "Other";
  order: number;
  isVisible: boolean;
}

const FILTERS = [
  { id: "all", label: "All Projects", icon: Layers },
  { id: "Full Stack", label: "Full Stack", icon: Terminal },
  { id: "Frontend", label: "Frontend", icon: Layout },
  { id: "Backend", label: "Backend", icon: Code },
  { id: "Mobile", label: "Mobile", icon: Code },
  { id: "AI / ML", label: "AI / ML", icon: Code },
  { id: "Other", label: "Other", icon: Code }
] as const;

export default function Projects() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

  // Fetch projects from public API
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await fetch('/api/projects');
        
        if (!response.ok) {
          throw new Error('Failed to fetch projects');
        }

        const data = await response.json();
        if (data.success && Array.isArray(data.projects)) {
          setProjects(data.projects);
        } else {
          throw new Error('Invalid response format');
        }
      } catch (err) {
        setError('Unable to load projects. Please try again.');
        setProjects([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesCategory = selectedCategory === "all" || project.category === selectedCategory;
      const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.technologies.some(tech => tech.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    }).sort((a, b) => {
      if (a.order !== b.order) {
        return a.order - b.order;
      }
      return a.title.localeCompare(b.title);
    });
  }, [selectedCategory, searchQuery, projects]);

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
    <section id="projects" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8 md:pb-12 flex flex-col items-center relative overflow-hidden min-h-[calc(100vh-8rem)]" style={{ isolation: "isolate" }}>
      
      {/* HEADER SECTION */}
      <div className="w-full text-center space-y-4 mb-12 sm:mb-16 relative z-10">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 dark:bg-blue-500/15 rounded-full border border-blue-500/20 text-[#3b82f6] text-xs font-semibold tracking-wider uppercase"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>My Work</span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-primary tracking-tight leading-none"
        >
          Featured <span className="text-[#3b82f6]">Projects</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="font-sans text-base sm:text-lg text-secondary max-w-2xl mx-auto leading-relaxed"
        >
          A collection of projects where I turn ideas into practical digital experiences.
        </motion.p>
      </div>

      {/* CONTROLS: BACK BUTTON, SEARCH & FILTERS */}
      <div className="w-full space-y-6 sm:space-y-8 mb-10 sm:mb-12 relative z-10">
        <div className="flex flex-col sm:flex-row gap-4 w-full items-center justify-between">
          
          {/* Back button */}
          <motion.button
            whileHover={{ x: -4 }}
            onClick={handleBackToHome}
            className="flex items-center gap-2 text-sm font-semibold text-[#3b82f6] hover:text-blue-600 transition-colors cursor-pointer self-start sm:self-auto"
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
              placeholder="Search projects by name or technology..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-[#FAF8F2] dark:bg-[#161618] border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary shadow-sm transition-all"
            />
          </div>
        </div>

        {/* Filter Pill Tabs */}
        <div className="flex items-center justify-start gap-2 overflow-x-auto pb-2 scrollbar-none w-full border-b border-[#151515]/10 dark:border-slate-800/60">
          {FILTERS.map((filter) => {
            const Icon = filter.icon;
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
                <Icon className="w-4 h-4" />
                <span>{filter.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* COMPACT SHOWCASE GRID */}
      <AnimatePresence mode="popLayout">
        {isLoading ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full text-center py-20 border-2 border-[#151515]/10 dark:border-slate-800/60 bg-surface-primary rounded-xl flex flex-col items-center justify-center space-y-4 relative z-10"
          >
            <RefreshCw className="w-8 h-8 text-[#3b82f6] animate-spin" />
            <p className="font-sans font-semibold text-primary">Loading projects...</p>
          </motion.div>
        ) : error ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full text-center py-20 border-2 border-[#151515]/10 dark:border-slate-800/60 bg-surface-primary rounded-xl flex flex-col items-center justify-center space-y-4 relative z-10"
          >
            <AlertCircle className="w-8 h-8 text-red-500" />
            <p className="font-sans font-semibold text-primary">Unable to load projects. Please try again.</p>
            <button
              onClick={() => {
                setError(null);
                setIsLoading(true);
                fetch('/api/projects')
                  .then(res => {
                    if (!res.ok) throw new Error('Failed to fetch');
                    return res.json();
                  })
                  .then(data => {
                    if (data.success && Array.isArray(data.projects)) {
                      setProjects(data.projects);
                    } else {
                      throw new Error('Invalid response');
                    }
                  })
                  .catch(() => setError('Unable to load projects. Please try again.'))
                  .finally(() => setIsLoading(false));
              }}
              className="px-4 py-2 bg-[#3b82f6] text-white font-sans font-bold text-sm rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_0px_#151515] hover:bg-blue-600 transition-colors cursor-pointer"
            >
              Retry
            </button>
          </motion.div>
        ) : projects.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full text-center py-20 border-2 border-[#151515]/10 dark:border-slate-800/60 bg-surface-primary rounded-xl flex flex-col items-center justify-center space-y-4 relative z-10 shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]"
          >
            <div className="w-12 h-12 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-full flex items-center justify-center text-muted">
              <Layers className="w-6 h-6" />
            </div>
            <p className="font-sans font-extrabold text-primary text-lg">No projects available yet.</p>
          </motion.div>
        ) : filteredProjects.length > 0 ? (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full relative z-10"
          >
            {filteredProjects.map((project) => {
              const hasLive = !!project.liveUrl;
              const hasGithub = !!project.githubUrl;
              const hasImageError = imageErrors.has(project._id);

              return (
                <motion.div
                  key={project._id}
                  variants={cardVariants}
                  initial="hidden"
                  animate="show"
                  className="rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary p-4 flex flex-col justify-between shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] hover:shadow-[6px_6px_0px_0px_#3b82f6] dark:hover:shadow-[6px_6px_0px_0px_#3b82f6] hover:border-[#3b82f6] dark:hover:border-[#3b82f6] hover:-translate-y-1 transition-all duration-300 relative group overflow-hidden"
                >
                  
                  {/* Subtle hover gradient flare */}
                  <div 
                    className="absolute -top-16 -right-16 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-10 dark:group-hover:opacity-15 transition-opacity duration-300 pointer-events-none bg-[#3b82f6]"
                  />

                  {/* Top Portion: Screenshot, Title, Description, Tags */}
                  <div>
                    {/* screenshot preview area with clean borders */}
                    <div className="relative aspect-video rounded-lg overflow-hidden bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] mb-4 p-0.5">
                      {hasImageError ? (
                        <div className="w-full h-full flex items-center justify-center text-muted text-sm">
                          Project preview unavailable
                        </div>
                      ) : hasLive ? (
                        <a 
                          href={project.liveUrl} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="block w-full h-full relative"
                          aria-label={`Open Live Demo for ${project.title}`}
                        >
                          <img 
                            src={project.image} 
                            alt={`${project.title} screenshot`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain rounded-md transition-transform duration-500 ease-out"
                            onError={() => setImageErrors(prev => new Set(prev).add(project._id))}
                          />
                        </a>
                      ) : (
                        <img 
                          src={project.image} 
                          alt={`${project.title} screenshot`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain rounded-md transition-transform duration-500 ease-out"
                          onError={() => setImageErrors(prev => new Set(prev).add(project._id))}
                        />
                      )}

                      {/* Featured Badge */}
                      {project.featured && (
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#3b82f6] text-[#FAF8F2] dark:text-[#F2EFE7] border border-[#151515] dark:border-[#2D2D35] shadow-sm z-10">
                          FEATURED
                        </span>
                      )}
                    </div>

                    {/* Title with hyperlink */}
                    <div className="mb-2">
                      {hasLive ? (
                        <a 
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-display text-base sm:text-lg font-extrabold text-primary hover:text-[#3b82f6] dark:hover:text-[#3b82f6] transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
                        >
                          <span>{project.title}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-[#3b82f6] dark:text-[#3b82f6] transition-colors" />
                        </a>
                      ) : (
                        <h3 className="font-display text-base sm:text-lg font-extrabold text-primary">
                          {project.title}
                        </h3>
                      )}
                    </div>

                    {/* Project Description */}
                    <p className="font-sans text-xs sm:text-sm text-secondary leading-relaxed mb-4">
                      {project.description}
                    </p>

                    {/* Technology Stack Pills */}
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {project.technologies.map(tech => (
                        <span 
                          key={tech}
                          className="px-2 py-0.5 rounded-md text-[11px] font-sans font-semibold bg-surface-primary text-primary border border-[#151515]/30 dark:border-slate-700/60 hover:border-[#3b82f6]/50 dark:hover:border-[#3b82f6]/50 hover:text-[#3b82f6] dark:hover:text-[#3b82f6] transition-colors"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Bottom Portion: Live / Github Links */}
                  <div className="flex items-center gap-4 pt-3 border-t border-[#151515]/10 dark:border-slate-800/40 text-xs font-bold">
                    {hasLive && (
                      <a 
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[#3b82f6] dark:text-[#3b82f6] hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      >
                        <span>Live Demo</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {hasGithub && (
                      <a 
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-secondary hover:text-[#3b82f6] dark:hover:text-[#3b82f6] transition-colors"
                      >
                        <Github className="w-3.5 h-3.5" />
                        <span>GitHub</span>
                      </a>
                    )}
                  </div>

                </motion.div>
              );
            })}
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full text-center py-20 border-2 border-dashed border-[#151515] dark:border-[#2D2D35] bg-[#F7F2E8] dark:bg-[#161618] rounded-xl flex flex-col items-center justify-center space-y-4 relative z-10 shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]"
          >
            <div className="w-12 h-12 bg-[#FAF8F2] dark:bg-[#232328] border-2 border-[#151515] dark:border-[#2D2D35] rounded-full flex items-center justify-center text-[#151515] dark:text-[#7E7F87]">
              <Search className="w-6 h-6" />
            </div>
            <p className="font-sans font-extrabold text-[#151515] dark:text-[#F2EFE7] text-lg">No projects found</p>
            <p className="font-sans text-sm text-[#302F2D] dark:text-[#C5C6C9] max-w-md leading-relaxed px-4">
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
        sectionNumber={getSectionDivider(undefined, "projects").sectionNumber}
        sectionName={getSectionDivider(undefined, "projects").sectionName}
        centerText={getSectionDivider(undefined, "projects").centerText}
        rightText={getSectionDivider(undefined, "projects").rightText}
      />
    </section>
  );
}
