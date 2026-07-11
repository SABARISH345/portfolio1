import React, { useMemo } from "react";
import { FaJava } from "react-icons/fa";
import {
  SiReact,
  SiJavascript,
  SiHtml5,
  SiCss,
  SiNodedotjs,
  SiExpress,
  SiPostgresql,
  SiMysql,
  SiMongodb,
  SiTailwindcss,
  SiVite,
  SiGit,
  SiGithub,
  SiPython
} from "react-icons/si";

interface SkillItem {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  mangaOp: number;  // Manga Paper Opacity (approx 18%–32%)
  nightOp: number;  // Night Ink Opacity (approx 22%–38%)
}

const ALL_SKILLS: SkillItem[] = [
  { name: "Java", icon: FaJava, color: "#F89820", mangaOp: 0.26, nightOp: 0.32 },
  { name: "React", icon: SiReact, color: "#61DAFB", mangaOp: 0.18, nightOp: 0.24 },
  { name: "JavaScript", icon: SiJavascript, color: "#F7DF1E", mangaOp: 0.20, nightOp: 0.25 },
  { name: "HTML5", icon: SiHtml5, color: "#E34F26", mangaOp: 0.26, nightOp: 0.32 },
  { name: "CSS3", icon: SiCss, color: "#1572B6", mangaOp: 0.28, nightOp: 0.34 },
  { name: "Node.js", icon: SiNodedotjs, color: "#339933", mangaOp: 0.24, nightOp: 0.30 },
  { name: "Express.js", icon: SiExpress, color: "#7F7F7F", mangaOp: 0.30, nightOp: 0.36 },
  { name: "PostgreSQL", icon: SiPostgresql, color: "#4169E1", mangaOp: 0.28, nightOp: 0.34 },
  { name: "MySQL", icon: SiMysql, color: "#4479A1", mangaOp: 0.26, nightOp: 0.32 },
  { name: "MongoDB", icon: SiMongodb, color: "#47A248", mangaOp: 0.26, nightOp: 0.32 },
  { name: "Tailwind CSS", icon: SiTailwindcss, color: "#06B6D4", mangaOp: 0.18, nightOp: 0.24 },
  { name: "Vite", icon: SiVite, color: "#646CFF", mangaOp: 0.26, nightOp: 0.32 },
  { name: "Git", icon: SiGit, color: "#F05032", mangaOp: 0.26, nightOp: 0.32 },
  { name: "GitHub", icon: SiGithub, color: "#6e5494", mangaOp: 0.32, nightOp: 0.30 },
  { name: "Python", icon: SiPython, color: "#3776AB", mangaOp: 0.24, nightOp: 0.30 }
];

// Helper to shuffle skills deterministically for stable rendering
function getDeterministicRow(skills: SkillItem[], rowIndex: number): SkillItem[] {
  const shuffled = [...skills];
  let seed = rowIndex + 7; // Offset seed for distinct row patterns
  for (let i = shuffled.length - 1; i > 0; i--) {
    seed = (seed * 9301 + 49297) % 233280;
    const j = Math.floor((seed / 233280) * (i + 1));
    const temp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = temp;
  }
  return shuffled;
}

interface MarqueeRowProps {
  skills: SkillItem[];
  direction: "left" | "right";
  duration: string;
  delay: string;
  sizeClass: string;
  className?: string;
}

const MarqueeRow: React.FC<MarqueeRowProps> = ({ skills, direction, duration, delay, sizeClass, className }) => {
  const isLeft = direction === "left";
  const animClass = isLeft ? "animate-marquee-left" : "animate-marquee-right";
  
  // Use a single copy of skills for Loop 1 and Loop 2, giving 30 items total per row
  const rowItems = skills;

  return (
    <div className={`w-full overflow-hidden flex flex-col justify-center py-1.5 sm:py-2.5 ${className || ""}`}>
      <div className="flex whitespace-nowrap min-w-full">
        <div 
          className={`flex gap-16 sm:gap-24 ${animClass} pr-16 sm:pr-24`} 
          style={{ "--duration": duration, "animationDelay": delay } as React.CSSProperties}
        >
          {/* First loop of row icons */}
          {rowItems.map((skill, idx) => {
            const Icon = skill.icon;
            return (
              <Icon 
                key={`g1-${idx}-${skill.name}`} 
                className={`${sizeClass} tech-icon tech-icon-${skill.name.replace(/\s+/g, "")} flex-shrink-0 pointer-events-auto`}
                style={{ 
                  color: skill.color,
                  "--manga-op": skill.mangaOp,
                  "--night-op": skill.nightOp
                } as React.CSSProperties}
              />
            );
          })}
          {/* Second identical loop of row icons for seamless flow */}
          {rowItems.map((skill, idx) => {
            const Icon = skill.icon;
            return (
              <Icon 
                key={`g2-${idx}-${skill.name}`} 
                className={`${sizeClass} tech-icon tech-icon-${skill.name.replace(/\s+/g, "")} flex-shrink-0 pointer-events-auto`}
                style={{ 
                  color: skill.color,
                  "--manga-op": skill.mangaOp,
                  "--night-op": skill.nightOp
                } as React.CSSProperties}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default function RunningSkillsBackground() {
  // Generate 7 deterministic rows to beautifully fill the background
  const rows = useMemo(() => {
    return [
      { 
        skills: getDeterministicRow(ALL_SKILLS, 12), 
        direction: "right" as const, 
        duration: "32s", 
        delay: "-2s", 
        sizeClass: "w-[44px] h-[44px] sm:w-[44px] sm:h-[44px]", 
        className: "" 
      },
      { 
        skills: getDeterministicRow(ALL_SKILLS, 13), 
        direction: "left" as const, 
        duration: "42s", 
        delay: "-12s", 
        sizeClass: "w-[36px] h-[36px] sm:w-[36px] sm:h-[36px]", 
        className: "" 
      },
      { 
        skills: getDeterministicRow(ALL_SKILLS, 14), 
        direction: "right" as const, 
        duration: "50s", 
        delay: "-25s", 
        sizeClass: "w-[48px] h-[48px] sm:w-[48px] sm:h-[48px]", 
        className: "" 
      },
      { 
        skills: getDeterministicRow(ALL_SKILLS, 15), 
        direction: "left" as const, 
        duration: "38s", 
        delay: "-8s", 
        sizeClass: "w-[40px] h-[40px] sm:w-[40px] sm:h-[40px]", 
        className: "" 
      },
      { 
        skills: getDeterministicRow(ALL_SKILLS, 16), 
        direction: "right" as const, 
        duration: "55s", 
        delay: "-18s", 
        sizeClass: "w-[52px] h-[52px] sm:w-[52px] sm:h-[52px]", 
        className: "" 
      },
      { 
        skills: getDeterministicRow(ALL_SKILLS, 17), 
        direction: "left" as const, 
        duration: "45s", 
        delay: "-30s", 
        sizeClass: "w-[42px] h-[42px] sm:w-[42px] sm:h-[42px]", 
        className: "hidden sm:flex" 
      },
      { 
        skills: getDeterministicRow(ALL_SKILLS, 18), 
        direction: "right" as const, 
        duration: "48s", 
        delay: "-15s", 
        sizeClass: "w-[46px] h-[46px] sm:w-[46px] sm:h-[46px]", 
        className: "hidden md:flex" 
      }
    ];
  }, []);

  return (
    <div className="absolute inset-0 z-0 w-[110vw] h-full overflow-hidden pointer-events-none select-none flex flex-col justify-between py-6 sm:py-10 transition-all duration-500 transform skew-y-[-4deg] -left-[5vw] running-bg-mask" style={{ height: '100%' }}>
      <style>{`
        @keyframes marquee-left {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        @keyframes marquee-right {
          0% {
            transform: translateX(-50%);
          }
          100% {
            transform: translateX(0);
          }
        }

        .animate-marquee-left {
          animation: marquee-left var(--duration, 40s) linear infinite;
        }

        .animate-marquee-right {
          animation: marquee-right var(--duration, 40s) linear infinite;
        }

        /* Interactive hover effects per individual tech icon */
        .tech-icon {
          opacity: var(--manga-op, 0.25);
          transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.3s ease, filter 0.3s ease;
        }

        .tech-icon:hover {
          opacity: 0.85 !important;
          transform: scale(1.12) !important;
          z-index: 50;
        }

        .dark .tech-icon {
          opacity: var(--night-op, 0.30);
        }

        /* Adjust GitHub icon to be light grey with subtle outline in Night Ink mode */
        .dark .tech-icon-GitHub {
          color: #E2E8F0 !important;
          filter: drop-shadow(0px 0px 1px rgba(255, 255, 255, 0.5)) !important;
        }

        /* Alternating hover states: Pause or slow down track movement on hover */
        .animate-marquee-left:hover,
        .animate-marquee-right:hover {
          animation-play-state: paused;
        }

        /* Readability Protection Masking */
        .running-bg-mask {
          mask-image: radial-gradient(circle at 50% 50%, rgba(0,0,0,0.12) 0%, rgba(0,0,0,1) 85%);
          -webkit-mask-image: radial-gradient(circle at 50% 50%, rgba(0,0,0,0.12) 0%, rgba(0,0,0,1) 85%);
        }

        @media (max-width: 1024px) {
          .running-bg-mask {
            mask-image: radial-gradient(circle at center, rgba(0,0,0,0.18) 0%, rgba(0,0,0,1) 90%);
            -webkit-mask-image: radial-gradient(circle at center, rgba(0,0,0,0.18) 0%, rgba(0,0,0,1) 90%);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-marquee-left,
          .animate-marquee-right {
            animation-play-state: paused !important;
          }
        }
      `}</style>

      {rows.map((row, idx) => (
        <MarqueeRow
          key={`row-${idx}`}
          skills={row.skills}
          direction={row.direction}
          duration={row.duration}
          delay={row.delay}
          sizeClass={row.sizeClass}
          className={row.className}
        />
      ))}
    </div>
  );
}
