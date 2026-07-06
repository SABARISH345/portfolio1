import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, Moon, Menu, X, Lock } from "lucide-react";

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
  { id: "projects", label: "Projects", ch: "04" },
  { id: "certificates", label: "Certificates", ch: "05" },
  { id: "contact", label: "Contact", ch: "06" }
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);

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

  // Scrollspy to set active link
  useEffect(() => {
    const handleScrollSpy = () => {
      if (window.location.pathname === "/skills") {
        setActiveSection("skills");
        return;
      }
      if (window.location.pathname === "/education") {
        setActiveSection("education");
        return;
      }
      if (window.location.pathname === "/projects") {
        setActiveSection("projects");
        return;
      }
      if (window.location.pathname === "/certificates") {
        setActiveSection("certificates");
        return;
      }

      const scrollPos = window.scrollY + 160;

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
  }, []);

  // Sync activeSection on path changes
  useEffect(() => {
    if (currentPath === "/skills") {
      setActiveSection("skills");
    } else if (currentPath === "/education") {
      setActiveSection("education");
    } else if (currentPath === "/projects") {
      setActiveSection("projects");
    } else if (currentPath === "/certificates") {
      setActiveSection("certificates");
    } else {
      const scrollPos = window.scrollY + 160;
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
  }, [currentPath]);

  // Keyboard accessibility: Escape closes mobile menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Smooth scroll handler
  const handleNavClick = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);

    if (id === "skills") {
      window.history.pushState(null, "", "/skills");
      window.dispatchEvent(new Event("pushstate"));
      return;
    }

    if (id === "education") {
      window.history.pushState(null, "", "/education");
      window.dispatchEvent(new Event("pushstate"));
      return;
    }

    if (id === "projects") {
      window.history.pushState(null, "", "/projects");
      window.dispatchEvent(new Event("pushstate"));
      return;
    }

    if (id === "certificates") {
      window.history.pushState(null, "", "/certificates");
      window.dispatchEvent(new Event("pushstate"));
      return;
    }

    // For hero, about, contact:
    const targetPath = id === "hero" ? "/" : `/#${id}`;

    if (window.location.pathname !== "/") {
      window.history.pushState(null, "", targetPath);
      window.dispatchEvent(new Event("pushstate"));
    } else {
      // Already on "/"
      window.history.pushState(null, "", targetPath);
      window.dispatchEvent(new Event("pushstate"));

      if (id === "hero") {
        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });
        setActiveSection("hero");
      } else {
        const element = document.getElementById(id);
        if (element) {
          const offset = 80; // height of floating navbar
          const bodyRect = document.body.getBoundingClientRect().top;
          const elementRect = element.getBoundingClientRect().top;
          const elementPosition = elementRect - bodyRect;
          const offsetPosition = elementPosition - offset;

          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
          });
          setActiveSection(id);
        }
      }
    }
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 transition-all duration-300 pt-4 pointer-events-none">
      <motion.nav
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={`pointer-events-auto flex items-center justify-between w-full max-w-5xl rounded-[30px_50px_20px_40px] border-2 border-slate-950 bg-[#080808]/90 backdrop-blur-md shadow-[4px_4px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_rgba(255,255,255,0.15)] transition-all duration-300 relative overflow-hidden surface-dark ${
          isScrolled 
            ? "px-4 py-1.5 sm:px-6 sm:py-2 bg-[#080808]/95 scale-98 sm:scale-100" 
            : "px-5 py-2.5 sm:px-8 sm:py-3"
        }`}
        role="navigation"
        aria-label="Primary Navigation"
      >
        {/* Subtle halftone texture overlay in the bar */}
        <div className="absolute inset-0 manga-screentone opacity-15 pointer-events-none" />

        {/* Left Side: Logo/Identity Mark */}
        <a
          href="#hero"
          onClick={(e) => handleNavClick("hero", e)}
          className="relative z-10 font-sans font-extrabold text-base sm:text-lg text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg py-1 px-2.5 cursor-pointer flex items-center gap-1 border-2 border-slate-950 dark:border-slate-800 bg-[#3b82f6] shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[1px_1px_0px_rgba(0,0,0,1)] transition-all"
        >
          SM<span className="text-[#FAF8F2]">.</span>
        </a>

        {/* Center: Desktop Navigation Links */}
        <ul className="hidden md:flex items-center gap-1.5 lg:gap-3 relative z-10">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <li key={item.id} className="relative">
                <a
                  href={`#${item.id}`}
                  onClick={(e) => handleNavClick(item.id, e)}
                  className={`relative z-10 px-3.5 py-1.5 text-xs lg:text-sm font-mono tracking-tight font-bold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-full cursor-pointer flex items-center group ${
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

        {/* Right Side: Theme Toggle, Admin Entry & Mobile Menu Trigger */}
        <div className="flex items-center gap-2 relative z-10">
          {/* Integrated Theme Toggle */}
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

          {/* Admin Login Entry Point */}
          <button
            onClick={() => {
              const token = sessionStorage.getItem('portfolio-admin-token');
              const targetPath = token ? '/admin' : '/admin/login';
              window.history.pushState(null, "", targetPath);
              window.dispatchEvent(new Event("pushstate"));
            }}
            className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-slate-950 bg-[#161618] text-[#A6A7AB] hover:text-[#3b82f6] hover:scale-105 active:scale-95 shadow-[2px_2px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_rgba(255,255,255,0.15)] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
            aria-label="Admin"
            title="Admin"
          >
            <Lock className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {/* Hamburger Menu Trigger for Mobile/Tablet */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="flex md:hidden items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-slate-950 bg-[#161618] text-[#A6A7AB] hover:text-[#3b82f6] shadow-[2px_2px_0px_rgba(0,0,0,1)] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation-menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <Menu className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
          </button>
        </div>
      </motion.nav>

      {/* Floating Animated Mobile Navigation Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="mobile-navigation-menu"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="absolute top-22 left-4 right-4 bg-white/98 dark:bg-[#0A0A0B]/98 backdrop-blur-lg border-2 border-slate-950 dark:border-slate-800 shadow-[6px_6px_0px_rgba(0,0,0,1)] dark:shadow-[6px_6px_0px_rgba(255,255,255,0.15)] rounded-3xl p-6 pointer-events-auto md:hidden z-40 flex flex-col gap-2 relative overflow-hidden surface-paper dark:surface-dark"
          >
            {/* Halftone texture overlay inside mobile menu */}
            <div className="absolute inset-0 manga-screentone opacity-15 pointer-events-none" />
            
            <div className="flex flex-col gap-2 w-full relative z-10">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => handleNavClick(item.id, e)}
                    className={`w-full py-3 px-4 text-sm font-sans font-bold tracking-wide transition-all rounded-2xl flex items-center justify-between cursor-pointer border border-transparent group ${
                      isActive
                        ? "bg-[#3b82f6] text-[#FAF8F2] border-2 border-slate-950 shadow-[2px_2px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_rgba(255,255,255,1)]"
                        : "text-muted hover:bg-slate-200/40 dark:hover:bg-slate-800/40 hover:text-primary"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`font-mono text-xs transition-colors duration-300 ${
                        isActive ? "text-[#FAF8F2]/90" : "text-muted group-hover:text-[#3b82f6]"
                      }`}>{item.ch}</span>
                      <span className={`transition-colors duration-300 ${
                        isActive ? "text-[#FAF8F2]" : "text-muted group-hover:text-primary"
                      }`}>{item.label}</span>
                    </div>
                    {isActive && (
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FAF8F2] dark:bg-[#F2EFE7] border border-slate-950" />
                    )}
                  </a>
                );
              })}
              
              {/* Admin Entry in Mobile Menu */}
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  const token = sessionStorage.getItem('portfolio-admin-token');
                  const targetPath = token ? '/admin' : '/admin/login';
                  window.history.pushState(null, "", targetPath);
                  window.dispatchEvent(new Event("pushstate"));
                }}
                className="w-full py-3 px-4 text-sm font-sans font-bold tracking-wide transition-all rounded-2xl flex items-center justify-between cursor-pointer border border-transparent text-muted hover:bg-slate-200/40 dark:hover:bg-slate-800/40 hover:text-primary"
              >
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  <span>Admin</span>
                </div>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
