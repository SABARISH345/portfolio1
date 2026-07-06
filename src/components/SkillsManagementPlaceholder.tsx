import React from "react";
import { motion } from "motion/react";
import { 
  ArrowLeft,
  LayoutGrid
} from "lucide-react";

export default function SkillsManagementPlaceholder() {
  const handleBackToDashboard = (e: React.MouseEvent) => {
    e.preventDefault();
    window.history.pushState(null, "", "/admin/dashboard");
    window.dispatchEvent(new Event("pushstate"));
  };

  return (
    <section className="scroll-mt-24 sm:scroll-mt-28 py-16 sm:py-24 md:py-28 relative overflow-hidden bg-transparent text-[var(--text-main)] w-full flex items-center justify-center" style={{ isolation: "isolate" }}>
      {/* Subtle manga screen texture overlay */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(45deg,transparent_48%,rgba(59,130,246,0.02)_49%,rgba(59,130,246,0.02)_51%,transparent_52%)] [background-size:40px_40px] z-0" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        
        {/* HEADER */}
        <div className="w-full text-center space-y-4 mb-12 sm:mb-16">
          <motion.button
            whileHover={{ x: -4 }}
            onClick={handleBackToDashboard}
            className="flex items-center gap-2 text-sm font-bold text-[#3b82f6] hover:text-blue-600 transition-colors cursor-pointer mx-auto mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </motion.button>

          <motion.h1 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-primary tracking-tight leading-none"
          >
            Skills <span className="text-[#3b82f6]">Management</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-sans text-base sm:text-lg text-secondary max-w-2xl mx-auto leading-relaxed"
          >
            Coming next: Full CRUD interface for managing portfolio skills.
          </motion.p>
        </div>

        {/* PLACEHOLDER CARD */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full max-w-md mx-auto"
        >
          <div className="rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary p-6 sm:p-8 shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] transition-all duration-300 relative overflow-hidden group text-center">
            {/* Soft visual glow */}
            <div className="absolute -inset-24 bg-gradient-to-tr from-blue-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10">
              {/* Icon */}
              <div className="flex items-center justify-center w-16 h-16 rounded-xl bg-[#3b82f6]/10 border-2 border-[#3b82f6]/20 text-[#3b82f6] mb-6 mx-auto">
                <LayoutGrid className="w-8 h-8" />
              </div>

              {/* Title */}
              <h3 className="font-display text-2xl font-bold text-primary mb-3">
                Under Construction
              </h3>

              {/* Description */}
              <p className="font-sans text-sm text-secondary mb-6 leading-relaxed">
                The Skills Management interface is currently being developed. You'll soon be able to add, edit, and delete your portfolio skills from here.
              </p>

              {/* Status Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-yellow-500/10 dark:bg-yellow-500/15 rounded-full border border-yellow-500/20 text-yellow-600 dark:text-yellow-400 text-xs font-semibold tracking-wider uppercase">
                <span>Coming Soon</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
