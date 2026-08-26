import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion } from "motion/react";
import { BookOpen, Moon } from "lucide-react";

interface NavItem {
  id: string;
  label: string;
  ch: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "hero", label: "Home", ch: "00" },
  { id: "about", label: "About", ch: "01" },
  { id: "skills", label: "Skills", ch: "02" },
  { id: "education", label: "Education", ch: "03" },
  { id: "experience", label: "Experience", ch: "04" },
  { id: "projects", label: "Projects", ch: "05" },
  { id: "certificates", label: "Certificates", ch: "06" },
  { id: "achievements", label: "Achievements", ch: "07" },
  { id: "contact", label: "Contact", ch: "08" }
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);
  const navigationTargetRef = useRef<string | null>(null);
  const navListRef = useRef<HTMLUListElement>(null);

  // Sync with pushstate and popstate events
  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener("popstate", handleLocationChange);
    window.addEventListener("pushstate", handleLocationChange);
    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      window.removeEventListener("pushstate", handleLocationChange);
    };
  }, []);

  // Theme state and sync logic mirroring original ThemeToggle exactly
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      const saved = localStorage.getItem("portfolio-theme");
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    } catch (e) {
      // Ignore iframe localstorage errors
    }
    
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch (e) {
      // Ignore
    }
  }, [theme]);

  // Listener for system preference changes
  useEffect(() => {
    if (!window.matchMedia) return;
    
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (e: MediaQueryListEvent) => {
      try {
        if (!localStorage.getItem("portfolio-theme")) {
          setTheme(e.matches ? "dark" : "light");
        }
      } catch (err) {
        setTheme(e.matches ? "dark" : "light");
      }
    };
    
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  // Scroll detection to make Navbar compact
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Set active section based on current route
  useEffect(() => {
    const pathToSectionMap: Record<string, string> = {
      "/skills": "skills",
      "/education": "education",
      "/experience": "experience",
      "/projects": "projects",
      "/certificates": "certificates",
      "/achievements": "achievements",
      "/contact": "contact",
    };

    if (currentPath in pathToSectionMap) {
      setActiveSection(pathToSectionMap[currentPath]);
    } else if (currentPath === "/") {
      setActiveSection("hero");
    } else if (currentPath.startsWith("/#")) {
      // Extract hash and set active section accordingly
      const hash = currentPath.substring(2); // Remove "/#"
      if (hash === "about" || hash === "contact" || hash === "hero") {
        setActiveSection(hash);
      } else {
        setActiveSection("hero");
      }
    }
  }, [currentPath]);

  // Scrollspy to set active link (only for home page)
  useEffect(() => {
    const handleScrollSpy = () => {
      // Respect programmatic navigation lock
      if (navigationTargetRef.current) {
        return;
      }

      // Only use scrollspy on home page (with or without hash)
      if (currentPath !== "/" && !currentPath.startsWith("/#")) {
        return;
      }

      const scrollPos = window.scrollY + 180;

      if (window.scrollY < 50) {
        setActiveSection("hero");
        return;
      }

      // Find which section is currently active
      for (const item of NAV_ITEMS) {
        const element = document.getElementById(item.id);
        if (element) {
          const top = element.offsetTop;
          const height = element.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(item.id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScrollSpy);
    return () => window.removeEventListener("scroll", handleScrollSpy);
  }, [currentPath]);

  // Sync activeSection on path changes
  useEffect(() => {
    const hash = window.location.hash;
    
    if (currentPath === "/skills") {
      setActiveSection("skills");
    } else if (currentPath === "/education") {
      setActiveSection("education");
    } else if (currentPath === "/experience") {
      setActiveSection("experience");
    } else if (currentPath === "/projects") {
      setActiveSection("projects");
    } else if (currentPath === "/certificates") {
      setActiveSection("certificates");
    } else if (currentPath === "/achievements") {
      setActiveSection("achievements");
    } else if (currentPath === "/") {
      // Check hash for Home sections - hash takes priority
      // Don't respect navigation lock here - we want to sync immediately on route change
      if (hash === "#about") {
        setActiveSection("about");
      } else if (hash === "#contact") {
        setActiveSection("contact");
      } else if (hash === "#hero" || hash === "") {
        setActiveSection("hero");
      } else {
        // No hash, use scroll position only for manual scrolling
        // Respect navigation lock for scroll-based updates only
        if (navigationTargetRef.current) {
          return;
        }
        const scrollPos = window.scrollY + 180;
        if (window.scrollY < 50) {
          setActiveSection("hero");
        } else {
          let found = false;
          for (const item of NAV_ITEMS) {
            const element = document.getElementById(item.id);
            if (element) {
              const top = element.offsetTop;
              const height = element.offsetHeight;
              if (scrollPos >= top && scrollPos < top + height) {
                setActiveSection(item.id);
                found = true;
                break;
              }
            }
          }
          if (!found) {
            setActiveSection("hero");
          }
        }
      }
    }
  }, [currentPath]);

  // Auto-scroll active item into view
  useEffect(() => {
    if (navListRef.current) {
      const activeItem = navListRef.current.querySelector('[data-active="true"]');
      if (activeItem) {
        activeItem.scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest"
        });
      }
    }
  }, [activeSection]);

  // Smooth scroll handler
  const handleNavClick = (id: string, e: React.MouseEvent) => {
    e.preventDefault();

    // Prevent duplicate navigation
    const currentPath = window.location.pathname;
    const targetPath = id === "hero" ? "/" : `/#${id}`;

    if (id === "skills") {
      if (currentPath === "/skills") return;
      window.history.pushState(null, "", "/skills");
      window.dispatchEvent(new Event("pushstate"));
      return;
    }

    if (id === "education") {
      if (currentPath === "/education") return;
      window.history.pushState(null, "", "/education");
      window.dispatchEvent(new Event("pushstate"));
      return;
    }

    if (id === "projects") {
      if (currentPath === "/projects") return;
      window.history.pushState(null, "", "/projects");
      window.dispatchEvent(new Event("pushstate"));
      return;
    }

    if (id === "experience") {
      if (currentPath === "/experience") return;
      window.history.pushState(null, "", "/experience");
      window.dispatchEvent(new Event("pushstate"));
      return;
    }

    if (id === "certificates") {
      if (currentPath === "/certificates") return;
      window.history.pushState(null, "", "/certificates");
      window.dispatchEvent(new Event("pushstate"));
      return;
    }

    if (id === "achievements") {
      if (currentPath === "/achievements") return;
      window.history.pushState(null, "", "/achievements");
      window.dispatchEvent(new Event("pushstate"));
      return;
    }

    // For hero, about, contact:
    if (currentPath !== "/") {
      // Navigating from another page to Home
      if (id === "hero") {
        navigationTargetRef.current = "hero";
        setActiveSection("hero");
        window.history.pushState(null, "", "/");
        window.dispatchEvent(new Event("pushstate"));
        // Release lock after page transition
        setTimeout(() => {
          navigationTargetRef.current = null;
        }, 500);
      } else if (id === "about" || id === "contact") {
        navigationTargetRef.current = id;
        setActiveSection(id);
        window.history.pushState(null, "", `/#${id}`);
        window.dispatchEvent(new Event("pushstate"));
        // Scroll immediately after navigation
        setTimeout(() => {
          const element = document.getElementById(id);
          if (element) {
            const offset = 80; // height of sticky navbar
            const bodyRect = document.body.getBoundingClientRect().top;
            const elementRect = element.getBoundingClientRect().top;
            const elementPosition = elementRect - bodyRect;
            const offsetPosition = elementPosition - offset;

            window.scrollTo({
              top: offsetPosition,
              behavior: "smooth"
            });
          }
          // Release lock after scroll
          const handleScrollEnd = () => {
            window.removeEventListener("scrollend", handleScrollEnd);
            navigationTargetRef.current = null;
          };
          window.addEventListener("scrollend", handleScrollEnd);
          // Fallback timeout in case scrollend doesn't fire
          setTimeout(() => {
            navigationTargetRef.current = null;
          }, 1000);
        }, 100);
      }
    } else {
      // Already on "/"
      if (id === "hero") {
        navigationTargetRef.current = "hero";
        setActiveSection("hero");
        window.history.pushState(null, "", "/");
        window.dispatchEvent(new Event("pushstate"));
        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });
      } else {
        navigationTargetRef.current = id;
        setActiveSection(id);
        window.history.pushState(null, "", `/#${id}`);
        window.dispatchEvent(new Event("pushstate"));
        const element = document.getElementById(id);
        if (element) {
          const offset = 80; // height of sticky navbar
          const bodyRect = document.body.getBoundingClientRect().top;
          const elementRect = element.getBoundingClientRect().top;
          const elementPosition = elementRect - bodyRect;
          const offsetPosition = elementPosition - offset;

          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
          });

          // Release lock when scroll ends using scrollend event
          const handleScrollEnd = () => {
            navigationTargetRef.current = null;
          };

          // Use scrollend if available, otherwise use debounced fallback
          if ("onscrollend" in window) {
            window.addEventListener("scrollend", handleScrollEnd, { once: true });
          } else {
            // Fallback: debounced scroll-end detection
            const handleScroll = () => {
              setTimeout(() => {
                navigationTargetRef.current = null;
                window.removeEventListener("scroll", handleScroll);
              }, 150);
            };
            window.addEventListener("scroll", handleScroll);
          }
        }
      }
    }
  };

  return (
    <>
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
      <div className="sticky top-4 left-0 right-0 z-50 flex justify-center px-4 transition-all duration-300 pointer-events-none">
      <motion.nav
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={`pointer-events-auto flex items-center gap-3 w-fit mx-auto rounded-[30px_50px_20px_40px] border-2 border-slate-950 bg-[#080808]/90 backdrop-blur-md shadow-[4px_4px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_rgba(255,255,255,0.15)] transition-all duration-300 relative overflow-hidden surface-dark ${
          isScrolled 
            ? "px-4 py-1.5 sm:px-5 sm:py-2 bg-[#080808]/95 scale-98 sm:scale-100" 
            : "px-4 py-2 sm:px-5 sm:py-2.5"
        }`}
        role="navigation"
        aria-label="Primary Navigation"
      >
        {/* Subtle halftone texture overlay in the bar */}
        <div className="absolute inset-0 manga-screentone opacity-15 pointer-events-none" />

        {/* Navigation Links - Horizontal Scrollable */}
        <ul 
          ref={navListRef}
          className="flex items-center gap-1 lg:gap-2 relative z-10 flex-1 overflow-x-auto overflow-y-hidden whitespace-nowrap flex-nowrap scrollbar-hide"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <li key={item.id} className="relative flex-shrink-0">
                <a
                  href={`#${item.id}`}
                  onClick={(e) => handleNavClick(item.id, e)}
                  data-active={isActive}
                  className={`relative z-10 px-3.5 py-1.5 text-xs lg:text-sm font-mono tracking-tight font-bold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-full cursor-pointer flex items-center group select-none ${
                    isActive
                      ? "text-[#FAF8F2] font-extrabold"
                      : "text-muted hover:text-primary"
                  }`}
                >
                  <span className={`text-[9px] mr-1 font-mono transition-colors duration-300 ${
                    isActive ? "text-[#FAF8F2]/90" : "text-muted group-hover:text-[#3b82f6]"
                  }`}>{item.ch}</span>
                  <span className={`font-sans font-medium transition-colors duration-300 relative py-0.5 ${
                    isActive ? "text-[#FAF8F2]" : "text-muted group-hover:text-primary"
                  }`}>
                    {item.label}
                    {!isActive && (
                      <span className="absolute bottom-0 left-0 w-0 h-[1.5px] bg-[#3b82f6] transition-all duration-300 group-hover:w-full" />
                    )}
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="activePill"
                      className="absolute inset-0 bg-[#3b82f6] rounded-full -z-10 border-2 border-slate-950 dark:border-white shadow-[2px_2px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_rgba(255,255,255,1)]"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Right Side: Theme Toggle */}
        <div className="flex items-center gap-2 relative z-10 flex-shrink-0">
          <button
            onClick={toggleTheme}
            className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-slate-950 bg-[#161618] text-[#A6A7AB] hover:text-[#3b82f6] hover:scale-105 active:scale-95 shadow-[2px_2px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_rgba(255,255,255,0.15)] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
            aria-label={theme === "dark" ? "Switch to Manga Paper" : "Switch to Night Ink"}
            title={theme === "dark" ? "Switch to Manga Paper" : "Switch to Night Ink"}
          >
            <div className="relative w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center overflow-hidden pointer-events-none">
              <div
                className={`absolute transition-transform duration-500 ${
                  theme === "dark" ? "translate-y-0 rotate-0 scale-100" : "translate-y-8 rotate-45 scale-50"
                }`}
              >
                <Moon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div
                className={`absolute transition-transform duration-500 ${
                  theme === "light" ? "translate-y-0 rotate-0 scale-100" : "-translate-y-8 -rotate-45 scale-50"
                }`}
              >
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
            </div>
          </button>
        </div>
      </motion.nav>
    </div>
    </>
  );
}
