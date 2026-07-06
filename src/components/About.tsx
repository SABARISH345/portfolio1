import React from "react";
import { motion } from "motion/react";
import { FileText, GraduationCap, MapPin, Sparkles, Code2 } from "lucide-react";
import { PORTFOLIO_CONFIG } from "../data/portfolioData";

export default function About() {
  const { cvButtonText, cvUrl } = PORTFOLIO_CONFIG;

  return (
    <section
      id="about"
      className="scroll-mt-24 sm:scroll-mt-28 py-16 sm:py-24 md:py-28 relative overflow-hidden bg-transparent text-[var(--text-main)] w-full flex items-center justify-center"
      style={{ isolation: "isolate" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        
        {/* LEFT COLUMN: MAIN CONTENT */}
        <div className="lg:col-span-7 flex flex-col items-start text-left space-y-6 sm:space-y-8">
          <div className="space-y-3 sm:space-y-4">
            <motion.span
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="font-mono text-xs sm:text-sm font-semibold tracking-widest text-[#3b82f6] uppercase block"
            >
              About Me
            </motion.span>

            <motion.h2
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-primary tracking-tight leading-tight"
            >
              Building, Learning & <span className="text-[#3b82f6]">Creating</span>
            </motion.h2>
          </div>

          {/* Paragraph Description */}
          <div className="space-y-4 text-base sm:text-lg text-secondary font-sans leading-relaxed max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
            >
              I’m Sabarish M, a Computer Science and Engineering student and aspiring <span className="text-[#3b82f6] font-extrabold">Full Stack Developer</span> who enjoys turning ideas into <span className="text-[#3b82f6] font-extrabold">practical digital experiences</span>.
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.3 }}
            >
              I work with technologies across frontend, backend, and databases, and I’m continuously strengthening my <span className="text-[#3b82f6] font-extrabold">problem-solving</span> skills through development projects and DSA practice.
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.4 }}
            >
              I enjoy building applications that are not only functional, but also clean, responsive, and easy to use. My current focus is on becoming a strong full-stack developer and preparing for software development opportunities.
            </motion.p>
          </div>

          {/* Compact Row of Highlights */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.5 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full pt-6 border-t-2 border-[#151515]/10 dark:border-slate-800/60"
          >
            <div>
              <p className="font-mono text-xs text-muted uppercase tracking-wider mb-1">Focus</p>
              <p className="font-sans font-bold text-sm sm:text-base text-primary">Full Stack Development</p>
            </div>
            <div>
              <p className="font-mono text-xs text-muted uppercase tracking-wider mb-1">Currently</p>
              <p className="font-sans font-bold text-sm sm:text-base text-primary">Building & Learning</p>
            </div>
            <div>
              <p className="font-mono text-xs text-muted uppercase tracking-wider mb-1">Interest</p>
              <p className="font-sans font-bold text-sm sm:text-base text-primary">Problem Solving</p>
            </div>
          </motion.div>

          {/* Download CV Button */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.6 }}
            className="pt-4"
          >
            <a
              href={cvUrl}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#3b82f6] text-[#FAF8F2] dark:text-[#F2EFE7] border-2 border-[#151515] dark:border-[#2D2D35] font-bold rounded-xl shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] hover:bg-blue-600 transition-all duration-300 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 text-sm sm:text-base cursor-pointer"
              aria-label="Download my resume"
            >
              <FileText className="w-4 h-4" />
              <span>{cvButtonText}</span>
            </a>
          </motion.div>
        </div>

        {/* RIGHT COLUMN: DEVELOPER IDENTITY CARD */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end items-center w-full">
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
            className="w-full max-w-sm rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary p-6 sm:p-8 shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] transition-all duration-300 relative group overflow-hidden"
          >
            {/* Soft decorative glow background in card */}
            <div className="absolute -inset-24 bg-gradient-to-tr from-blue-500/5 to-purple-500/5 dark:from-blue-500/10 dark:to-purple-500/10 rounded-full blur-3xl pointer-events-none group-hover:scale-110 transition-transform duration-500" />

            {/* Mock macOS window controls on left & logo on right */}
            <div className="flex items-center justify-between border-b-2 border-[#151515] dark:border-[#2D2D35] pb-4 relative z-10">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                <span className="w-3 h-3 rounded-full bg-[#27c93f]" />
              </div>
              <Code2 className="w-5 h-5 text-[#3b82f6]" />
            </div>

            {/* Profile Info */}
            <div className="flex flex-col space-y-4 pt-4 relative z-10">
              <div className="font-mono text-xs text-muted flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <span>developer_card.json</span>
              </div>

              <div className="space-y-1">
                <h3 className="font-display text-xl sm:text-2xl font-black text-primary tracking-tight">
                  SABARISH M
                </h3>
                <p className="font-sans font-bold text-xs sm:text-sm text-[#3b82f6] uppercase tracking-wider">
                  Full Stack Developer
                </p>
              </div>

              {/* Core Details with icons */}
              <div className="space-y-2.5 border-t-2 border-[#151515]/10 dark:border-slate-800/60 pt-4 font-sans text-xs sm:text-sm text-secondary">
                <div className="flex items-center gap-3">
                  <GraduationCap className="w-4.5 h-4.5 text-[#3b82f6] flex-shrink-0" />
                  <span className="text-primary font-semibold">Computer Science & Engineering</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="w-4.5 h-4.5 text-[#3b82f6] flex-shrink-0" />
                  <span className="text-primary font-semibold">India</span>
                </div>
                <div className="flex items-start gap-3 pt-1.5">
                  <Sparkles className="w-4.5 h-4.5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-primary">Current Focus:</span>{" "}
                    <span>Building full-stack applications & optimizing code</span>
                  </div>
                </div>
              </div>

              {/* Interactive Decorative Code Block */}
              <div className="bg-surface-primary rounded-xl p-4 font-mono text-xs border-2 border-[#151515] dark:border-[#2D2D35] mt-2">
                <p className="text-pink-600 dark:text-pink-400">const<span className="text-primary"> developer</span> = &#123;</p>
                <p className="pl-4 text-blue-600 dark:text-blue-400">name: <span className="text-emerald-700 dark:text-emerald-400">"Sabarish M"</span>,</p>
                <p className="pl-4 text-blue-600 dark:text-blue-400">role: <span className="text-emerald-700 dark:text-emerald-400">"Full Stack Dev"</span>,</p>
                <p className="pl-4 text-blue-600 dark:text-blue-400">mindset: <span className="text-emerald-700 dark:text-emerald-400">"Keep Building"</span></p>
                <p className="text-pink-600 dark:text-pink-400">&#125;;</p>
              </div>
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  );
}
