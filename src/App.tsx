/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Shield, ArrowLeft } from "lucide-react";
import Navbar from "./components/Navbar";
import HomePage from "./components/HomePage";
import Skills from "./components/Skills";
import Education from "./components/Education";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Certificates from "./components/Certificates";
import Achievements from "./components/Achievements";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";
import SkillsManagementPlaceholder from "./components/SkillsManagementPlaceholder";
import { ProfileData } from "./types";

export default function App() {
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);
  const [currentHash, setCurrentHash] = useState(() => window.location.hash);
  const [isVerifyingAdmin, setIsVerifyingAdmin] = useState(false);
  const [adminVerificationError, setAdminVerificationError] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [profileFetchCompleted, setProfileFetchCompleted] = useState(false);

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
        
        const scrollToSection = () => {
          const element = document.getElementById(id);
          if (element) {
            const offset = 100; // height of sticky navbar + top-4 spacing + small gap
            const bodyRect = document.body.getBoundingClientRect().top;
            const elementRect = element.getBoundingClientRect().top;
            const elementPosition = elementRect - bodyRect;
            const offsetPosition = elementPosition - offset;

            window.scrollTo({
              top: offsetPosition,
              behavior: "smooth"
            });
          }
        };

        scrollToSection();
        requestAnimationFrame(() => {
          requestAnimationFrame(scrollToSection);
        });
        return;
      }
    }
    // Only scroll to top for separate routes, not for Home with hash
    if (currentPath !== "/") {
      window.scrollTo(0, 0);
    }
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

  // Fetch Profile data for Home page (public, no auth required)
  useEffect(() => {
    if (currentPath === "/") {
      setProfileFetchCompleted(false);
      fetch('/api/profile')
        .then(response => response.json())
        .then(data => {
          if (data.success && data.profile) {
            setProfileData(data.profile);
          }
        })
        .catch(() => {
          // Silently fail - keep using static fallback data
          // No error shown to public visitors
        })
        .finally(() => {
          setProfileFetchCompleted(true);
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

  const isAdminRoute = currentPath === "/admin/login" || currentPath === "/admin" || currentPath === "/admin/dashboard" || currentPath === "/admin/skills";

  return (
    <div className="min-h-screen w-full bg-[var(--background-app)] text-[var(--text-main)] flex flex-col font-sans relative">
      {!isAdminRoute && <Navbar />}
      
      <main className="flex-grow flex flex-col items-center justify-start p-4 sm:p-8 lg:p-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPath}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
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
            ) : currentPath === "/experience" ? (
              <Experience />
            ) : currentPath === "/projects" ? (
              <Projects />
            ) : currentPath === "/certificates" ? (
              <Certificates />
            ) : currentPath === "/achievements" ? (
              <Achievements />
            ) : (
              <HomePage profileData={profileData} profileFetchCompleted={profileFetchCompleted} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
