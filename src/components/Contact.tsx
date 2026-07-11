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
import { ProfileData } from "../types";
import SectionDivider from "./SectionDivider";
import { getSectionDivider } from "../utils/sectionDividerDefaults";

interface ContactProps {
  profileData: ProfileData | null;
}

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
  honeypot?: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export default function Contact({ profileData }: ContactProps) {
  // Use profileData if available, otherwise fall back to static data
  const data = profileData || {
    contactSectionLabel: "GET IN TOUCH",
    contactHeading: "Let's Connect",
    contactSubtitle: "Have a question, opportunity, or project in mind? Feel free to reach out.",
    contactInfoHeading: "Let's Talk",
    contactInfoDescription: "Whether you have an interesting freelance project, a career opportunity, or simply want to chat about tech and developer tools, my inbox is always open.",
    contactEmail: "mmsabarishmohan2@gmail.com",
    contactPhone: "+91 9944036296",
    contactLocation: "Tamil Nadu, India",
    contactFormHeader: "SEND A MESSAGE",
    socialLinks: {
      linkedin: { url: PORTFOLIO_CONFIG.socialLinks.find(s => s.iconName === "Linkedin")?.url || "https://www.linkedin.com/in/sabarish-m-2310a527b/", enabled: true },
      github: { url: PORTFOLIO_CONFIG.socialLinks.find(s => s.iconName === "Github")?.url || "https://github.com/SABARISH345", enabled: true },
      email: { url: "mailto:mmsabarishmohan2@gmail.com", enabled: true },
      phone: { url: "tel:+919944036296", enabled: true },
    },
  };

  const {
    contactSectionLabel,
    contactHeading,
    contactSubtitle,
    contactInfoHeading,
    contactInfoDescription,
    contactEmail,
    contactPhone,
    contactLocation,
    contactFormHeader,
    socialLinks,
  } = data;

  const [formData, setFormData] = useState<FormState>({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");
  const [submitMessage, setSubmitMessage] = useState("");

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
    setSubmitStatus("idle");
    setSubmitMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/contact/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSubmitStatus("success");
        setSubmitMessage("Message sent successfully. I'll get back to you soon.");
        setFormData({
          name: "",
          email: "",
          subject: "",
          message: ""
        });
      } else {
        setSubmitStatus("error");
        setSubmitMessage(data.message || "Unable to send your message right now. Please try again.");
      }
    } catch (err) {
      console.error("Submission failed:", err);
      setSubmitStatus("error");
      setSubmitMessage("Unable to send your message right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="pt-24 pb-8 md:pb-12 relative overflow-hidden bg-transparent text-[var(--text-main)] w-full"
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
            {contactSectionLabel}
          </motion.span>

          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-primary tracking-tight"
          >
            {contactHeading}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
            className="font-sans text-base sm:text-lg text-secondary max-w-2xl mx-auto leading-relaxed"
          >
            {contactSubtitle}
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
                {contactInfoHeading}
              </h3>
              <p className="font-sans text-sm sm:text-base text-secondary leading-relaxed">
                {contactInfoDescription}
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
              {socialLinks.email.enabled && (
                <a 
                  href={socialLinks.email.url}
                  className="flex items-center gap-4 p-4 rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] group hover:shadow-[6px_6px_0px_0px_#3b82f6] dark:hover:shadow-[6px_6px_0px_0px_#3b82f6] hover:border-[#3b82f6] dark:hover:border-[#3b82f6] transition-all duration-300"
                >
                  <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] text-secondary group-hover:text-[#FAF8F2] group-hover:bg-[#3b82f6] group-hover:border-[#3b82f6] transition-all duration-300">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-mono text-[10px] text-muted uppercase tracking-wider block font-bold">Email Me</span>
                    <span className="font-sans text-sm sm:text-base font-extrabold text-primary break-all">{contactEmail}</span>
                  </div>
                </a>
              )}

              {/* PHONE */}
              {socialLinks.phone.enabled && (
                <a 
                  href={socialLinks.phone.url}
                  className="flex items-center gap-4 p-4 rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] group hover:shadow-[6px_6px_0px_0px_#3b82f6] dark:hover:shadow-[6px_6px_0px_0px_#3b82f6] hover:border-[#3b82f6] dark:hover:border-[#3b82f6] transition-all duration-300"
                >
                  <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] text-secondary group-hover:text-[#FAF8F2] group-hover:bg-[#3b82f6] group-hover:border-[#3b82f6] transition-all duration-300">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-mono text-[10px] text-muted uppercase tracking-wider block font-bold">Call Me</span>
                    <span className="font-sans text-sm sm:text-base font-extrabold text-primary">{contactPhone}</span>
                  </div>
                </a>
              )}

              {/* LOCATION */}
              <div className="flex items-center gap-4 p-4 rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] group hover:shadow-[6px_6px_0px_0px_#3b82f6] dark:hover:shadow-[6px_6px_0px_0px_#3b82f6] hover:border-[#3b82f6] dark:hover:border-[#3b82f6] transition-all duration-300">
                <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] text-secondary group-hover:text-[#FAF8F2] group-hover:bg-[#3b82f6] group-hover:border-[#3b82f6] transition-all duration-300">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-mono text-[10px] text-muted uppercase tracking-wider block font-bold">Location</span>
                  <span className="font-sans text-sm sm:text-base font-extrabold text-primary">{contactLocation}</span>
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
                {socialLinks.linkedin.enabled && (
                  <a
                    href={socialLinks.linkedin.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center w-9 h-9 rounded-full border-2 border-[#151515] dark:border-[#2D2D35] bg-[#FAF8F2] dark:bg-[#232328] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] text-[#151515] dark:text-[#CCCCCC] hover:text-[#FAF8F2] dark:hover:text-[#F2EFE7] hover:bg-[#3b82f6] dark:hover:bg-[#3b82f6] hover:border-[#3b82f6] dark:hover:border-[#3b82f6] hover:-translate-y-0.5 transition-all duration-300"
                    aria-label="Sabarish M LinkedIn profile"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
                {socialLinks.github.enabled && (
                  <a
                    href={socialLinks.github.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center w-9 h-9 rounded-full border-2 border-[#151515] dark:border-[#2D2D35] bg-[#FAF8F2] dark:bg-[#232328] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] text-[#151515] dark:text-[#CCCCCC] hover:text-[#FAF8F2] dark:hover:text-[#F2EFE7] hover:bg-[#3b82f6] dark:hover:bg-[#3b82f6] hover:border-[#3b82f6] dark:hover:border-[#3b82f6] hover:-translate-y-0.5 transition-all duration-300"
                    aria-label="Sabarish M GitHub profile"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                )}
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
              <div className="font-mono text-[11px] text-[#55524E] dark:text-[#7E7F87] font-bold flex items-center gap-2 border-b-2 border-[#151515]/10 dark:border-slate-800/60 pb-3 relative z-10">
                <MessageSquare className="w-4 h-4 text-[#3b82f6]" />
                <span>{contactFormHeader}</span>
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

              {/* HONEYPOT FIELD FOR SPAM PROTECTION */}
              <input
                type="text"
                name="honeypot"
                value={formData.honeypot || ""}
                onChange={(e) => setFormData((prev) => ({ ...prev, honeypot: e.target.value }))}
                className="opacity-0 absolute -z-10 w-0 h-0"
                tabIndex={-1}
                autoComplete="off"
              />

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
                  ) : submitStatus === "success" ? (
                    <>
                      <span>Message Sent</span>
                    </>
                  ) : submitStatus === "error" ? (
                    <>
                      <span>Send Again</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              {/* SUBMISSION NOTIFICATION */}
              {submitStatus === "success" && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-green-500/10 border-2 border-green-500/40 rounded-xl font-sans text-xs text-green-600 dark:text-green-400"
                >
                  <p className="font-semibold">{submitMessage}</p>
                </motion.div>
              )}

              {submitStatus === "error" && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-red-500/10 border-2 border-red-500/40 rounded-xl font-sans text-xs text-red-600 dark:text-red-400"
                >
                  <p className="font-semibold">{submitMessage}</p>
                </motion.div>
              )}

            </motion.form>
          </div>

        </div>

      </div>
      
      <SectionDivider 
        sectionNumber={getSectionDivider(profileData?.sectionDividers, "contact").sectionNumber}
        sectionName={getSectionDivider(profileData?.sectionDividers, "contact").sectionName}
        centerText={getSectionDivider(profileData?.sectionDividers, "contact").centerText}
        rightText={getSectionDivider(profileData?.sectionDividers, "contact").rightText}
      />
    </section>
  );
}
