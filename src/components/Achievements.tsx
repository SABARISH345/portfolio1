import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowLeft, 
  ExternalLink, 
  RefreshCw, 
  AlertCircle,
  Trophy,
  Award,
  Star,
  Search
} from "lucide-react";
import SectionDivider from "./SectionDivider";
import { getSectionDivider } from "../utils/sectionDividerDefaults";

interface AchievementItem {
  _id: string;
  title: string;
  description: string;
  category: "Coding" | "Competition" | "Academic" | "Development" | "Recognition" | "Certification" | "Other";
  metric: string;
  date: string;
  link: string;
  order: number;
  isVisible: boolean;
}

const FILTERS = [
  { id: "all", label: "All Achievements" },
  { id: "Coding", label: "Coding" },
  { id: "Competition", label: "Competition" },
  { id: "Academic", label: "Academic" },
  { id: "Development", label: "Development" },
  { id: "Recognition", label: "Recognition" },
  { id: "Certification", label: "Certification" },
  { id: "Other", label: "Other" }
] as const;

export default function Achievements() {
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await fetch('/api/achievements');
        const data = await response.json();
        
        if (data.success && Array.isArray(data.achievements)) {
          setAchievements(data.achievements);
        } else {
          setError('Invalid response format from server.');
          setAchievements([]);
        }
      } catch (err) {
        setError('Unable to load achievements. Please try again.');
        setAchievements([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAchievements();
  }, []);

  const filteredAchievements = achievements.filter((achievement) => {
    const matchesFilter = selectedFilter === "all" || achievement.category === selectedFilter;
    const matchesSearch = achievement.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      achievement.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  }).sort((a, b) => a.order - b.order);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Coding":
        return <Trophy className="w-5 h-5" />;
      case "Competition":
        return <Star className="w-5 h-5" />;
      case "Academic":
        return <Award className="w-5 h-5" />;
      default:
        return <Trophy className="w-5 h-5" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Coding":
        return "text-blue-600 dark:text-blue-400";
      case "Competition":
        return "text-yellow-600 dark:text-yellow-400";
      case "Academic":
        return "text-purple-600 dark:text-purple-400";
      case "Development":
        return "text-green-600 dark:text-green-400";
      case "Recognition":
        return "text-pink-600 dark:text-pink-400";
      case "Certification":
        return "text-orange-600 dark:text-orange-400";
      default:
        return "text-gray-600 dark:text-gray-400";
    }
  };

  return (
    <section id="achievements" className="pt-24 pb-8 md:pb-12 px-4 sm:px-6 lg:px-8 flex flex-col min-h-[calc(100vh-8rem)]">
      <div className="max-w-6xl mx-auto flex flex-col w-full">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="w-12 h-12 rounded-xl bg-[#3b82f6] flex items-center justify-center border-2 border-[#151515] dark:border-[#2D2D35] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35]"
            >
              <Trophy className="w-6 h-6 text-white" />
            </motion.div>
            <div>
              <h1 className="font-mono text-xs font-bold text-muted uppercase tracking-widest mb-1">
                ACHIEVEMENTS
              </h1>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-primary">
                Milestones & Progress
              </h2>
            </div>
          </div>
          <p className="font-sans text-sm sm:text-base text-secondary max-w-2xl">
            A collection of milestones from coding, learning, competitions, and development.
          </p>
        </motion.div>

        {/* Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-surface-primary hover:bg-[#151515]/5 dark:hover:bg-white/5 text-primary font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm w-fit"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type="text"
                placeholder="Search achievements..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-64 pl-10 pr-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary placeholder-muted transition-all"
              />
            </div>
          </div>
        </motion.div>

        {/* Filter Pills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-8 overflow-x-auto pb-2"
        >
          <div className="flex gap-2 flex-wrap">
            {FILTERS.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setSelectedFilter(filter.id)}
                className={`px-4 py-2 rounded-full font-sans font-bold text-sm border-2 transition-all duration-300 cursor-pointer whitespace-nowrap ${
                  selectedFilter === filter.id
                    ? "bg-[#3b82f6] text-white border-[#151515] dark:border-[#2D2D35] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35]"
                    : "bg-surface-primary text-muted border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Loading State */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <RefreshCw className="w-12 h-12 text-[#3b82f6] animate-spin mb-4" />
            <p className="font-sans text-sm text-muted">Loading achievements...</p>
          </motion.div>
        )}

        {/* Error State */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-6 rounded-xl border-2 border-red-700 dark:border-red-800 bg-red-50 dark:bg-red-950/30"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-700 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-sans text-sm font-semibold text-red-800 dark:text-red-200">
                  {error}
                </p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-2 font-sans text-xs font-bold text-red-700 dark:text-red-300 underline cursor-pointer"
                >
                  Retry
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Achievements Grid */}
        {!isLoading && !error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            {filteredAchievements.length === 0 ? (
              <div className="p-12 rounded-xl border-2 border-dashed border-[#151515]/20 dark:border-[#2D2D35]/20 bg-surface-primary text-center">
                <Trophy className="w-12 h-12 text-muted mx-auto mb-4" />
                <p className="font-sans text-sm text-muted">
                  {searchQuery || selectedFilter !== "all"
                    ? "No achievements match your search or filter."
                    : "No achievements added yet."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                  {filteredAchievements.map((achievement, index) => (
                    <motion.div
                      key={achievement._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="p-6 rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] hover:-translate-y-1 hover:shadow-[3px_3px_0px_0px_#151515] dark:hover:shadow-[3px_3px_0px_0px_#2D2D35] transition-all duration-300"
                    >
                      {/* Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className={`p-2 rounded-lg bg-surface-primary border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 ${getCategoryColor(achievement.category)}`}>
                          {getCategoryIcon(achievement.category)}
                        </div>
                        <span className="font-mono text-[10px] font-bold text-muted uppercase tracking-wider">
                          {achievement.category}
                        </span>
                      </div>

                      {/* Metric */}
                      {achievement.metric && (
                        <div className="mb-3">
                          <p className="font-mono text-2xl sm:text-3xl font-bold text-[#3b82f6]">
                            {achievement.metric}
                          </p>
                        </div>
                      )}

                      {/* Title */}
                      <h3 className="font-sans font-bold text-lg text-primary mb-2">
                        {achievement.title}
                      </h3>

                      {/* Description */}
                      <p className="font-sans text-sm text-secondary mb-4 line-clamp-3">
                        {achievement.description}
                      </p>

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-4 border-t-2 border-[#151515]/10 dark:border-[#2D2D35]/10">
                        {achievement.date && (
                          <span className="font-mono text-xs text-muted">
                            {achievement.date}
                          </span>
                        )}
                        {achievement.link && (
                          <a
                            href={achievement.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-sans font-bold text-[#3b82f6] hover:underline"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>View</span>
                          </a>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        )}
      </div>
      
      <SectionDivider 
        sectionNumber={getSectionDivider(undefined, "achievements").sectionNumber}
        sectionName={getSectionDivider(undefined, "achievements").sectionName}
        centerText={getSectionDivider(undefined, "achievements").centerText}
        rightText={getSectionDivider(undefined, "achievements").rightText}
      />
    </section>
  );
}
