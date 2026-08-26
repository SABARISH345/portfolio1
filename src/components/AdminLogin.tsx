import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowLeft, 
  ArrowUpRight,
  Mail, 
  Lock, 
  Eye, 
  EyeOff,
  AlertCircle,
  Shield
} from "lucide-react";
import GlobalFooter from "./GlobalFooter";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleBackToHome = (e: React.MouseEvent) => {
    e.preventDefault();
    window.history.pushState(null, "", "/");
    window.dispatchEvent(new Event("pushstate"));
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 50);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Local validation
    if (!email.trim()) {
      setError("Please enter your email");
      return;
    }
    if (!password.trim()) {
      setError("Please enter your password");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed. Please check your credentials.");
        return;
      }

      if (data.success && data.token) {
        sessionStorage.setItem('portfolio-admin-token', data.token);
        
        // Clear password
        setPassword("");
        
        // Navigate to /admin
        window.history.pushState(null, "", "/admin");
        window.dispatchEvent(new Event("pushstate"));
      } else {
        setError("Login failed. Please try again.");
      }
    } catch (err) {
      setError("Unable to connect to the server. Please try again.");
      console.error("Login error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <section className="relative overflow-hidden bg-transparent text-[var(--text-main)] w-full flex flex-col min-h-[100dvh]" style={{ isolation: "isolate" }}>
      {/* Subtle manga screen texture overlay */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(45deg,transparent_48%,rgba(59,130,246,0.02)_49%,rgba(59,130,246,0.02)_51%,transparent_52%)] [background-size:40px_40px] z-0" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10 flex-1 flex items-start justify-center pt-[clamp(2rem,8vh,5rem)] pb-[clamp(1rem,3vh,2rem)]">
        
        {/* LOGIN FORM CARD - Matching Connect form styling */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="w-full max-w-md mx-auto"
        >
          <motion.form
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            onSubmit={handleSubmit}
            className="w-full rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary p-6 sm:p-8 space-y-5 shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] transition-all duration-300 relative overflow-hidden group"
            noValidate
          >
            {/* Back button - top row */}
            <motion.button
              type="button"
              whileHover={{ x: -4 }}
              onClick={handleBackToHome}
              className="flex items-center gap-2 text-sm font-bold text-[#3b82f6] hover:text-blue-600 transition-colors cursor-pointer mb-4 relative z-10"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Portfolio</span>
            </motion.button>

            {/* Form heading with icon and divider */}
            <div className="font-mono text-[11px] text-[#55524E] dark:text-[#7E7F87] font-bold flex items-center gap-2 border-b-2 border-[#151515]/10 dark:border-slate-800/60 pb-3 relative z-10">
              <Shield className="w-4 h-4 text-[#3b82f6]" />
              <span>ADMIN ACCESS</span>
            </div>

            {/* Error message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-700 dark:border-red-800 rounded-xl flex items-start gap-3 relative z-10"
                >
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-[#991B1B] dark:text-[#FCA5A5] font-medium">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email Input */}
            <div className="flex flex-col space-y-1.5 relative z-10">
              <label 
                htmlFor="email" 
                className="font-sans font-extrabold text-xs text-primary uppercase tracking-wider"
              >
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full pl-9 pr-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] focus:border-[#3b82f6] focus:ring-[#3b82f6]/20 rounded-xl focus:outline-none focus:ring-4 text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all"
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="flex flex-col space-y-1.5 relative z-10">
              <label 
                htmlFor="password" 
                className="font-sans font-extrabold text-xs text-primary uppercase tracking-wider"
              >
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-12 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] focus:border-[#3b82f6] focus:ring-[#3b82f6]/20 rounded-xl focus:outline-none focus:ring-4 text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted hover:text-[#3b82f6] transition-colors cursor-pointer"
                  disabled={isLoading}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <div className="pt-2 relative z-10">
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center justify-center gap-2 w-full px-6 py-3.5 bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-75 text-[#FAF8F2] dark:text-[#F2EFE7] border-2 border-[#151515] dark:border-[#2D2D35] font-sans font-bold rounded-xl shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm"
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <span>Login</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </motion.form>
        </motion.div>
      </div>
      
      <div className="mt-auto">
        <GlobalFooter 
          sectionNumber="ADMIN"
          sectionName="ACCESS"
          centerText="SECURE LOGIN"
          rightText="PORTFOLIO"
        />
      </div>
    </section>
    </>
  );
}
