import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Mail, 
  Phone, 
  MapPin, 
  Send, 
  Linkedin, 
  Github, 
  ArrowUpRight, 
  MessageSquare, 
  User, 
  FileText 
} from "lucide-react";
import { PORTFOLIO_CONFIG } from "../data/portfolioData";

// Centralized contact info easy to edit
const CONTACT_INFO = {
  email: "mmsabarishmohan2@gmail.com",
  phone: "+91 9944036296", // Real phone number with country code
  location: "Tamil Nadu, India"
};

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export default function Contact() {
  const [formData, setFormData] = useState<FormState>({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "validation-success">("idle");

  const validateField = (name: keyof FormState, value: string) => {
    let error = "";
    if (!value.trim()) {
      if (name === "name") error = "Please enter your name.";
      else if (name === "email") error = "Please enter your email address.";
      else if (name === "subject") error = "Please enter a subject.";
      else if (name === "message") error = "Please enter your message.";
    } else if (name === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        error = "Please enter a valid email address.";
      }
    }
    return error;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Clear error dynamically as user types
    const error = validateField(name as keyof FormState, value);
    setErrors((prev) => ({
      ...prev,
      [name]: error ? error : undefined
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all fields
    const newErrors: FormErrors = {};
    (Object.keys(formData) as Array<keyof FormState>).forEach((key) => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      // Isolate Submit Handler for later backend integration
      // ----------------------------------------------------
      // The frontend will later send a POST request to:
      // POST /api/contact
      // Body payload: JSON.stringify(formData)
      // 
      // For now, we perform local validation and log the results.
      // We do NOT show a fake "message sent successfully" banner 
      // since no real backend exists yet, satisfying requirement 15.
      
      console.log("Contact form submitted successfully with data:", formData);
      
      // Simulate frontend submission processing delay
      await new Promise((resolve) => setTimeout(resolve, 800));
      
      setSubmitStatus("validation-success");
      
    } catch (err) {
      console.error("Submission failed:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Find social URLs from portfolio config
  const linkedinUrl = PORTFOLIO_CONFIG.socialLinks.find(s => s.iconName === "Linkedin")?.url || "https://www.linkedin.com/in/sabarish-m-2310a527b/";
  const githubUrl = PORTFOLIO_CONFIG.socialLinks.find(s => s.iconName === "Github")?.url || "https://github.com/SABARISH345";

  return (
    <section
      id="contact"
      className="scroll-mt-24 sm:scroll-mt-28 py-16 sm:py-24 md:py-28 relative overflow-hidden bg-transparent text-[var(--text-main)] w-full flex items-center justify-center"
      style={{ isolation: "isolate" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        
        {/* SECTION HEADER */}
        <div className="text-center space-y-3 sm:space-y-4 mb-12 sm:mb-16">
          <motion.span
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="font-mono text-xs sm:text-sm font-bold tracking-widest text-[#3b82f6] uppercase block"
          >
            GET IN TOUCH
          </motion.span>

          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-primary tracking-tight"
          >
            Let's <span className="text-[#3b82f6]">Connect</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
            className="font-sans text-base sm:text-lg text-secondary max-w-2xl mx-auto leading-relaxed"
          >
            Have a question, opportunity, or project in mind? Feel free to reach out.
          </motion.p>
        </div>

        {/* TWO COLUMN DESKTOP LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          
          {/* LEFT SIDE: CONTACT INFORMATION */}
          <div className="lg:col-span-5 flex flex-col space-y-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="space-y-4"
            >
              <h3 className="font-display text-2xl font-black text-primary tracking-tight">
                Let's Talk
              </h3>
              <p className="font-sans text-sm sm:text-base text-secondary leading-relaxed">
                Whether you have an interesting freelance project, a career opportunity, or simply want to chat about tech and developer tools, my inbox is always open.
              </p>
            </motion.div>

            {/* Individual Contact Items */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
              className="space-y-4"
            >
              {/* EMAIL */}
              <a 
                href={`mailto:${CONTACT_INFO.email}`}
                className="flex items-center gap-4 p-4 rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] group hover:shadow-[6px_6px_0px_0px_#3b82f6] dark:hover:shadow-[6px_6px_0px_0px_#3b82f6] hover:border-[#3b82f6] dark:hover:border-[#3b82f6] transition-all duration-300"
              >
                <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] text-secondary group-hover:text-[#FAF8F2] group-hover:bg-[#3b82f6] group-hover:border-[#3b82f6] transition-all duration-300">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-mono text-[10px] text-muted uppercase tracking-wider block font-bold">Email Me</span>
                  <span className="font-sans text-sm sm:text-base font-extrabold text-primary break-all">{CONTACT_INFO.email}</span>
                </div>
              </a>

              {/* PHONE */}
              <a 
                href={`tel:${CONTACT_INFO.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-4 p-4 rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] group hover:shadow-[6px_6px_0px_0px_#3b82f6] dark:hover:shadow-[6px_6px_0px_0px_#3b82f6] hover:border-[#3b82f6] dark:hover:border-[#3b82f6] transition-all duration-300"
              >
                <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] text-secondary group-hover:text-[#FAF8F2] group-hover:bg-[#3b82f6] group-hover:border-[#3b82f6] transition-all duration-300">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-mono text-[10px] text-muted uppercase tracking-wider block font-bold">Call Me</span>
                  <span className="font-sans text-sm sm:text-base font-extrabold text-primary">{CONTACT_INFO.phone}</span>
                </div>
              </a>

              {/* LOCATION */}
              <div className="flex items-center gap-4 p-4 rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] group hover:shadow-[6px_6px_0px_0px_#3b82f6] dark:hover:shadow-[6px_6px_0px_0px_#3b82f6] hover:border-[#3b82f6] dark:hover:border-[#3b82f6] transition-all duration-300">
                <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] text-secondary group-hover:text-[#FAF8F2] group-hover:bg-[#3b82f6] group-hover:border-[#3b82f6] transition-all duration-300">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-mono text-[10px] text-muted uppercase tracking-wider block font-bold">Location</span>
                  <span className="font-sans text-sm sm:text-base font-extrabold text-primary">{CONTACT_INFO.location}</span>
                </div>
              </div>
            </motion.div>

            {/* Social Links Sub-block */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
              className="flex items-center gap-4 pt-4 border-t-2 border-[#151515]/10 dark:border-slate-800/60"
            >
              <span className="font-mono text-xs text-[#55524E] dark:text-[#7E7F87] uppercase tracking-wider font-bold">Follow Me:</span>
              <div className="flex items-center gap-3">
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-9 h-9 rounded-full border-2 border-[#151515] dark:border-[#2D2D35] bg-[#FAF8F2] dark:bg-[#232328] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] text-[#151515] dark:text-[#CCCCCC] hover:text-[#FAF8F2] dark:hover:text-[#F2EFE7] hover:bg-[#3b82f6] dark:hover:bg-[#3b82f6] hover:border-[#3b82f6] dark:hover:border-[#3b82f6] hover:-translate-y-0.5 transition-all duration-300"
                  aria-label="Sabarish M LinkedIn profile"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-9 h-9 rounded-full border-2 border-[#151515] dark:border-[#2D2D35] bg-[#FAF8F2] dark:bg-[#232328] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] text-[#151515] dark:text-[#CCCCCC] hover:text-[#FAF8F2] dark:hover:text-[#F2EFE7] hover:bg-[#3b82f6] dark:hover:bg-[#3b82f6] hover:border-[#3b82f6] dark:hover:border-[#3b82f6] hover:-translate-y-0.5 transition-all duration-300"
                  aria-label="Sabarish M GitHub profile"
                >
                  <Github className="w-4 h-4" />
                </a>
              </div>
            </motion.div>
          </div>

          {/* RIGHT SIDE: CONTACT MESSAGE FORM */}
          <div className="lg:col-span-7 w-full">
            <motion.form
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              onSubmit={handleSubmit}
              className="w-full rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary p-6 sm:p-8 space-y-5 shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] transition-all duration-300 relative overflow-hidden group"
              noValidate
            >
              {/* Soft visual glow internally in form card */}
              <div className="absolute -inset-24 bg-gradient-to-tr from-blue-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

              <div className="font-mono text-[11px] text-[#55524E] dark:text-[#7E7F87] font-bold flex items-center gap-2 border-b-2 border-[#151515]/10 dark:border-slate-800/60 pb-3 relative z-10">
                <MessageSquare className="w-4 h-4 text-[#3b82f6]" />
                <span>SEND A MESSAGE</span>
              </div>

              {/* NAME FIELD */}
              <div className="flex flex-col space-y-1.5 relative z-10">
                <label 
                  htmlFor="contact-name" 
                  className="font-sans font-extrabold text-xs text-primary uppercase tracking-wider"
                >
                  Name
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    placeholder="Your name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`w-full pl-9 pr-4 py-2.5 bg-surface-primary border-2 ${
                      errors.name 
                        ? "border-red-500/80 focus:ring-red-500/20" 
                        : "border-[#151515] dark:border-[#2D2D35] focus:border-[#3b82f6] focus:ring-[#3b82f6]/20"
                    } rounded-xl focus:outline-none focus:ring-4 text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all`}
                  />
                </div>
                {errors.name && (
                  <p className="text-red-700 dark:text-red-300 text-xs font-sans mt-1 font-medium">{errors.name}</p>
                )}
              </div>

              {/* EMAIL FIELD */}
              <div className="flex flex-col space-y-1.5 relative z-10">
                <label 
                  htmlFor="contact-email" 
                  className="font-sans font-extrabold text-xs text-primary uppercase tracking-wider"
                >
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    placeholder="your.email@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full pl-9 pr-4 py-2.5 bg-surface-primary border-2 ${
                      errors.email 
                        ? "border-red-500/80 focus:ring-red-500/20" 
                        : "border-[#151515] dark:border-[#2D2D35] focus:border-[#3b82f6] focus:ring-[#3b82f6]/20"
                    } rounded-xl focus:outline-none focus:ring-4 text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all`}
                  />
                </div>
                {errors.email && (
                  <p className="text-red-700 dark:text-red-300 text-xs font-sans mt-1 font-medium">{errors.email}</p>
                )}
              </div>

              {/* SUBJECT FIELD */}
              <div className="flex flex-col space-y-1.5 relative z-10">
                <label 
                  htmlFor="contact-subject" 
                  className="font-sans font-extrabold text-xs text-primary uppercase tracking-wider"
                >
                  Subject
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted">
                    <FileText className="w-4 h-4" />
                  </span>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    placeholder="What would you like to discuss?"
                    value={formData.subject}
                    onChange={handleChange}
                    className={`w-full pl-9 pr-4 py-2.5 bg-surface-primary border-2 ${
                      errors.subject 
                        ? "border-red-500/80 focus:ring-red-500/20" 
                        : "border-[#151515] dark:border-[#2D2D35] focus:border-[#3b82f6] focus:ring-[#3b82f6]/20"
                    } rounded-xl focus:outline-none focus:ring-4 text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all`}
                  />
                </div>
                {errors.subject && (
                  <p className="text-red-700 dark:text-red-300 text-xs font-sans mt-1 font-medium">{errors.subject}</p>
                )}
              </div>

              {/* MESSAGE FIELD */}
              <div className="flex flex-col space-y-1.5 relative z-10">
                <label 
                  htmlFor="contact-message" 
                  className="font-sans font-extrabold text-xs text-primary uppercase tracking-wider"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  placeholder="Write your message here..."
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 bg-surface-primary border-2 ${
                    errors.message 
                      ? "border-red-500/80 focus:ring-red-500/20" 
                      : "border-[#151515] dark:border-[#2D2D35] focus:border-[#3b82f6] focus:ring-[#3b82f6]/20"
                  } rounded-xl focus:outline-none focus:ring-4 text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all resize-y`}
                />
                {errors.message && (
                  <p className="text-red-700 dark:text-red-300 text-xs font-sans mt-1 font-medium">{errors.message}</p>
                )}
              </div>

              {/* SEND BUTTON */}
              <div className="pt-2 relative z-10">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 w-full px-6 py-3.5 bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-75 text-[#FAF8F2] dark:text-[#F2EFE7] border-2 border-[#151515] dark:border-[#2D2D35] font-sans font-bold rounded-xl shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              {/* SUBMISSION NOTIFICATION (Satisfies condition 15: Isolate API, do NOT pretend it's fully sent, explain dev integration) */}
              {submitStatus === "validation-success" && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-blue-500/10 border-2 border-[#3b82f6]/40 rounded-xl font-sans text-xs text-blue-600 dark:text-blue-400"
                >
                  <p className="font-semibold mb-1">Frontend validation successful!</p>
                  <p className="text-[11px] opacity-90">
                    The contact form data has been validated and logged. A real backend endpoint is ready to be connected at <code className="font-mono bg-[#FAF8F2] dark:bg-[#161618] border border-[#151515]/30 dark:border-[#2D2D35] px-1 py-0.5 rounded">POST /api/contact</code>.
                  </p>
                </motion.div>
              )}

            </motion.form>
          </div>

        </div>

      </div>
    </section>
  );
}
