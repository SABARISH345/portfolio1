/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Shield, ArrowLeft } from "lucide-react";
import Hero from "./components/Hero";
import Navbar from "./components/Navbar";
import About from "./components/About";
import Skills from "./components/Skills";
import Education from "./components/Education";
import Projects from "./components/Projects";
import Certificates from "./components/Certificates";
import Contact from "./components/Contact";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";
import SkillsManagementPlaceholder from "./components/SkillsManagementPlaceholder";

export default function App() {
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);
  const [currentHash, setCurrentHash] = useState(() => window.location.hash);
  const [isVerifyingAdmin, setIsVerifyingAdmin] = useState(false);
  const [adminVerificationError, setAdminVerificationError] = useState<string | null>(null);

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
      setCurrentHash(window.location.hash);
    };
    window.addEventListener("popstate", handleLocationChange);
    window.addEventListener("pushstate", handleLocationChange);
    window.addEventListener("hashchange", handleLocationChange);
    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      window.removeEventListener("pushstate", handleLocationChange);
      window.removeEventListener("hashchange", handleLocationChange);
    };
  }, []);

  // Handle smooth scrolling to sections on the Home page when path or hash changes
  useEffect(() => {
    if (currentPath === "/") {
      if (currentHash) {
        const id = currentHash.replace("#", "");
        let attempts = 0;
        const maxAttempts = 30; // Max 1.5s (30 * 50ms)
        
        const tryScroll = () => {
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
          } else if (attempts < maxAttempts) {
            attempts++;
            setTimeout(tryScroll, 50);
          }
        };

        // Start scrolling attempts immediately
        tryScroll();
        return;
      }
    }
    // Only scroll to top if we are not trying to navigate to a specific section hash
    window.scrollTo(0, 0);
  }, [currentPath, currentHash]);

  // Handle admin route protection with backend verification
  useEffect(() => {
    const adminPaths = ["/admin", "/admin/dashboard", "/admin/skills"];
    if (adminPaths.includes(currentPath)) {
      const token = sessionStorage.getItem('portfolio-admin-token');
      
      if (!token) {
        window.history.pushState(null, "/admin/login", "/admin/login");
        window.dispatchEvent(new Event("pushstate"));
        return;
      }

      // Verify token with backend
      setIsVerifyingAdmin(true);
      setAdminVerificationError(null);

      fetch('/api/admin/test', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      .then(response => {
        if (response.status === 401) {
          sessionStorage.removeItem('portfolio-admin-token');
          window.history.pushState(null, "/admin/login", "/admin/login");
          window.dispatchEvent(new Event("pushstate"));
          return;
        }
        if (!response.ok) {
          throw new Error('Verification failed');
        }
        // Verification successful, allow AdminDashboard to render
        setIsVerifyingAdmin(false);
      })
      .catch(() => {
        // Network or server error - show retry state
        setIsVerifyingAdmin(false);
        setAdminVerificationError('Unable to verify admin session. Please try again.');
      });
    }
  }, [currentPath]);

  const handleBackToHome = (e: React.MouseEvent) => {
    e.preventDefault();
    window.history.pushState(null, "", "/");
    window.dispatchEvent(new Event("pushstate"));
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 50);
  };

  return (
    <div className="min-h-screen w-full bg-[var(--background-app)] text-[var(--text-main)] flex flex-col font-sans overflow-hidden relative">
      <Navbar />
      
      <main className="flex-grow flex flex-col items-center justify-start p-4 sm:p-8 lg:p-12 pt-16 sm:pt-20 lg:pt-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPath}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.215, 0.61, 0.355, 1] }}
            className="w-full flex flex-col items-center"
          >
            {currentPath === "/admin/login" ? (
              <AdminLogin />
            ) : currentPath === "/admin" || currentPath === "/admin/dashboard" || currentPath === "/admin/skills" ? (
              isVerifyingAdmin ? (
                <div className="w-full max-w-md mx-auto mt-20 text-center">
                  <Shield className="w-12 h-12 text-[#3b82f6] mx-auto mb-4 animate-pulse" />
                  <p className="font-sans text-sm text-secondary">Verifying admin session...</p>
                </div>
              ) : adminVerificationError ? (
                <div className="w-full max-w-md mx-auto mt-20">
                  <div className="rounded-xl border-2 border-red-700 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-6 text-center">
                    <Shield className="w-12 h-12 text-red-600 mx-auto mb-4" />
                    <p className="font-sans text-sm text-red-800 dark:text-red-200 mb-4">{adminVerificationError}</p>
                    <button
                      onClick={() => window.location.reload()}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-[#3b82f6] hover:bg-blue-600 text-white font-sans font-bold text-sm rounded-lg border-2 border-[#151515] shadow-[2px_2px_0px_0px_#151515] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Retry</span>
                    </button>
                  </div>
                </div>
              ) : (
                <AdminDashboard />
              )
            ) : currentPath === "/skills" ? (
              <Skills />
            ) : currentPath === "/education" ? (
              <Education />
            ) : currentPath === "/projects" ? (
              <Projects />
            ) : currentPath === "/certificates" ? (
              <Certificates />
            ) : (
              <>
                <Hero />
                <About />
                <Contact />
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer Label (Micro-detail) */}
      <footer className="p-8 flex flex-col sm:flex-row gap-4 justify-between items-center text-[var(--text-footer)] font-mono text-xs uppercase tracking-widest border-t border-[var(--border-footer)]">
        <span>01 // Hero Section</span>
        <span>Available for freelance opportunities</span>
        <span>Portfolio 2026</span>
      </footer>
    </div>
  );
}
