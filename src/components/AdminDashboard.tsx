import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowLeft, 
  LogOut,
  LayoutGrid,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Eye,
  EyeOff,
  Code2,
  Plus,
  X,
  Pencil,
  Trash2,
  GraduationCap,
  Github,
  Calendar,
  MapPin,
  Upload,
  FileText,
  Image,
  CheckCircle,
  Home
} from "lucide-react";
import { getSkillIconMeta, hexToRgba } from "../utils/skillIcons";
import { ProfileData, SectionDividers } from "../types";
import { DEFAULT_SECTION_DIVIDERS } from "../utils/sectionDividerDefaults";
import GlobalFooter from "./GlobalFooter";

// Helper function to get readable label for education level
const getEducationLevelLabel = (level: string): string => {
  const labels: Record<string, string> = {
    'PHD': 'Doctorate / Ph.D.',
    'PG': 'Postgraduate',
    'UG': 'Undergraduate',
    'DIPLOMA': 'Diploma',
    'HSC': 'Higher Secondary',
    'SSLC': 'Secondary School',
    'CERTIFICATION': 'Certification',
    'OTHER': 'Other'
  };
  return labels[level] || level;
};

// Backend API skill type
interface BackendSkill {
  _id: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  order: number;
  isVisible: boolean;
  createdAt: string;
  updatedAt: string;
}

// Backend API education type
interface BackendEducation {
  _id: string;
  level: "PHD" | "PG" | "UG" | "DIPLOMA" | "HSC" | "SSLC" | "CERTIFICATION" | "OTHER";
  degree: string;
  course?: string;
  institution: string;
  location: string;
  startYear: string;
  endYear: string;
  current: boolean;
  score?: string;
  description: string;
  order: number;
  isVisible: boolean;
  createdAt: string;
  updatedAt: string;
}

// Backend API project type
interface BackendProject {
  _id: string;
  title: string;
  description: string;
  image: string;
  technologies: string[];
  category: "Full Stack" | "Frontend" | "Backend" | "Mobile" | "AI / ML" | "Other";
  liveUrl?: string;
  githubUrl?: string;
  featured: boolean;
  order: number;
  isVisible: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Backend API certificate type
interface BackendCertificate {
  _id: string;
  title: string;
  issuer: string;
  issueDate: string;
  skills: string[];
  credentialUrl?: string;
  featured: boolean;
  category: "Development" | "Networking" | "Cybersecurity" | "Cloud" | "Database" | "AI / ML" | "Other";
  order: number;
  isVisible: boolean;
  createdAt?: string;
  updatedAt?: string;
  certificateUrl?: string;
  certificatePublicId?: string;
  certificateResourceType?: string;
  certificateFormat?: string;
}

// Backend API achievement type
interface BackendAchievement {
  _id: string;
  title: string;
  description: string;
  category: "Coding" | "Competition" | "Academic" | "Development" | "Recognition" | "Certification" | "Other";
  metric: string;
  date: string;
  link: string;
  order: number;
  isVisible: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Backend API experience type
interface BackendExperience {
  _id: string;
  company: string;
  role: string;
  employmentType: "Internship" | "Full-time" | "Part-time" | "Freelance" | "Contract" | "Other";
  location?: string;
  startDate: string;
  endDate?: string;
  currentlyWorking: boolean;
  description: string;
  technologies: string[];
  companyUrl?: string;
  order: number;
  isVisible: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// UI-facing skill type
interface SkillDetail {
  name: string;
  category: "languages" | "frontend" | "backend" | "databases" | "tools";
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  typeDescription: string;
}

// Category normalization function
function normalizeCategory(category: string): "languages" | "frontend" | "backend" | "databases" | "tools" {
  const normalized = category.toLowerCase().trim();
  if (normalized.includes("language")) return "languages";
  if (normalized.includes("frontend")) return "frontend";
  if (normalized.includes("backend")) return "backend";
  if (normalized.includes("database")) return "databases";
  if (normalized.includes("tool") || normalized.includes("git")) return "tools";
  return "tools";
}

// Transform backend skill to UI skill
function transformBackendSkill(backendSkill: BackendSkill): SkillDetail {
  const iconMeta = getSkillIconMeta(backendSkill.icon);
  return {
    name: backendSkill.name,
    category: normalizeCategory(backendSkill.category),
    icon: iconMeta.component,
    color: iconMeta.color,
    typeDescription: backendSkill.description,
  };
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'home' | 'skills' | 'education' | 'experience' | 'projects' | 'certificates' | 'achievements' | 'sectionDividers'>('home');
  const [skills, setSkills] = useState<BackendSkill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Profile state for Home tab
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  
  // Home modal states
  const [showEditHeroModal, setShowEditHeroModal] = useState(false);
  const [showEditAboutModal, setShowEditAboutModal] = useState(false);
  const [showEditContactModal, setShowEditContactModal] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSaveError, setProfileSaveError] = useState<string | null>(null);
  const [profileSuccessMessage, setProfileSuccessMessage] = useState<string | null>(null);
  
  // Hero form state
  const [heroFormData, setHeroFormData] = useState({
    greeting: '',
    name: '',
    title: '',
    tagline: '',
    contactButtonText: '',
    cvButtonText: '',
    cvUrl: '',
    profilePhotoUrl: '',
    heroStatus: '',
    heroChapter: '',
    heroWatermark: '',
    socialLinks: {
      linkedin: { url: '', enabled: true },
      email: { url: '', enabled: true },
      github: { url: '', enabled: true },
      phone: { url: '', enabled: true },
    }
  });
  
  // About form state
  const [aboutFormData, setAboutFormData] = useState({
    aboutSectionLabel: '',
    aboutHeading: '',
    aboutParagraphs: [''],
    aboutHighlights: [{ label: '', value: '' }],
    aboutCardTitle: '',
    aboutCardSubtitle: '',
    aboutEducation: '',
    aboutLocation: '',
    aboutCurrentFocus: '',
    aboutCodeBlock: '',
  });
  
  // Contact form state
  const [contactFormData, setContactFormData] = useState({
    contactSectionLabel: '',
    contactHeading: '',
    contactSubtitle: '',
    contactInfoHeading: '',
    contactInfoDescription: '',
    contactEmail: '',
    contactPhone: '',
    contactLocation: '',
    contactFormHeader: '',
  });

  // Section dividers form state
  const [sectionDividersFormData, setSectionDividersFormData] = useState<SectionDividers>(DEFAULT_SECTION_DIVIDERS);

  // Profile photo upload state
  const [selectedProfileFile, setSelectedProfileFile] = useState<File | null>(null);
  const [profilePhotoPreviewUrl, setProfilePhotoPreviewUrl] = useState<string | null>(null);
  const [profilePhotoUploadError, setProfilePhotoUploadError] = useState<string | null>(null);
  const [isUploadingProfilePhoto, setIsUploadingProfilePhoto] = useState(false);

  // CV upload state
  const [selectedCvFile, setSelectedCvFile] = useState<File | null>(null);
  const [cvUploadError, setCvUploadError] = useState<string | null>(null);
  const [isUploadingCv, setIsUploadingCv] = useState(false);

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (profilePhotoPreviewUrl) {
        URL.revokeObjectURL(profilePhotoPreviewUrl);
      }
    };
  }, [profilePhotoPreviewUrl]);
  
  // Education state
  const [education, setEducation] = useState<BackendEducation[]>([]);
  const [isEducationLoading, setIsEducationLoading] = useState(true);
  const [educationError, setEducationError] = useState<string | null>(null);
  
  // Projects state
  const [projects, setProjects] = useState<BackendProject[]>([]);
  const [isProjectsLoading, setIsProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState<string | null>(null);
  
  // Certificates state
  const [certificates, setCertificates] = useState<BackendCertificate[]>([]);
  const [isCertificatesLoading, setIsCertificatesLoading] = useState(true);
  const [certificatesError, setCertificatesError] = useState<string | null>(null);
  
  // Add Certificate form state
  const [showAddCertificateForm, setShowAddCertificateForm] = useState(false);
  const [certificateFormData, setCertificateFormData] = useState({
    title: '',
    issuer: '',
    issueDate: '',
    category: '' as '' | 'Development' | 'Networking' | 'Cybersecurity' | 'Cloud' | 'Database' | 'AI / ML' | 'Other',
    skills: '',
    credentialUrl: '',
    featured: false,
    order: 0,
    isVisible: true
  });
  const [isCertificateSubmitting, setIsCertificateSubmitting] = useState(false);
  const [certificateFormError, setCertificateFormError] = useState<string | null>(null);
  const [certificateSuccessMessage, setCertificateSuccessMessage] = useState<string | null>(null);
  const [selectedCertificateFile, setSelectedCertificateFile] = useState<File | null>(null);
  const [certificatePreviewUrl, setCertificatePreviewUrl] = useState<string | null>(null);
  const [certificateUploadError, setCertificateUploadError] = useState<string | null>(null);
  const [isUploadingCertificate, setIsUploadingCertificate] = useState(false);
  
  // Edit Certificate form state
  const [editingCertificateId, setEditingCertificateId] = useState<string | null>(null);
  const [editCertificateFormData, setEditCertificateFormData] = useState({
    title: '',
    issuer: '',
    issueDate: '',
    category: '' as '' | 'Development' | 'Networking' | 'Cybersecurity' | 'Cloud' | 'Database' | 'AI / ML' | 'Other',
    skills: '',
    credentialUrl: '',
    featured: false,
    order: 0,
    isVisible: true
  });
  const [isEditCertificateSubmitting, setIsEditCertificateSubmitting] = useState(false);
  const [editCertificateFormError, setEditCertificateFormError] = useState<string | null>(null);
  const [editCertificateSuccessMessage, setEditCertificateSuccessMessage] = useState<string | null>(null);
  
  // Certificate visibility toggle state
  const [certificateVisibilityLoading, setCertificateVisibilityLoading] = useState<string | null>(null);
  const [certificateVisibilityError, setCertificateVisibilityError] = useState<string | null>(null);
  const [certificateVisibilitySuccessMessage, setCertificateVisibilitySuccessMessage] = useState<string | null>(null);
  
  // Achievements state
  const [achievements, setAchievements] = useState<BackendAchievement[]>([]);
  const [isAchievementsLoading, setIsAchievementsLoading] = useState(true);
  const [achievementsError, setAchievementsError] = useState<string | null>(null);
  
  // Add Achievement form state
  const [showAddAchievementForm, setShowAddAchievementForm] = useState(false);
  const [achievementFormData, setAchievementFormData] = useState({
    title: '',
    description: '',
    category: 'Coding' as "Coding" | "Competition" | "Academic" | "Development" | "Recognition" | "Certification" | "Other",
    metric: '',
    date: '',
    link: '',
    order: 0,
    isVisible: true
  });
  const [isAchievementSubmitting, setIsAchievementSubmitting] = useState(false);
  const [achievementFormError, setAchievementFormError] = useState<string | null>(null);
  const [achievementSuccessMessage, setAchievementSuccessMessage] = useState<string | null>(null);
  
  // Edit Achievement form state
  const [editingAchievementId, setEditingAchievementId] = useState<string | null>(null);
  const [editAchievementFormData, setEditAchievementFormData] = useState({
    title: '',
    description: '',
    category: 'Coding' as "Coding" | "Competition" | "Academic" | "Development" | "Recognition" | "Certification" | "Other",
    metric: '',
    date: '',
    link: '',
    order: 0,
    isVisible: true
  });
  const [isEditAchievementSubmitting, setIsEditAchievementSubmitting] = useState(false);
  const [editAchievementFormError, setEditAchievementFormError] = useState<string | null>(null);
  const [editAchievementSuccessMessage, setEditAchievementSuccessMessage] = useState<string | null>(null);
  
  // Achievement visibility toggle state
  const [achievementVisibilityLoading, setAchievementVisibilityLoading] = useState<string | null>(null);
  const [achievementVisibilityError, setAchievementVisibilityError] = useState<string | null>(null);
  const [achievementVisibilitySuccessMessage, setAchievementVisibilitySuccessMessage] = useState<string | null>(null);
  
  // Achievement delete state
  const [deletingAchievementId, setDeletingAchievementId] = useState<string | null>(null);
  const [achievementDeleteError, setAchievementDeleteError] = useState<string | null>(null);
  const [achievementDeleteSuccessMessage, setAchievementDeleteSuccessMessage] = useState<string | null>(null);
  
  // Certificate delete state
  const [deletingCertificateId, setDeletingCertificateId] = useState<string | null>(null);
  const [certificateDeleteError, setCertificateDeleteError] = useState<string | null>(null);
  const [certificateDeleteSuccessMessage, setCertificateDeleteSuccessMessage] = useState<string | null>(null);
  
  // Experience state
  const [experiences, setExperiences] = useState<BackendExperience[]>([]);
  const [isExperiencesLoading, setIsExperiencesLoading] = useState(true);
  const [experiencesError, setExperiencesError] = useState<string | null>(null);
  
  // Add Experience form state
  const [showAddExperienceForm, setShowAddExperienceForm] = useState(false);
  const [experienceFormData, setExperienceFormData] = useState({
    company: '',
    role: '',
    employmentType: '' as '' | 'Internship' | 'Full-time' | 'Part-time' | 'Freelance' | 'Contract' | 'Other',
    location: '',
    startDate: '',
    endDate: '',
    currentlyWorking: false,
    description: '',
    technologies: '',
    companyUrl: '',
    order: 0,
    isVisible: true
  });
  const [isExperienceSubmitting, setIsExperienceSubmitting] = useState(false);
  const [experienceFormError, setExperienceFormError] = useState<string | null>(null);
  const [experienceSuccessMessage, setExperienceSuccessMessage] = useState<string | null>(null);
  
  // Edit Experience form state
  const [editingExperienceId, setEditingExperienceId] = useState<string | null>(null);
  const [editExperienceFormData, setEditExperienceFormData] = useState({
    company: '',
    role: '',
    employmentType: '' as '' | 'Internship' | 'Full-time' | 'Part-time' | 'Freelance' | 'Contract' | 'Other',
    location: '',
    startDate: '',
    endDate: '',
    currentlyWorking: false,
    description: '',
    technologies: '',
    companyUrl: '',
    order: 0,
    isVisible: true
  });
  const [isEditExperienceSubmitting, setIsEditExperienceSubmitting] = useState(false);
  const [editExperienceFormError, setEditExperienceFormError] = useState<string | null>(null);
  const [editExperienceSuccessMessage, setEditExperienceSuccessMessage] = useState<string | null>(null);
  
  // Experience visibility toggle state
  const [experienceVisibilityLoading, setExperienceVisibilityLoading] = useState<string | null>(null);
  const [experienceVisibilityError, setExperienceVisibilityError] = useState<string | null>(null);
  const [experienceVisibilitySuccessMessage, setExperienceVisibilitySuccessMessage] = useState<string | null>(null);
  
  // Experience delete state
  const [deletingExperienceId, setDeletingExperienceId] = useState<string | null>(null);
  const [experienceDeleteError, setExperienceDeleteError] = useState<string | null>(null);
  const [experienceDeleteSuccessMessage, setExperienceDeleteSuccessMessage] = useState<string | null>(null);
  
  // Add Project form state
  const [showAddProjectForm, setShowAddProjectForm] = useState(false);
  const [projectFormData, setProjectFormData] = useState({
    title: '',
    category: '' as '' | 'Full Stack' | 'Frontend' | 'Backend' | 'Mobile' | 'AI / ML' | 'Other',
    description: '',
    image: '',
    technologies: '',
    liveUrl: '',
    githubUrl: '',
    featured: false,
    order: 0,
    isVisible: true
  });
  const [isProjectSubmitting, setIsProjectSubmitting] = useState(false);
  const [projectFormError, setProjectFormError] = useState<string | null>(null);
  const [projectSuccessMessage, setProjectSuccessMessage] = useState<string | null>(null);
  const [imagePreviewError, setImagePreviewError] = useState(false);
  
  // Add Project image upload state
  const [projectImageSource, setProjectImageSource] = useState<'upload' | 'url'>('upload');
  const [selectedProjectFile, setSelectedProjectFile] = useState<File | null>(null);
  const [projectLocalPreviewUrl, setProjectLocalPreviewUrl] = useState<string | null>(null);
  const [projectUploadError, setProjectUploadError] = useState<string | null>(null);
  const [isUploadingProjectImage, setIsUploadingProjectImage] = useState(false);
  
  // Edit Project form state
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editProjectFormData, setEditProjectFormData] = useState({
    title: '',
    category: '' as '' | 'Full Stack' | 'Frontend' | 'Backend' | 'Mobile' | 'AI / ML' | 'Other',
    description: '',
    image: '',
    technologies: '',
    liveUrl: '',
    githubUrl: '',
    featured: false,
    order: 0,
    isVisible: true
  });
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [editProjectFormError, setEditProjectFormError] = useState<string | null>(null);
  const [editProjectSuccessMessage, setEditProjectSuccessMessage] = useState<string | null>(null);
  const [editImagePreviewError, setEditImagePreviewError] = useState(false);
  
  // Edit Project image upload state
  const [editProjectImageSource, setEditProjectImageSource] = useState<'upload' | 'url'>('url');
  const [selectedEditProjectFile, setSelectedEditProjectFile] = useState<File | null>(null);
  const [editProjectLocalPreviewUrl, setEditProjectLocalPreviewUrl] = useState<string | null>(null);
  const [editProjectUploadError, setEditProjectUploadError] = useState<string | null>(null);
  const [isUploadingEditProjectImage, setIsUploadingEditProjectImage] = useState(false);
  const [togglingProjectId, setTogglingProjectId] = useState<string | null>(null);
  const [projectVisibilitySuccessMessage, setProjectVisibilitySuccessMessage] = useState<string | null>(null);
  const [deleteProjectTarget, setDeleteProjectTarget] = useState<BackendProject | null>(null);
  const [isDeletingProject, setIsDeletingProject] = useState(false);
  
  // Add Education form state
  const [showAddEducationForm, setShowAddEducationForm] = useState(false);
  const [educationFormData, setEducationFormData] = useState({
    level: '' as '' | 'PHD' | 'PG' | 'UG' | 'DIPLOMA' | 'HSC' | 'SSLC' | 'CERTIFICATION' | 'OTHER',
    degree: '',
    course: '',
    institution: '',
    location: '',
    startYear: '',
    endYear: '',
    current: false,
    score: '',
    description: '',
    order: 0,
    isVisible: true
  });
  const [isEducationSubmitting, setIsEducationSubmitting] = useState(false);
  const [educationFormError, setEducationFormError] = useState<string | null>(null);
  const [educationSuccessMessage, setEducationSuccessMessage] = useState<string | null>(null);
  
  // Edit Education form state
  const [editingEducationId, setEditingEducationId] = useState<string | null>(null);
  const [editEducationFormData, setEditEducationFormData] = useState({
    level: '' as '' | 'PHD' | 'PG' | 'UG' | 'DIPLOMA' | 'HSC' | 'SSLC' | 'CERTIFICATION' | 'OTHER',
    degree: '',
    course: '',
    institution: '',
    location: '',
    startYear: '',
    endYear: '',
    current: false,
    score: '',
    description: '',
    order: 0,
    isVisible: true
  });
  const [isEditingEducation, setIsEditingEducation] = useState(false);
  const [editEducationFormError, setEditEducationFormError] = useState<string | null>(null);
  const [editEducationSuccessMessage, setEditEducationSuccessMessage] = useState<string | null>(null);
  
  // Education visibility toggle state
  const [togglingEducationId, setTogglingEducationId] = useState<string | null>(null);
  const [educationVisibilityError, setEducationVisibilityError] = useState<string | null>(null);
  const [educationVisibilitySuccessMessage, setEducationVisibilitySuccessMessage] = useState<string | null>(null);
  
  // Education delete state
  const [deletingEducationId, setDeletingEducationId] = useState<string | null>(null);
  const [isDeletingEducation, setIsDeletingEducation] = useState(false);
  const [educationDeleteError, setEducationDeleteError] = useState<string | null>(null);
  const [educationDeleteSuccessMessage, setEducationDeleteSuccessMessage] = useState<string | null>(null);
  
  // Add Skill form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Languages',
    description: '',
    icon: '',
    order: 0,
    isVisible: true
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Edit Skill form state
  const [showEditSkillForm, setShowEditSkillForm] = useState(false);
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    category: 'Languages',
    description: '',
    icon: '',
    order: 0,
    isVisible: true
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editFormError, setEditFormError] = useState<string | null>(null);
  const [editSuccessMessage, setEditSuccessMessage] = useState<string | null>(null);

  // Delete Skill state
  const [deletingSkillId, setDeletingSkillId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteSuccessMessage, setDeleteSuccessMessage] = useState<string | null>(null);

  // Visibility toggle state
  const [togglingSkillId, setTogglingSkillId] = useState<string | null>(null);
  const [visibilityError, setVisibilityError] = useState<string | null>(null);
  const [visibilitySuccessMessage, setVisibilitySuccessMessage] = useState<string | null>(null);

  const handleViewPortfolio = (e: React.MouseEvent) => {
    e.preventDefault();
    window.history.pushState(null, "", "/");
    window.dispatchEvent(new Event("pushstate"));
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 50);
  };

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    sessionStorage.removeItem('portfolio-admin-token');
    window.history.pushState(null, "", "/admin/login");
    window.dispatchEvent(new Event("pushstate"));
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' 
        ? (e.target as HTMLInputElement).checked 
        : type === 'number' 
          ? Number(value) 
          : value
    }));
  };

  const handleEditFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' 
        ? (e.target as HTMLInputElement).checked 
        : type === 'number' 
          ? Number(value) 
          : value
    }));
  };

  const handleEducationFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setEducationFormData(prev => {
      const updated = {
        ...prev,
        [name]: type === 'checkbox' 
          ? (e.target as HTMLInputElement).checked 
          : type === 'number' 
            ? Number(value) 
            : value
      };

      // Handle Current checkbox behavior
      if (name === 'current' && (e.target as HTMLInputElement).checked) {
        updated.endYear = 'Present';
      }

      return updated;
    });
  };

  const handleProjectFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setProjectFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' 
        ? (e.target as HTMLInputElement).checked 
        : type === 'number' 
          ? Number(value) 
          : value
    }));

    // Reset image preview error when image field changes
    if (name === 'image') {
      setImagePreviewError(false);
    }
  };

  // Upload project image to Cloudinary
  const uploadProjectImageToCloudinary = async (file: File): Promise<string> => {
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      throw new Error('Authentication required');
    }

    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch('/api/projects/upload-image', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    if (response.status === 401) {
      sessionStorage.removeItem('portfolio-admin-token');
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      throw new Error('Authentication failed');
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || 'Unable to upload image. Please try again.');
    }

    const data = await response.json();
    if (data.success && data.imageUrl) {
      return data.imageUrl;
    } else {
      throw new Error('Invalid response from server');
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setProjectFormError(null);
    setProjectSuccessMessage(null);
    setProjectUploadError(null);

    // Client validation
    if (!projectFormData.title.trim()) {
      setProjectFormError('Title is required');
      return;
    }
    if (!projectFormData.category || projectFormData.category === '') {
      setProjectFormError('Please select a project category');
      return;
    }
    if (!['Full Stack', 'Frontend', 'Backend', 'Mobile', 'AI / ML', 'Other'].includes(projectFormData.category)) {
      setProjectFormError('Category is required');
      return;
    }
    if (!projectFormData.description.trim()) {
      setProjectFormError('Description is required');
      return;
    }

    // Validate image based on source
    let finalImageUrl = projectFormData.image;
    if (projectImageSource === 'upload') {
      if (!selectedProjectFile) {
        setProjectFormError('Please select an image to upload.');
        return;
      }
    } else {
      if (!projectFormData.image.trim()) {
        setProjectFormError('Image URL or path is required');
        return;
      }
    }

    // Convert technologies string to array
    const technologiesArray = projectFormData.technologies
      .split(',')
      .map(tech => tech.trim())
      .filter(tech => tech.length > 0);

    if (technologiesArray.length === 0) {
      setProjectFormError('At least one technology is required');
      return;
    }

    // Validate optional URLs
    if (projectFormData.liveUrl && !projectFormData.liveUrl.startsWith('http://') && !projectFormData.liveUrl.startsWith('https://')) {
      setProjectFormError('Live Demo URL must start with http:// or https://');
      return;
    }
    if (projectFormData.githubUrl && !projectFormData.githubUrl.startsWith('http://') && !projectFormData.githubUrl.startsWith('https://')) {
      setProjectFormError('GitHub URL must start with http:// or https://');
      return;
    }

    if (!isFinite(projectFormData.order)) {
      setProjectFormError('Order must be a valid number');
      return;
    }

    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    try {
      setIsProjectSubmitting(true);

      // Upload image if in upload mode
      if (projectImageSource === 'upload' && selectedProjectFile) {
        setIsUploadingProjectImage(true);
        try {
          finalImageUrl = await uploadProjectImageToCloudinary(selectedProjectFile);
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : 'Unable to upload image. Please try again.';
          setProjectFormError(errorMessage);
          setIsUploadingProjectImage(false);
          setIsProjectSubmitting(false);
          return;
        }
        setIsUploadingProjectImage(false);
      }

      const numericOrder = Number(projectFormData.order);
      if (!Number.isFinite(numericOrder)) {
        setProjectFormError('Order must be a valid number');
        setIsProjectSubmitting(false);
        return;
      }

      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: projectFormData.title,
          description: projectFormData.description,
          image: finalImageUrl,
          technologies: technologiesArray,
          category: projectFormData.category,
          liveUrl: projectFormData.liveUrl || '',
          githubUrl: projectFormData.githubUrl || '',
          featured: projectFormData.featured,
          order: numericOrder,
          isVisible: projectFormData.isVisible
        })
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || 'Failed to add project');
      }

      const data = await response.json();
      if (data.success && data.project) {
        setProjects(prev => [...prev, data.project].sort((a, b) => a.order - b.order));
        setProjectSuccessMessage('Project added successfully');
        setTimeout(() => {
          setProjectSuccessMessage(null);
        }, 2000);
        setShowAddProjectForm(false);
        setProjectFormData({
          title: '',
          category: '',
          description: '',
          image: '',
          technologies: '',
          liveUrl: '',
          githubUrl: '',
          featured: false,
          order: 0,
          isVisible: true
        });
        setImagePreviewError(false);
        
        // Clean up upload state
        setSelectedProjectFile(null);
        if (projectLocalPreviewUrl) {
          URL.revokeObjectURL(projectLocalPreviewUrl);
          setProjectLocalPreviewUrl(null);
        }
        setProjectUploadError(null);
        setProjectImageSource('upload');
      } else {
        throw new Error(data?.message || 'Invalid response from server');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unable to add project. Please try again.';
      setProjectFormError(errorMessage);
    } finally {
      setIsProjectSubmitting(false);
    }
  };

  // Edit Project handlers
  const handleEditProjectFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setEditProjectFormData(prev => {
      const updated = {
        ...prev,
        [name]: type === 'checkbox' 
          ? (e.target as HTMLInputElement).checked 
          : type === 'number' 
            ? Number(value) 
            : value
      };
      return updated;
    });
  };

  const handleEditProjectClick = (project: BackendProject) => {
    setDeleteProjectTarget(null);
    setEditingProjectId(project._id);
    setEditProjectFormData({
      title: project.title,
      category: project.category,
      description: project.description,
      image: project.image,
      technologies: project.technologies.join(', '),
      liveUrl: project.liveUrl || '',
      githubUrl: project.githubUrl || '',
      featured: project.featured,
      order: project.order,
      isVisible: project.isVisible
    });
    setEditProjectFormError(null);
    setEditProjectSuccessMessage(null);
    setEditImagePreviewError(false);
    
    // Set image source based on existing image
    // If image starts with http://, https://, or /projects/, default to URL mode
    if (project.image && (project.image.startsWith('http://') || project.image.startsWith('https://') || project.image.startsWith('/projects/'))) {
      setEditProjectImageSource('url');
    } else {
      setEditProjectImageSource('url'); // Default to URL for safety
    }
    
    // Clear upload state
    setSelectedEditProjectFile(null);
    if (editProjectLocalPreviewUrl) {
      URL.revokeObjectURL(editProjectLocalPreviewUrl);
      setEditProjectLocalPreviewUrl(null);
    }
    setEditProjectUploadError(null);
  };

  const handleCancelEditProject = () => {
    setEditingProjectId(null);
    setEditProjectFormData({
      title: '',
      category: '',
      description: '',
      image: '',
      technologies: '',
      liveUrl: '',
      githubUrl: '',
      featured: false,
      order: 0,
      isVisible: true
    });
    setEditProjectFormError(null);
    setEditProjectSuccessMessage(null);
    setEditImagePreviewError(false);
    
    // Clean up upload state
    setSelectedEditProjectFile(null);
    if (editProjectLocalPreviewUrl) {
      URL.revokeObjectURL(editProjectLocalPreviewUrl);
      setEditProjectLocalPreviewUrl(null);
    }
    setEditProjectUploadError(null);
    setEditProjectImageSource('url');
  };

  const handleEditProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditProjectFormError(null);
    setEditProjectSuccessMessage(null);
    setEditProjectUploadError(null);

    // Client validation
    if (!editProjectFormData.title || editProjectFormData.title.trim() === '') {
      setEditProjectFormError('Title is required');
      return;
    }
    if (!editProjectFormData.category || editProjectFormData.category === '') {
      setEditProjectFormError('Please select a category');
      return;
    }
    if (!editProjectFormData.description || editProjectFormData.description.trim() === '') {
      setEditProjectFormError('Description is required');
      return;
    }

    // Validate image based on source
    let finalImageUrl = editProjectFormData.image;
    if (editProjectImageSource === 'upload') {
      if (!selectedEditProjectFile) {
        setEditProjectFormError('Please select an image to upload.');
        return;
      }
    } else {
      if (!editProjectFormData.image || editProjectFormData.image.trim() === '') {
        setEditProjectFormError('Image is required');
        return;
      }
    }

    // Convert technologies string to array
    const technologiesArray = editProjectFormData.technologies
      .split(',')
      .map(tech => tech.trim())
      .filter(tech => tech.length > 0);

    if (technologiesArray.length === 0) {
      setEditProjectFormError('At least one technology is required');
      return;
    }

    // Validate URLs
    if (editProjectFormData.liveUrl && !editProjectFormData.liveUrl.startsWith('http://') && !editProjectFormData.liveUrl.startsWith('https://')) {
      setEditProjectFormError('Live URL must start with http:// or https://');
      return;
    }
    if (editProjectFormData.githubUrl && !editProjectFormData.githubUrl.startsWith('http://') && !editProjectFormData.githubUrl.startsWith('https://')) {
      setEditProjectFormError('GitHub URL must start with http:// or https://');
      return;
    }

    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    try {
      setIsEditingProject(true);

      // Upload image if in upload mode
      if (editProjectImageSource === 'upload' && selectedEditProjectFile) {
        setIsUploadingEditProjectImage(true);
        try {
          finalImageUrl = await uploadProjectImageToCloudinary(selectedEditProjectFile);
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : 'Unable to upload image. Please try again.';
          setEditProjectFormError(errorMessage);
          setIsUploadingEditProjectImage(false);
          setIsEditingProject(false);
          return;
        }
        setIsUploadingEditProjectImage(false);
      }

      const numericOrder = Number(editProjectFormData.order);
      if (!Number.isFinite(numericOrder)) {
        setEditProjectFormError('Order must be a valid number');
        setIsEditingProject(false);
        return;
      }

      const response = await fetch(`/api/projects/${editingProjectId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: editProjectFormData.title,
          description: editProjectFormData.description,
          image: finalImageUrl,
          technologies: technologiesArray,
          category: editProjectFormData.category,
          liveUrl: editProjectFormData.liveUrl || '',
          githubUrl: editProjectFormData.githubUrl || '',
          featured: editProjectFormData.featured,
          order: numericOrder,
          isVisible: editProjectFormData.isVisible
        })
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || 'Failed to update project');
      }

      const data = await response.json();
      if (data.success && data.project) {
        setProjects(prev => [...prev.map(p => p._id === data.project._id ? data.project : p)].sort((a, b) => a.order - b.order));
        setEditProjectSuccessMessage('Project updated successfully');
        setTimeout(() => {
          setEditProjectSuccessMessage(null);
          setEditingProjectId(null);
        }, 2000);
        setEditProjectFormData({
          title: '',
          category: '',
          description: '',
          image: '',
          technologies: '',
          liveUrl: '',
          githubUrl: '',
          featured: false,
          order: 0,
          isVisible: true
        });
        setEditImagePreviewError(false);
      } else {
        throw new Error(data?.message || 'Invalid response from server');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unable to update project. Please try again.';
      setEditProjectFormError(errorMessage);
    } finally {
      setIsEditingProject(false);
    }
  };

  // Project visibility toggle
  const handleProjectVisibilityToggle = async (project: BackendProject) => {
    setEditingProjectId(null);
    setDeleteProjectTarget(null);
    setProjectVisibilitySuccessMessage(null);

    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    setTogglingProjectId(project._id);

    try {
      const response = await fetch(`/api/projects/${project._id}/visibility`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to toggle project visibility');
      }

      const data = await response.json();
      if (data.success && data.project) {
        setProjects(prev => prev.map(p => p._id === project._id ? data.project : p));
        setProjectVisibilitySuccessMessage(
          data.project.isVisible 
            ? 'Project shown on public portfolio' 
            : 'Project hidden from public portfolio'
        );
        setTimeout(() => {
          setProjectVisibilitySuccessMessage(null);
        }, 2000);
      }
    } catch (err) {
      console.error('Error toggling project visibility:', err);
    } finally {
      setTogglingProjectId(null);
    }
  };

  // Project delete handlers
  const handleDeleteProjectClick = (project: BackendProject) => {
    setEditingProjectId(null);
    setDeleteProjectTarget(project);
  };

  const handleCancelDeleteProject = () => {
    setDeleteProjectTarget(null);
  };

  const handleConfirmDeleteProject = async () => {
    if (!deleteProjectTarget) return;

    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    setIsDeletingProject(true);

    try {
      const response = await fetch(`/api/projects/${deleteProjectTarget._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to delete project');
      }

      const data = await response.json();
      if (data.success) {
        setProjects(prev => prev.filter(p => p._id !== deleteProjectTarget._id));
        setProjectSuccessMessage('Project deleted successfully');
        setTimeout(() => {
          setProjectSuccessMessage(null);
        }, 2000);
        setDeleteProjectTarget(null);
      }
    } catch (err) {
      console.error('Error deleting project:', err);
    } finally {
      setIsDeletingProject(false);
    }
  };


  const handleEditEducationFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setEditEducationFormData(prev => {
      const updated = {
        ...prev,
        [name]: type === 'checkbox' 
          ? (e.target as HTMLInputElement).checked 
          : type === 'number' 
            ? Number(value) 
            : value
      };

      // Handle Current checkbox behavior
      if (name === 'current' && (e.target as HTMLInputElement).checked) {
        updated.endYear = 'Present';
      }

      return updated;
    });
  };

  const handleEditClick = (skill: BackendSkill) => {
    setShowAddForm(false); // Close Add Skill modal if open
    setShowAddEducationForm(false); // Close Add Education modal if open
    setShowAddProjectForm(false); // Close Add Project modal if open
    setShowAddCertificateForm(false); // Close Add Certificate modal if open
    setEditingEducationId(null); // Close Edit Education modal if open
    setEditingProjectId(null); // Close Edit Project modal if open
    setDeletingSkillId(null); // Close delete confirmation if open
    setDeletingEducationId(null); // Close Education delete confirmation if open
    setDeleteProjectTarget(null); // Close Project delete confirmation if open
    setEditingSkillId(skill._id);
    setEditFormData({
      name: skill.name,
      category: skill.category,
      description: skill.description,
      icon: skill.icon,
      order: skill.order,
      isVisible: skill.isVisible
    });
    setEditFormError(null);
    setEditSuccessMessage(null);
    setShowEditSkillForm(true);
  };

  const handleCancelEdit = () => {
    setEditingSkillId(null);
    setShowEditSkillForm(false);
    setEditFormData({
      name: '',
      category: 'Languages',
      description: '',
      icon: '',
      order: 0,
      isVisible: true
    });
    setEditFormError(null);
    setEditSuccessMessage(null);
  };

  const handleDeleteClick = (skill: BackendSkill) => {
    setEditingSkillId(null); // Close edit mode if open
    setDeletingSkillId(skill._id);
    setDeleteError(null);
    setDeleteSuccessMessage(null);
  };

  const handleVisibilityToggle = async (skill: BackendSkill) => {
    setEditingSkillId(null); // Close edit mode if open
    setDeletingSkillId(null); // Close delete confirmation if open
    setVisibilityError(null);
    setVisibilitySuccessMessage(null);

    // Check for token
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    setTogglingSkillId(skill._id);

    try {
      const response = await fetch(`/api/skills/${skill._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isVisible: !skill.isVisible })
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || 'Failed to update skill visibility');
      }

      const data = await response.json();
      if (data.success && data.skill) {
        setSkills(prev => prev.map(s => 
          s._id === skill._id ? data.skill : s
        ));
        setVisibilitySuccessMessage(
          data.skill.isVisible 
            ? 'Skill visible on public portfolio' 
            : 'Skill hidden from public portfolio'
        );
        setTimeout(() => {
          setVisibilitySuccessMessage(null);
        }, 2000);
      } else {
        throw new Error(data?.message || 'Invalid response from server');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unable to update skill visibility. Please try again.';
      setVisibilityError(errorMessage);
    } finally {
      setTogglingSkillId(null);
    }
  };

  const handleCancelDelete = () => {
    setDeletingSkillId(null);
    setDeleteError(null);
    setDeleteSuccessMessage(null);
  };

  const handleConfirmDelete = async () => {
    setDeleteError(null);
    setDeleteSuccessMessage(null);

    // Check for token
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    setIsDeleting(true);

    try {
      const response = await fetch(`/api/skills/${deletingSkillId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || 'Failed to delete skill');
      }

      const data = await response.json();
      if (data.success) {
        setSkills(prev => prev.filter(skill => skill._id !== deletingSkillId));
        setDeleteSuccessMessage('Skill deleted successfully');
        setDeletingSkillId(null);
        setTimeout(() => {
          setDeleteSuccessMessage(null);
        }, 2000);
      } else {
        throw new Error(data?.message || 'Invalid response from server');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unable to delete skill. Please try again.';
      setDeleteError(errorMessage);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleUpdateSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditFormError(null);
    setEditSuccessMessage(null);

    // Client validation
    if (!editFormData.name.trim()) {
      setEditFormError('Name is required');
      return;
    }
    if (!editFormData.category.trim()) {
      setEditFormError('Category is required');
      return;
    }
    if (!editFormData.description.trim()) {
      setEditFormError('Description is required');
      return;
    }
    if (!editFormData.icon.trim()) {
      setEditFormError('Icon is required');
      return;
    }
    if (!isFinite(editFormData.order)) {
      setEditFormError('Order must be a valid number');
      return;
    }

    // Check for token
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    setIsEditing(true);

    try {
      // Convert order to number explicitly
      const numericOrder = Number(editFormData.order);
      
      // Validate numeric order
      if (!Number.isFinite(numericOrder)) {
        setEditFormError('Order must be a valid number');
        setIsEditing(false);
        return;
      }

      // Build request body with explicit number type for order
      const requestBody = {
        name: editFormData.name.trim(),
        category: editFormData.category,
        description: editFormData.description.trim(),
        icon: editFormData.icon.trim(),
        order: numericOrder,
        isVisible: editFormData.isVisible
      };

      const response = await fetch(`/api/skills/${editingSkillId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestBody)
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || 'Failed to update skill');
      }

      const data = await response.json();
      if (data.success && data.skill) {
        setSkills(prev => prev.map(skill => 
          skill._id === editingSkillId ? data.skill : skill
        ));
        setEditSuccessMessage('Skill updated successfully');
        setEditingSkillId(null);
        setShowEditSkillForm(false);
        setEditFormData({
          name: '',
          category: 'Languages',
          description: '',
          icon: '',
          order: 0,
          isVisible: true
        });
        setTimeout(() => {
          setEditSuccessMessage(null);
        }, 2000);
      } else {
        throw new Error(data?.message || 'Invalid response from server');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unable to update skill. Please try again.';
      setEditFormError(errorMessage);
    } finally {
      setIsEditing(false);
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    // Client validation
    if (!formData.name.trim()) {
      setFormError('Name is required');
      return;
    }
    if (!formData.category.trim()) {
      setFormError('Category is required');
      return;
    }
    if (!formData.description.trim()) {
      setFormError('Description is required');
      return;
    }
    if (!formData.icon.trim()) {
      setFormError('Icon is required');
      return;
    }
    if (!isFinite(formData.order)) {
      setFormError('Order must be a valid number');
      return;
    }

    // Check for token
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, "", "/admin/login");
      window.dispatchEvent(new Event("pushstate"));
      return;
    }

    setIsSubmitting(true);

    try {
      // Convert order to number explicitly
      const numericOrder = Number(formData.order);
      
      // Validate numeric order
      if (!Number.isFinite(numericOrder)) {
        setFormError('Order must be a valid number');
        setIsSubmitting(false);
        return;
      }

      // Build request body with explicit number type for order
      const requestBody = {
        name: formData.name.trim(),
        category: formData.category,
        description: formData.description.trim(),
        icon: formData.icon.trim(),
        order: numericOrder,
        isVisible: formData.isVisible
      };


      const response = await fetch('/api/skills', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestBody)
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, "", "/admin/login");
        window.dispatchEvent(new Event("pushstate"));
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || 'Failed to add skill');
      }

      const data = await response.json();
      if (data.success && data.skill) {
        setSkills(prev => [...prev, data.skill]);
        setSuccessMessage('Skill added successfully');
        setFormData({
          name: '',
          category: 'Languages',
          description: '',
          icon: '',
          order: 0,
          isVisible: true
        });
        setTimeout(() => {
          setShowAddForm(false);
          setSuccessMessage(null);
        }, 2000);
      } else {
        throw new Error(data?.message || 'Invalid response from server');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unable to add skill. Please try again.';
      setFormError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const fetchSkills = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/skills');
      if (!response.ok) {
        throw new Error('Failed to fetch skills');
      }
      const data = await response.json();
      if (data.success && Array.isArray(data.skills)) {
        setSkills(data.skills);
      } else {
        setError('Invalid response format from server.');
        setSkills([]);
      }
    } catch (err) {
      setError('Unable to load skills. Please try again.');
      setSkills([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  // Fetch Profile data for Home tab
  const fetchProfile = async () => {
    try {
      setIsProfileLoading(true);
      setProfileError(null);
      const response = await fetch('/api/profile');
      
      const data = await response.json();
      if (data.success && data.profile) {
        setProfile(data.profile);
        // Load section dividers if available
        if (data.profile.sectionDividers) {
          setSectionDividersFormData(data.profile.sectionDividers);
        }
      } else {
        setProfileError('Unable to load profile data.');
        setProfile(null);
      }
    } catch (err) {
      setProfileError('Unable to load profile data.');
      setProfile(null);
    } finally {
      setIsProfileLoading(false);
    }
  };

  // Handle Hero save
  const handleSaveHero = async () => {
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    // Validation
    if (!heroFormData.greeting.trim()) {
      setProfileSaveError('Greeting is required');
      return;
    }
    if (!heroFormData.name.trim()) {
      setProfileSaveError('Name is required');
      return;
    }
    if (!heroFormData.title.trim()) {
      setProfileSaveError('Title is required');
      return;
    }
    if (!heroFormData.tagline.trim()) {
      setProfileSaveError('Tagline is required');
      return;
    }

    // Validate social URLs if enabled
    if (heroFormData.socialLinks.linkedin.enabled && !heroFormData.socialLinks.linkedin.url.trim()) {
      setProfileSaveError('LinkedIn URL is required when LinkedIn is enabled');
      return;
    }
    if (heroFormData.socialLinks.email.enabled && !heroFormData.socialLinks.email.url.trim()) {
      setProfileSaveError('Email URL is required when Email is enabled');
      return;
    }
    if (heroFormData.socialLinks.github.enabled && !heroFormData.socialLinks.github.url.trim()) {
      setProfileSaveError('GitHub URL is required when GitHub is enabled');
      return;
    }
    if (heroFormData.socialLinks.phone.enabled && !heroFormData.socialLinks.phone.url.trim()) {
      setProfileSaveError('Phone URL is required when Phone is enabled');
      return;
    }

    setIsSavingProfile(true);
    setProfileSaveError(null);

    try {
      let finalProfilePhotoUrl = heroFormData.profilePhotoUrl;
      let finalProfilePhotoPublicId = profile?.profilePhotoPublicId || null;
      let finalCvUrl = heroFormData.cvUrl;
      let finalCvPublicId = profile?.cvPublicId || null;

      // Phase 1: Upload new photo if selected
      if (selectedProfileFile) {
        setIsUploadingProfilePhoto(true);
        
        const formData = new FormData();
        formData.append('image', selectedProfileFile);

        const uploadResponse = await fetch('/api/profile/upload-photo', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });

        if (uploadResponse.status === 401) {
          sessionStorage.removeItem('portfolio-admin-token');
          window.history.pushState(null, '', '/admin/login');
          window.dispatchEvent(new Event('pushstate'));
          setIsUploadingProfilePhoto(false);
          setIsSavingProfile(false);
          return;
        }

        const uploadData = await uploadResponse.json();
        if (!uploadData.success) {
          setProfileSaveError(uploadData.message || 'Failed to upload profile photo');
          setIsUploadingProfilePhoto(false);
          setIsSavingProfile(false);
          return;
        }

        finalProfilePhotoUrl = uploadData.imageUrl;
        finalProfilePhotoPublicId = uploadData.publicId;
        setIsUploadingProfilePhoto(false);
      }

      // Phase 1b: Upload new CV if selected
      if (selectedCvFile) {
        setIsUploadingCv(true);

        const formData = new FormData();
        formData.append('cv', selectedCvFile);

        const uploadResponse = await fetch('/api/profile/upload-cv', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });

        if (uploadResponse.status === 401) {
          sessionStorage.removeItem('portfolio-admin-token');
          window.history.pushState(null, '', '/admin/login');
          window.dispatchEvent(new Event('pushstate'));
          setIsUploadingCv(false);
          setIsSavingProfile(false);
          return;
        }

        const uploadData = await uploadResponse.json();
        if (!uploadData.success || !uploadData.profile) {
          setProfileSaveError(uploadData.message || 'Failed to upload CV');
          setIsUploadingCv(false);
          setIsSavingProfile(false);
          return;
        }

        // Update local profile state from the backend response
        setProfile(uploadData.profile);
        setIsUploadingCv(false);
        setSelectedCvFile(null);
        setCvUploadError(null);
      }

      // Phase 2: PUT request to update Profile (for text fields only, CV already saved)
      const updatePayload = {
        greeting: heroFormData.greeting,
        name: heroFormData.name,
        title: heroFormData.title,
        tagline: heroFormData.tagline,
        contactButtonText: heroFormData.contactButtonText,
        cvButtonText: heroFormData.cvButtonText,
        profilePhotoUrl: finalProfilePhotoUrl,
        profilePhotoPublicId: finalProfilePhotoPublicId,
        heroStatus: heroFormData.heroStatus,
        heroChapter: heroFormData.heroChapter,
        heroWatermark: heroFormData.heroWatermark,
        socialLinks: heroFormData.socialLinks,
      };

      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updatePayload)
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success && data.profile) {
        setProfile(data.profile);
        setShowEditHeroModal(false);
        setProfileSuccessMessage('Hero updated successfully');
        // Clear selected file and preview
        setSelectedProfileFile(null);
        if (profilePhotoPreviewUrl) {
          URL.revokeObjectURL(profilePhotoPreviewUrl);
          setProfilePhotoPreviewUrl(null);
        }
        // Clear selected CV
        setSelectedCvFile(null);
        setCvUploadError(null);
      } else {
        setProfileSaveError(data.message || 'Failed to update Hero');
      }
    } catch (err) {
      setProfileSaveError('Unable to update Hero. Please try again.');
    } finally {
      setIsSavingProfile(false);
      setIsUploadingProfilePhoto(false);
      setIsUploadingCv(false);
    }
  };

  // Handle About save
  const handleSaveAbout = async () => {
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    // Validation
    if (!aboutFormData.aboutSectionLabel.trim()) {
      setProfileSaveError('Section label is required');
      return;
    }
    if (!aboutFormData.aboutHeading.trim()) {
      setProfileSaveError('Heading is required');
      return;
    }
    
    // Validate paragraphs
    const trimmedParagraphs = aboutFormData.aboutParagraphs.map(p => p.trim()).filter(p => p.length > 0);
    if (trimmedParagraphs.length === 0) {
      setProfileSaveError('At least one paragraph is required');
      return;
    }

    // Validate highlights
    const validHighlights = aboutFormData.aboutHighlights.filter(h => h.label.trim() && h.value.trim());
    if (validHighlights.length === 0) {
      setProfileSaveError('At least one highlight is required');
      return;
    }

    if (!aboutFormData.aboutCardTitle.trim()) {
      setProfileSaveError('Card title is required');
      return;
    }
    if (!aboutFormData.aboutCardSubtitle.trim()) {
      setProfileSaveError('Card subtitle is required');
      return;
    }

    setIsSavingProfile(true);
    setProfileSaveError(null);

    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          aboutSectionLabel: aboutFormData.aboutSectionLabel,
          aboutHeading: aboutFormData.aboutHeading,
          aboutParagraphs: trimmedParagraphs,
          aboutHighlights: validHighlights,
          aboutCardTitle: aboutFormData.aboutCardTitle,
          aboutCardSubtitle: aboutFormData.aboutCardSubtitle,
          aboutEducation: aboutFormData.aboutEducation,
          aboutLocation: aboutFormData.aboutLocation,
          aboutCurrentFocus: aboutFormData.aboutCurrentFocus,
          aboutCodeBlock: aboutFormData.aboutCodeBlock,
        })
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success && data.profile) {
        setProfile(data.profile);
        setShowEditAboutModal(false);
        setProfileSuccessMessage('About updated successfully');
      } else {
        setProfileSaveError(data.message || 'Failed to update About');
      }
    } catch (err) {
      setProfileSaveError('Unable to update About. Please try again.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Handle Contact save
  const handleSaveContact = async () => {
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    // Validation
    if (!contactFormData.contactSectionLabel.trim()) {
      setProfileSaveError('Section label is required');
      return;
    }
    if (!contactFormData.contactHeading.trim()) {
      setProfileSaveError('Heading is required');
      return;
    }
    if (!contactFormData.contactSubtitle.trim()) {
      setProfileSaveError('Subtitle is required');
      return;
    }
    if (!contactFormData.contactInfoHeading.trim()) {
      setProfileSaveError('Info heading is required');
      return;
    }
    if (!contactFormData.contactInfoDescription.trim()) {
      setProfileSaveError('Info description is required');
      return;
    }
    if (!contactFormData.contactEmail.trim()) {
      setProfileSaveError('Email is required');
      return;
    }
    if (!contactFormData.contactPhone.trim()) {
      setProfileSaveError('Phone is required');
      return;
    }
    if (!contactFormData.contactLocation.trim()) {
      setProfileSaveError('Location is required');
      return;
    }
    if (!contactFormData.contactFormHeader.trim()) {
      setProfileSaveError('Form header is required');
      return;
    }

    setIsSavingProfile(true);
    setProfileSaveError(null);

    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          contactSectionLabel: contactFormData.contactSectionLabel,
          contactHeading: contactFormData.contactHeading,
          contactSubtitle: contactFormData.contactSubtitle,
          contactInfoHeading: contactFormData.contactInfoHeading,
          contactInfoDescription: contactFormData.contactInfoDescription,
          contactEmail: contactFormData.contactEmail,
          contactPhone: contactFormData.contactPhone,
          contactLocation: contactFormData.contactLocation,
          contactFormHeader: contactFormData.contactFormHeader,
        })
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success && data.profile) {
        setProfile(data.profile);
        setShowEditContactModal(false);
        setProfileSuccessMessage('Contact updated successfully');
      } else {
        setProfileSaveError(data.message || 'Failed to update Contact');
      }
    } catch (err) {
      setProfileSaveError('Unable to update Contact. Please try again.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Handle Section Dividers save
  const handleSaveSectionDividers = async () => {
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    setIsSavingProfile(true);
    setProfileSaveError(null);

    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          sectionDividers: sectionDividersFormData
        })
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success && data.profile) {
        setProfile(data.profile);
        setProfileSuccessMessage('Section dividers saved successfully!');
        setTimeout(() => setProfileSuccessMessage(null), 3000);
      } else {
        setProfileSaveError(data.message || 'Failed to save section dividers');
      }
    } catch (err) {
      setProfileSaveError('Failed to save section dividers');
    } finally {
      setIsSavingProfile(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Fetch education data
  const fetchEducation = async () => {
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    try {
      setIsEducationLoading(true);
      setEducationError(null);
      const response = await fetch('/api/education/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success && Array.isArray(data.education)) {
        setEducation(data.education);
      } else {
        setEducationError('Invalid response format from server.');
        setEducation([]);
      }
    } catch (err) {
      setEducationError('Unable to load education. Please try again.');
      setEducation([]);
    } finally {
      setIsEducationLoading(false);
    }
  };

  // Fetch projects data
  const fetchProjects = async () => {
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    try {
      setIsProjectsLoading(true);
      setProjectsError(null);
      const response = await fetch('/api/projects/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success && Array.isArray(data.projects)) {
        setProjects(data.projects);
      } else {
        setProjectsError('Invalid response format from server.');
        setProjects([]);
      }
    } catch (err) {
      setProjectsError('Unable to load projects. Please try again.');
      setProjects([]);
    } finally {
      setIsProjectsLoading(false);
    }
  };

  // Fetch certificates data
  const fetchCertificates = async () => {
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    try {
      setIsCertificatesLoading(true);
      setCertificatesError(null);
      const response = await fetch('/api/certificates/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success && Array.isArray(data.certificates)) {
        setCertificates(data.certificates);
      } else {
        setCertificatesError('Invalid response format from server.');
        setCertificates([]);
      }
    } catch (err) {
      setCertificatesError('Unable to load certificates. Please try again.');
      setCertificates([]);
    } finally {
      setIsCertificatesLoading(false);
    }
  };

  // Fetch experiences data
  const fetchExperiences = async () => {
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    try {
      setIsExperiencesLoading(true);
      setExperiencesError(null);
      const response = await fetch('/api/experiences/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success && Array.isArray(data.experiences)) {
        setExperiences(data.experiences);
      } else {
        setExperiencesError('Invalid response format from server.');
        setExperiences([]);
      }
    } catch (err) {
      setExperiencesError('Unable to load experiences. Please try again.');
      setExperiences([]);
    } finally {
      setIsExperiencesLoading(false);
    }
  };

  // Edit Certificate handlers
  const handleEditCertificateClick = (cert: BackendCertificate) => {
    setShowAddCertificateForm(false); // Close Add modal if open
    setDeletingCertificateId(null); // Close delete confirmation if open
    setEditingCertificateId(cert._id);
    setEditCertificateFormData({
      title: cert.title,
      issuer: cert.issuer,
      issueDate: cert.issueDate,
      category: cert.category,
      skills: cert.skills.join(', '),
      credentialUrl: cert.credentialUrl || '',
      featured: cert.featured,
      order: cert.order,
      isVisible: cert.isVisible
    });
    setEditCertificateFormError(null);
    setEditCertificateSuccessMessage(null);
  };

  const handleCancelEditCertificate = () => {
    setEditingCertificateId(null);
    setEditCertificateFormData({
      title: '',
      issuer: '',
      issueDate: '',
      category: '',
      skills: '',
      credentialUrl: '',
      featured: false,
      order: 0,
      isVisible: true
    });
    setEditCertificateFormError(null);
    setEditCertificateSuccessMessage(null);
  };

  const handleEditCertificateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditCertificateFormError(null);
    setEditCertificateSuccessMessage(null);

    // Client validation
    if (!editCertificateFormData.title.trim()) {
      setEditCertificateFormError('Title is required');
      return;
    }
    if (!editCertificateFormData.issuer.trim()) {
      setEditCertificateFormError('Issuer is required');
      return;
    }
    if (!editCertificateFormData.issueDate.trim()) {
      setEditCertificateFormError('Issue date is required');
      return;
    }
    if (!editCertificateFormData.category || editCertificateFormData.category === '') {
      setEditCertificateFormError('Category is required');
      return;
    }
    if (!['Development', 'Networking', 'Cybersecurity', 'Cloud', 'Database', 'AI / ML', 'Other'].includes(editCertificateFormData.category)) {
      setEditCertificateFormError('Invalid category');
      return;
    }
    
    // Skills validation
    const skillsArray = editCertificateFormData.skills
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);
    
    if (skillsArray.length === 0) {
      setEditCertificateFormError('At least one skill is required');
      return;
    }

    // Credential URL validation
    if (editCertificateFormData.credentialUrl.trim() && 
        !editCertificateFormData.credentialUrl.startsWith('http://') && 
        !editCertificateFormData.credentialUrl.startsWith('https://')) {
      setEditCertificateFormError('Credential URL must start with http:// or https://');
      return;
    }

    if (!isFinite(editCertificateFormData.order)) {
      setEditCertificateFormError('Order must be a valid number');
      return;
    }

    // Check for token
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    setIsEditCertificateSubmitting(true);

    try {
      const response = await fetch(`/api/certificates/${editingCertificateId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: editCertificateFormData.title.trim(),
          issuer: editCertificateFormData.issuer.trim(),
          issueDate: editCertificateFormData.issueDate.trim(),
          category: editCertificateFormData.category,
          skills: skillsArray,
          credentialUrl: editCertificateFormData.credentialUrl.trim() || undefined,
          featured: editCertificateFormData.featured,
          order: Number(editCertificateFormData.order),
          isVisible: editCertificateFormData.isVisible
        })
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success && data.certificate) {
        setCertificates(prev => prev.map(cert => 
          cert._id === editingCertificateId ? data.certificate : cert
        ).sort((a, b) => a.order - b.order || a.title.localeCompare(b.title)));
        setEditCertificateSuccessMessage('Certificate updated successfully');
        setEditingCertificateId(null);
        setEditCertificateFormData({
          title: '',
          issuer: '',
          issueDate: '',
          category: '',
          skills: '',
          credentialUrl: '',
          featured: false,
          order: 0,
          isVisible: true
        });
      } else {
        setEditCertificateFormError(data.message || 'Failed to update certificate');
      }
    } catch (err) {
      setEditCertificateFormError('Unable to update certificate. Please try again.');
    } finally {
      setIsEditCertificateSubmitting(false);
    }
  };

  // Certificate visibility toggle
  const handleCertificateVisibilityToggle = async (cert: BackendCertificate) => {
    setEditingCertificateId(null); // Close edit mode if open
    setDeletingCertificateId(null); // Close delete confirmation if open
    setCertificateVisibilityError(null);
    setCertificateVisibilitySuccessMessage(null);
    setCertificateVisibilityLoading(cert._id);

    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      setCertificateVisibilityLoading(null);
      return;
    }

    try {
      const response = await fetch(`/api/certificates/${cert._id}/visibility`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        setCertificateVisibilityLoading(null);
        return;
      }

      const data = await response.json();
      if (data.success && data.certificate) {
        setCertificates(prev => prev.map(c => 
          c._id === cert._id ? data.certificate : c
        ));
        setCertificateVisibilitySuccessMessage(`Certificate ${data.certificate.isVisible ? 'shown' : 'hidden'} successfully`);
      } else {
        setCertificateVisibilityError(data.message || 'Failed to update visibility');
      }
    } catch (err) {
      setCertificateVisibilityError('Unable to update visibility. Please try again.');
    } finally {
      setCertificateVisibilityLoading(null);
    }
  };

  // Certificate delete handlers
  const handleCertificateDeleteClick = (cert: BackendCertificate) => {
    setEditingCertificateId(null); // Close edit mode if open
    setDeletingCertificateId(cert._id);
    setCertificateDeleteError(null);
    setCertificateDeleteSuccessMessage(null);
  };

  const handleCancelCertificateDelete = () => {
    setDeletingCertificateId(null);
    setCertificateDeleteError(null);
    setCertificateDeleteSuccessMessage(null);
  };

  const handleConfirmCertificateDelete = async () => {
    if (!deletingCertificateId) return;

    setCertificateDeleteError(null);
    setCertificateDeleteSuccessMessage(null);

    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    try {
      const response = await fetch(`/api/certificates/${deletingCertificateId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success) {
        setCertificates(prev => prev.filter(cert => cert._id !== deletingCertificateId));
        setCertificateDeleteSuccessMessage('Certificate deleted successfully');
        setDeletingCertificateId(null);
      } else {
        setCertificateDeleteError(data.message || 'Failed to delete certificate');
      }
    } catch (err) {
      setCertificateDeleteError('Unable to delete certificate. Please try again.');
    }
  };

  // Fetch achievements data
  const fetchAchievements = async () => {
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    try {
      setIsAchievementsLoading(true);
      setAchievementsError(null);
      const response = await fetch('/api/achievements/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success && Array.isArray(data.achievements)) {
        setAchievements(data.achievements);
      } else {
        setAchievementsError('Invalid response format from server.');
        setAchievements([]);
      }
    } catch (err) {
      setAchievementsError('Unable to load achievements. Please try again.');
      setAchievements([]);
    } finally {
      setIsAchievementsLoading(false);
    }
  };

  // Achievement handlers
  const handleAddAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    setAchievementFormError(null);
    setAchievementSuccessMessage(null);

    // Client validation
    if (!achievementFormData.title.trim()) {
      setAchievementFormError('Title is required');
      return;
    }
    if (!achievementFormData.description.trim()) {
      setAchievementFormError('Description is required');
      return;
    }
    if (!achievementFormData.category || achievementFormData.category === '') {
      setAchievementFormError('Category is required');
      return;
    }

    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    setIsAchievementSubmitting(true);

    try {
      const response = await fetch('/api/achievements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(achievementFormData)
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success && data.achievement) {
        setAchievements(prev => [...prev, data.achievement].sort((a, b) => a.order - b.order));
        setAchievementSuccessMessage('Achievement added successfully');
        setAchievementFormData({
          title: '',
          description: '',
          category: 'Coding',
          metric: '',
          date: '',
          link: '',
          order: 0,
          isVisible: true
        });
        setShowAddAchievementForm(false);
      } else {
        setAchievementFormError(data.message || 'Failed to add achievement');
      }
    } catch (err) {
      setAchievementFormError('Unable to add achievement. Please try again.');
    } finally {
      setIsAchievementSubmitting(false);
    }
  };

  const handleEditAchievementClick = (achievement: BackendAchievement) => {
    setEditingAchievementId(achievement._id);
    setEditAchievementFormData({
      title: achievement.title,
      description: achievement.description,
      category: achievement.category,
      metric: achievement.metric,
      date: achievement.date,
      link: achievement.link,
      order: achievement.order,
      isVisible: achievement.isVisible
    });
    setEditAchievementFormError(null);
    setEditAchievementSuccessMessage(null);
  };

  const handleCancelEditAchievement = () => {
    setEditingAchievementId(null);
    setEditAchievementFormData({
      title: '',
      description: '',
      category: 'Coding',
      metric: '',
      date: '',
      link: '',
      order: 0,
      isVisible: true
    });
    setEditAchievementFormError(null);
    setEditAchievementSuccessMessage(null);
  };

  const handleEditAchievementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditAchievementFormError(null);
    setEditAchievementSuccessMessage(null);

    // Client validation
    if (!editAchievementFormData.title.trim()) {
      setEditAchievementFormError('Title is required');
      return;
    }
    if (!editAchievementFormData.description.trim()) {
      setEditAchievementFormError('Description is required');
      return;
    }
    if (!editAchievementFormData.category || editAchievementFormData.category === '') {
      setEditAchievementFormError('Category is required');
      return;
    }

    if (!editingAchievementId) return;

    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    setIsEditAchievementSubmitting(true);

    try {
      const response = await fetch(`/api/achievements/${editingAchievementId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editAchievementFormData)
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success && data.achievement) {
        setAchievements(prev => prev.map(achievement => 
          achievement._id === editingAchievementId ? data.achievement : achievement
        ).sort((a, b) => a.order - b.order));
        setEditAchievementSuccessMessage('Achievement updated successfully');
        setEditingAchievementId(null);
        setEditAchievementFormData({
          title: '',
          description: '',
          category: 'Coding',
          metric: '',
          date: '',
          link: '',
          order: 0,
          isVisible: true
        });
      } else {
        setEditAchievementFormError(data.message || 'Failed to update achievement');
      }
    } catch (err) {
      setEditAchievementFormError('Unable to update achievement. Please try again.');
    } finally {
      setIsEditAchievementSubmitting(false);
    }
  };

  const handleAchievementVisibilityToggle = async (achievement: BackendAchievement) => {
    setAchievementVisibilityLoading(achievement._id);
    setAchievementVisibilityError(null);
    setAchievementVisibilitySuccessMessage(null);

    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    try {
      const response = await fetch(`/api/achievements/${achievement._id}/visibility`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success && data.achievement) {
        setAchievements(prev => prev.map(a => 
          a._id === achievement._id ? data.achievement : a
        ));
        setAchievementVisibilitySuccessMessage(`Achievement ${data.achievement.isVisible ? 'shown' : 'hidden'} successfully`);
      } else {
        setAchievementVisibilityError(data.message || 'Failed to update visibility');
      }
    } catch (err) {
      setAchievementVisibilityError('Unable to update visibility. Please try again.');
    } finally {
      setAchievementVisibilityLoading(null);
    }
  };

  // Achievement delete handlers
  const handleAchievementDeleteClick = (achievement: BackendAchievement) => {
    setEditingAchievementId(null); // Close edit mode if open
    setDeletingAchievementId(achievement._id);
    setAchievementDeleteError(null);
    setAchievementDeleteSuccessMessage(null);
  };

  const handleCancelAchievementDelete = () => {
    setDeletingAchievementId(null);
    setAchievementDeleteError(null);
    setAchievementDeleteSuccessMessage(null);
  };

  const handleConfirmAchievementDelete = async () => {
    if (!deletingAchievementId) return;

    setAchievementDeleteError(null);
    setAchievementDeleteSuccessMessage(null);

    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    try {
      const response = await fetch(`/api/achievements/${deletingAchievementId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success) {
        setAchievements(prev => prev.filter(achievement => achievement._id !== deletingAchievementId));
        setAchievementDeleteSuccessMessage('Achievement deleted successfully');
        setDeletingAchievementId(null);
      } else {
        setAchievementDeleteError(data.message || 'Failed to delete achievement');
      }
    } catch (err) {
      setAchievementDeleteError('Unable to delete achievement. Please try again.');
    }
  };

  // Experience handlers
  const handleAddExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    setExperienceFormError(null);
    setExperienceSuccessMessage(null);

    // Client validation
    if (!experienceFormData.company.trim()) {
      setExperienceFormError('Company is required');
      return;
    }
    if (!experienceFormData.role.trim()) {
      setExperienceFormError('Role is required');
      return;
    }
    if (!experienceFormData.employmentType || experienceFormData.employmentType === '') {
      setExperienceFormError('Employment type is required');
      return;
    }
    if (!['Internship', 'Full-time', 'Part-time', 'Freelance', 'Contract', 'Other'].includes(experienceFormData.employmentType)) {
      setExperienceFormError('Invalid employment type');
      return;
    }
    if (!experienceFormData.startDate.trim()) {
      setExperienceFormError('Start date is required');
      return;
    }
    if (!experienceFormData.description.trim()) {
      setExperienceFormError('Description is required');
      return;
    }
    
    // Technologies validation
    const technologiesArray = experienceFormData.technologies
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);
    
    // Company URL validation
    if (experienceFormData.companyUrl.trim() && 
        !experienceFormData.companyUrl.startsWith('http://') && 
        !experienceFormData.companyUrl.startsWith('https://')) {
      setExperienceFormError('Company URL must start with http:// or https://');
      return;
    }

    if (!isFinite(experienceFormData.order)) {
      setExperienceFormError('Order must be a valid number');
      return;
    }

    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    setIsExperienceSubmitting(true);

    try {
      const response = await fetch('/api/experiences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          company: experienceFormData.company.trim(),
          role: experienceFormData.role.trim(),
          employmentType: experienceFormData.employmentType,
          location: experienceFormData.location.trim() || undefined,
          startDate: experienceFormData.startDate.trim(),
          endDate: experienceFormData.endDate.trim() || undefined,
          currentlyWorking: experienceFormData.currentlyWorking,
          description: experienceFormData.description.trim(),
          technologies: technologiesArray,
          companyUrl: experienceFormData.companyUrl.trim() || undefined,
          order: Number(experienceFormData.order),
          isVisible: experienceFormData.isVisible
        })
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success && data.experience) {
        setExperiences(prev => [...prev, data.experience]);
        setExperienceSuccessMessage('Experience added successfully');
        setExperienceFormData({
          company: '',
          role: '',
          employmentType: '',
          location: '',
          startDate: '',
          endDate: '',
          currentlyWorking: false,
          description: '',
          technologies: '',
          companyUrl: '',
          order: 0,
          isVisible: true
        });
        setShowAddExperienceForm(false);
      } else {
        setExperienceFormError(data.message || 'Failed to add experience');
      }
    } catch (err) {
      setExperienceFormError('Unable to add experience. Please try again.');
    } finally {
      setIsExperienceSubmitting(false);
    }
  };

  const handleEditExperienceClick = (exp: BackendExperience) => {
    setShowAddExperienceForm(false);
    setDeletingExperienceId(null);
    setEditingExperienceId(exp._id);
    setEditExperienceFormData({
      company: exp.company,
      role: exp.role,
      employmentType: exp.employmentType,
      location: exp.location || '',
      startDate: exp.startDate,
      endDate: exp.endDate || '',
      currentlyWorking: exp.currentlyWorking,
      description: exp.description,
      technologies: exp.technologies.join(', '),
      companyUrl: exp.companyUrl || '',
      order: exp.order,
      isVisible: exp.isVisible
    });
    setEditExperienceFormError(null);
    setEditExperienceSuccessMessage(null);
  };

  const handleCancelEditExperience = () => {
    setEditingExperienceId(null);
    setEditExperienceFormData({
      company: '',
      role: '',
      employmentType: '',
      location: '',
      startDate: '',
      endDate: '',
      currentlyWorking: false,
      description: '',
      technologies: '',
      companyUrl: '',
      order: 0,
      isVisible: true
    });
    setEditExperienceFormError(null);
    setEditExperienceSuccessMessage(null);
  };

  const handleEditExperienceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditExperienceFormError(null);
    setEditExperienceSuccessMessage(null);

    if (!editExperienceFormData.company.trim()) {
      setEditExperienceFormError('Company is required');
      return;
    }
    if (!editExperienceFormData.role.trim()) {
      setEditExperienceFormError('Role is required');
      return;
    }
    if (!editExperienceFormData.employmentType || editExperienceFormData.employmentType === '') {
      setEditExperienceFormError('Employment type is required');
      return;
    }
    if (!['Internship', 'Full-time', 'Part-time', 'Freelance', 'Contract', 'Other'].includes(editExperienceFormData.employmentType)) {
      setEditExperienceFormError('Invalid employment type');
      return;
    }
    if (!editExperienceFormData.startDate.trim()) {
      setEditExperienceFormError('Start date is required');
      return;
    }
    if (!editExperienceFormData.description.trim()) {
      setEditExperienceFormError('Description is required');
      return;
    }
    
    const technologiesArray = editExperienceFormData.technologies
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);
    
    if (editExperienceFormData.companyUrl.trim() && 
        !editExperienceFormData.companyUrl.startsWith('http://') && 
        !editExperienceFormData.companyUrl.startsWith('https://')) {
      setEditExperienceFormError('Company URL must start with http:// or https://');
      return;
    }

    if (!isFinite(editExperienceFormData.order)) {
      setEditExperienceFormError('Order must be a valid number');
      return;
    }

    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    setIsEditExperienceSubmitting(true);

    try {
      const response = await fetch(`/api/experiences/${editingExperienceId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          company: editExperienceFormData.company.trim(),
          role: editExperienceFormData.role.trim(),
          employmentType: editExperienceFormData.employmentType,
          location: editExperienceFormData.location.trim() || undefined,
          startDate: editExperienceFormData.startDate.trim(),
          endDate: editExperienceFormData.endDate.trim() || undefined,
          currentlyWorking: editExperienceFormData.currentlyWorking,
          description: editExperienceFormData.description.trim(),
          technologies: technologiesArray,
          companyUrl: editExperienceFormData.companyUrl.trim() || undefined,
          order: Number(editExperienceFormData.order),
          isVisible: editExperienceFormData.isVisible
        })
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success && data.experience) {
        setExperiences(prev => prev.map(exp => exp._id === editingExperienceId ? data.experience : exp));
        setEditExperienceSuccessMessage('Experience updated successfully');
        setEditingExperienceId(null);
      } else {
        setEditExperienceFormError(data.message || 'Failed to update experience');
      }
    } catch (err) {
      setEditExperienceFormError('Unable to update experience. Please try again.');
    } finally {
      setIsEditExperienceSubmitting(false);
    }
  };

  const handleExperienceVisibilityToggle = async (exp: BackendExperience) => {
    setExperienceVisibilityError(null);
    setExperienceVisibilitySuccessMessage(null);
    setExperienceVisibilityLoading(exp._id);

    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    try {
      const response = await fetch(`/api/experiences/${exp._id}/visibility`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isVisible: !exp.isVisible })
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success && data.experience) {
        setExperiences(prev => prev.map(e => e._id === exp._id ? data.experience : e));
        setExperienceVisibilitySuccessMessage(
          data.experience.isVisible ? 'Experience is now visible' : 'Experience is now hidden'
        );
      } else {
        setExperienceVisibilityError(data.message || 'Failed to toggle visibility');
      }
    } catch (err) {
      setExperienceVisibilityError('Unable to toggle visibility. Please try again.');
    } finally {
      setExperienceVisibilityLoading(null);
    }
  };

  const handleExperienceDeleteClick = (exp: BackendExperience) => {
    setEditingExperienceId(null);
    setDeletingExperienceId(exp._id);
    setExperienceDeleteError(null);
    setExperienceDeleteSuccessMessage(null);
  };

  const handleCancelExperienceDelete = () => {
    setDeletingExperienceId(null);
    setExperienceDeleteError(null);
    setExperienceDeleteSuccessMessage(null);
  };

  const handleConfirmExperienceDelete = async () => {
    if (!deletingExperienceId) return;

    setExperienceDeleteError(null);
    setExperienceDeleteSuccessMessage(null);

    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    try {
      const response = await fetch(`/api/experiences/${deletingExperienceId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      const data = await response.json();
      if (data.success) {
        setExperiences(prev => prev.filter(exp => exp._id !== deletingExperienceId));
        setExperienceDeleteSuccessMessage('Experience deleted successfully');
        setDeletingExperienceId(null);
      } else {
        setExperienceDeleteError(data.message || 'Failed to delete experience');
      }
    } catch (err) {
      setExperienceDeleteError('Unable to delete experience. Please try again.');
    }
  };

  useEffect(() => {
    if (activeTab === 'home') {
      fetchProfile();
    }
    if (activeTab === 'education') {
      fetchEducation();
    }
    if (activeTab === 'experience') {
      fetchExperiences();
    }
    if (activeTab === 'projects') {
      fetchProjects();
    }
    if (activeTab === 'certificates') {
      fetchCertificates();
    }
    if (activeTab === 'achievements') {
      fetchAchievements();
    }
  }, [activeTab]);

  // Scroll lock for modals
  useEffect(() => {
    const isAnyModalOpen = showAddForm || showAddEducationForm || showAddProjectForm || showAddExperienceForm || showEditSkillForm || showAddCertificateForm || editingEducationId || deletingSkillId || deletingEducationId || editingProjectId || deleteProjectTarget || showEditHeroModal || showEditAboutModal || showEditContactModal;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    if (isAnyModalOpen) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = previousBodyOverflow || '';
      document.documentElement.style.overflow = previousHtmlOverflow || '';
    }

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [showAddForm, showAddEducationForm, showAddProjectForm, showAddExperienceForm, showEditSkillForm, showAddCertificateForm, editingEducationId, deletingSkillId, deletingEducationId, editingProjectId, deleteProjectTarget, editingCertificateId, certificateVisibilityLoading, deletingCertificateId, editingExperienceId, experienceVisibilityLoading, deletingExperienceId, showEditHeroModal, showEditAboutModal, showEditContactModal]);

  // Escape key handler for modals
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showAddForm) setShowAddForm(false);
        if (showAddEducationForm) setShowAddEducationForm(false);
        if (showAddExperienceForm) setShowAddExperienceForm(false);
        if (showAddProjectForm) {
          setShowAddProjectForm(false);
          setProjectFormData({
            title: '',
            category: '',
            description: '',
            image: '',
            technologies: '',
            liveUrl: '',
            githubUrl: '',
            featured: false,
            order: 0,
            isVisible: true
          });
          setImagePreviewError(false);
          
          // Clean up upload state
          setSelectedProjectFile(null);
          if (projectLocalPreviewUrl) {
            URL.revokeObjectURL(projectLocalPreviewUrl);
            setProjectLocalPreviewUrl(null);
          }
          setProjectUploadError(null);
          setProjectImageSource('upload');
        }
        if (showEditSkillForm) handleCancelEdit();
        if (editingEducationId) handleCancelEditEducation();
        if (deletingSkillId) handleCancelDelete();
        if (deletingEducationId) handleCancelEducationDelete();
        if (editingProjectId) handleCancelEditProject();
        if (deleteProjectTarget) handleCancelDeleteProject();
        if (editingCertificateId) handleCancelEditCertificate();
        if (deletingCertificateId) handleCancelCertificateDelete();
        if (editingExperienceId) handleCancelEditExperience();
        if (deletingExperienceId) handleCancelExperienceDelete();
        if (showEditHeroModal) {
          setShowEditHeroModal(false);
          // Clear photo upload state
          setSelectedProfileFile(null);
          if (profilePhotoPreviewUrl) {
            URL.revokeObjectURL(profilePhotoPreviewUrl);
            setProfilePhotoPreviewUrl(null);
          }
          setProfilePhotoUploadError(null);
          // Clear CV upload state
          setSelectedCvFile(null);
          setCvUploadError(null);
        }
        if (showEditAboutModal) setShowEditAboutModal(false);
        if (showEditContactModal) setShowEditContactModal(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [showAddForm, showAddEducationForm, showAddExperienceForm, showAddProjectForm, showEditSkillForm, showAddCertificateForm, editingEducationId, deletingSkillId, deletingEducationId, editingProjectId, deleteProjectTarget, editingCertificateId, deletingCertificateId, editingExperienceId, deletingExperienceId, showEditHeroModal, showEditAboutModal, showEditContactModal, selectedProfileFile, profilePhotoPreviewUrl, selectedCvFile]);

  const handleAddEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    setEducationFormError(null);
    setEducationSuccessMessage(null);

    // Client validation
    if (!educationFormData.level || educationFormData.level === '') {
      setEducationFormError('Please select an education level');
      return;
    }
    if (!['PHD', 'PG', 'UG', 'DIPLOMA', 'HSC', 'SSLC', 'CERTIFICATION', 'OTHER'].includes(educationFormData.level)) {
      setEducationFormError('Level is required');
      return;
    }
    if (!educationFormData.degree.trim()) {
      setEducationFormError('Degree is required');
      return;
    }
    if (!educationFormData.institution.trim()) {
      setEducationFormError('Institution is required');
      return;
    }
    if (!educationFormData.location.trim()) {
      setEducationFormError('Location is required');
      return;
    }
    if (!educationFormData.startYear.trim()) {
      setEducationFormError('Start year is required');
      return;
    }
    if (!educationFormData.endYear.trim()) {
      setEducationFormError('End year is required');
      return;
    }
    if (!educationFormData.description.trim()) {
      setEducationFormError('Description is required');
      return;
    }
    if (!isFinite(educationFormData.order)) {
      setEducationFormError('Order must be a valid number');
      return;
    }

    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    try {
      setIsEducationSubmitting(true);

      // Validate numeric order
      const numericOrder = Number(educationFormData.order);
      if (!Number.isFinite(numericOrder)) {
        setEducationFormError('Order must be a valid number');
        setIsEducationSubmitting(false);
        return;
      }

      const response = await fetch('/api/education', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          level: educationFormData.level,
          degree: educationFormData.degree,
          course: educationFormData.course || undefined,
          institution: educationFormData.institution,
          location: educationFormData.location,
          startYear: educationFormData.startYear,
          endYear: educationFormData.endYear,
          current: educationFormData.current,
          score: educationFormData.score || undefined,
          description: educationFormData.description,
          order: numericOrder,
          isVisible: educationFormData.isVisible
        })
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || 'Failed to add education');
      }

      const data = await response.json();
      if (data.success && data.education) {
        setEducation(prev => [...prev, data.education].sort((a, b) => a.order - b.order));
        setEducationSuccessMessage('Education entry added successfully');
        setTimeout(() => {
          setEducationSuccessMessage(null);
        }, 2000);
        setShowAddEducationForm(false);
        setEducationFormData({
          level: '',
          degree: '',
          course: '',
          institution: '',
          location: '',
          startYear: '',
          endYear: '',
          current: false,
          score: '',
          description: '',
          order: 0,
          isVisible: true
        });
      } else {
        throw new Error(data?.message || 'Invalid response from server');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unable to add education entry. Please try again.';
      setEducationFormError(errorMessage);
    } finally {
      setIsEducationSubmitting(false);
    }
  };

  const handleEditEducationClick = (edu: BackendEducation) => {
    setShowAddEducationForm(false); // Close Add modal if open
    setDeletingEducationId(null); // Close delete confirmation if open
    setEditingEducationId(edu._id);
    setEditEducationFormData({
      level: edu.level,
      degree: edu.degree,
      course: edu.course || '',
      institution: edu.institution,
      location: edu.location,
      startYear: edu.startYear,
      endYear: edu.endYear,
      current: edu.current,
      score: edu.score || '',
      description: edu.description,
      order: edu.order,
      isVisible: edu.isVisible
    });
    setEditEducationFormError(null);
    setEditEducationSuccessMessage(null);
  };

  const handleCancelEditEducation = () => {
    setEditingEducationId(null);
    setEditEducationFormData({
      level: '',
      degree: '',
      course: '',
      institution: '',
      location: '',
      startYear: '',
      endYear: '',
      current: false,
      score: '',
      description: '',
      order: 0,
      isVisible: true
    });
    setEditEducationFormError(null);
    setEditEducationSuccessMessage(null);
  };

  const handleEditEducationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditEducationFormError(null);
    setEditEducationSuccessMessage(null);

    // Client validation
    if (!editEducationFormData.level || editEducationFormData.level === '') {
      setEditEducationFormError('Please select an education level');
      return;
    }
    if (!['PHD', 'PG', 'UG', 'DIPLOMA', 'HSC', 'SSLC', 'CERTIFICATION', 'OTHER'].includes(editEducationFormData.level)) {
      setEditEducationFormError('Level is required');
      return;
    }
    if (!editEducationFormData.degree.trim()) {
      setEditEducationFormError('Degree is required');
      return;
    }
    if (!editEducationFormData.institution.trim()) {
      setEditEducationFormError('Institution is required');
      return;
    }
    if (!editEducationFormData.location.trim()) {
      setEditEducationFormError('Location is required');
      return;
    }
    if (!editEducationFormData.startYear.trim()) {
      setEditEducationFormError('Start year is required');
      return;
    }
    if (!editEducationFormData.endYear.trim()) {
      setEditEducationFormError('End year is required');
      return;
    }
    if (!editEducationFormData.description.trim()) {
      setEditEducationFormError('Description is required');
      return;
    }
    if (!isFinite(editEducationFormData.order)) {
      setEditEducationFormError('Order must be a valid number');
      return;
    }

    // Check for token
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    setIsEditingEducation(true);

    try {
      // Convert order to number explicitly
      const numericOrder = Number(editEducationFormData.order);
      
      // Validate numeric order
      if (!Number.isFinite(numericOrder)) {
        setEditEducationFormError('Order must be a valid number');
        setIsEditingEducation(false);
        return;
      }

      // Build request body with explicit number type for order
      const requestBody = {
        level: editEducationFormData.level,
        degree: editEducationFormData.degree.trim(),
        course: editEducationFormData.course || undefined,
        institution: editEducationFormData.institution.trim(),
        location: editEducationFormData.location.trim(),
        startYear: editEducationFormData.startYear.trim(),
        endYear: editEducationFormData.endYear.trim(),
        current: editEducationFormData.current,
        score: editEducationFormData.score || undefined,
        description: editEducationFormData.description.trim(),
        order: numericOrder,
        isVisible: editEducationFormData.isVisible
      };

      const response = await fetch(`/api/education/${editingEducationId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestBody)
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || 'Failed to update education entry');
      }

      const data = await response.json();
      if (data.success && data.education) {
        setEducation(prev => prev.map(edu => 
          edu._id === editingEducationId ? data.education : edu
        ).sort((a, b) => a.order - b.order));
        setEditEducationSuccessMessage('Education entry updated successfully');
        setEditingEducationId(null);
        setEditEducationFormData({
          level: '',
          degree: '',
          course: '',
          institution: '',
          location: '',
          startYear: '',
          endYear: '',
          current: false,
          score: '',
          description: '',
          order: 0,
          isVisible: true
        });
        setTimeout(() => {
          setEditEducationSuccessMessage(null);
        }, 2000);
      } else {
        throw new Error(data?.message || 'Invalid response from server');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unable to update education entry. Please try again.';
      setEditEducationFormError(errorMessage);
    } finally {
      setIsEditingEducation(false);
    }
  };

  const handleEducationVisibilityToggle = async (edu: BackendEducation) => {
    setEditingEducationId(null); // Close edit mode if open
    setDeletingEducationId(null); // Close delete confirmation if open
    setEducationVisibilityError(null);
    setEducationVisibilitySuccessMessage(null);

    // Check for token
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    setTogglingEducationId(edu._id);

    try {
      const response = await fetch(`/api/education/${edu._id}/visibility`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || 'Failed to update education visibility');
      }

      const data = await response.json();
      if (data.success && data.education) {
        setEducation(prev => prev.map(e => 
          e._id === edu._id ? data.education : e
        ));
        setEducationVisibilitySuccessMessage(
          data.education.isVisible 
            ? 'Education entry visible on public portfolio' 
            : 'Education entry hidden from public portfolio'
        );
        setTimeout(() => {
          setEducationVisibilitySuccessMessage(null);
        }, 2000);
      } else {
        throw new Error(data?.message || 'Invalid response from server');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unable to update education visibility. Please try again.';
      setEducationVisibilityError(errorMessage);
    } finally {
      setTogglingEducationId(null);
    }
  };

  const handleEducationDeleteClick = (edu: BackendEducation) => {
    setEditingEducationId(null); // Close edit mode if open
    setDeletingEducationId(edu._id);
    setEducationDeleteError(null);
    setEducationDeleteSuccessMessage(null);
  };

  const handleCancelEducationDelete = () => {
    setDeletingEducationId(null);
    setEducationDeleteError(null);
    setEducationDeleteSuccessMessage(null);
  };

  const handleConfirmEducationDelete = async () => {
    setEducationDeleteError(null);
    setEducationDeleteSuccessMessage(null);

    // Check for token
    const token = sessionStorage.getItem('portfolio-admin-token');
    if (!token) {
      window.history.pushState(null, '', '/admin/login');
      window.dispatchEvent(new Event('pushstate'));
      return;
    }

    setIsDeletingEducation(true);

    try {
      const response = await fetch(`/api/education/${deletingEducationId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        sessionStorage.removeItem('portfolio-admin-token');
        window.history.pushState(null, '', '/admin/login');
        window.dispatchEvent(new Event('pushstate'));
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || 'Failed to delete education entry');
      }

      const data = await response.json();
      if (data.success) {
        setEducation(prev => prev.filter(edu => edu._id !== deletingEducationId));
        setEducationDeleteSuccessMessage('Education entry deleted successfully');
        setDeletingEducationId(null);
        setTimeout(() => {
          setEducationDeleteSuccessMessage(null);
        }, 2000);
      } else {
        throw new Error(data?.message || 'Invalid response from server');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unable to delete education entry. Please try again.';
      setEducationDeleteError(errorMessage);
    } finally {
      setIsDeletingEducation(false);
    }
  };

  // Sort skills: order ascending, then name alphabetically
  const sortedSkills = Array.isArray(skills) ? [...skills].sort((a, b) => {
    if (a.order !== b.order) {
      return a.order - b.order;
    }
    return a.name.localeCompare(b.name);
  }) : [];

  // Shared Delete Confirmation Dialog Component
  const DeleteConfirmationDialog = ({
    isOpen,
    title,
    primaryTarget,
    secondaryTarget,
    warningMessage,
    isDeleting,
    onCancel,
    onConfirm
  }: {
    isOpen: boolean;
    title: string;
    primaryTarget: string;
    secondaryTarget?: string;
    warningMessage: string;
    isDeleting: boolean;
    onCancel: () => void;
    onConfirm: () => void;
  }) => {
    if (!isOpen) return null;

    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onCancel();
            }
          }}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.2 }}
          className="fixed left-0 right-0 top-[80px] sm:top-[120px] z-[9999] flex items-start justify-center px-4 pb-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-full sm:max-w-lg rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex-shrink-0 p-6 sm:p-8 pb-4">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/30 border-2 border-red-700 dark:border-red-800 flex items-center justify-center">
                  <Trash2 className="w-6 h-6 text-red-700 dark:text-red-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display text-xl font-bold text-primary mb-3">
                    {title}
                  </h3>
                  <p className="font-sans text-base font-semibold text-secondary mb-1">
                    {primaryTarget}
                  </p>
                  {secondaryTarget && (
                    <p className="font-sans text-sm text-secondary mb-3">
                      {secondaryTarget}
                    </p>
                  )}
                  <p className="font-sans text-sm text-red-700 dark:text-red-400">
                    {warningMessage}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex-shrink-0 p-6 sm:p-8 pt-4 flex gap-3 justify-end">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onCancel}
                disabled={isDeleting}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-surface-primary hover:bg-[#151515]/5 dark:hover:bg-white/5 text-primary font-sans font-bold text-sm rounded-lg border-2 border-[#151515] dark:border-[#2D2D35] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>Cancel</span>
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98, y: 0 }}
                onClick={onConfirm}
                disabled={isDeleting}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-75 text-white font-sans font-bold text-sm rounded-lg border-2 border-red-800 shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] transition-all duration-300 cursor-pointer disabled:cursor-not-allowed"
              >
                {isDeleting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Delete permanently</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  };

  return (
    <>
      <section className="relative overflow-hidden bg-transparent text-[var(--text-main)] w-full" style={{ isolation: "isolate" }}>
      {/* Subtle manga screen texture overlay */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(45deg,transparent_48%,rgba(59,130,246,0.02)_49%,rgba(59,130,246,0.02)_51%,transparent_52%)] [background-size:40px_40px] z-0" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        
        {/* DASHBOARD HEADER */}
        <div className="w-full space-y-4 mb-8 sm:mb-12">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div>
              <motion.h1 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-primary tracking-tight leading-none"
              >
                Admin <span className="text-[#3b82f6]">Dashboard</span>
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="font-sans text-sm sm:text-base text-secondary mt-2"
              >
                Manage your portfolio content from here.
              </motion.p>
            </div>

            {/* Auth status badge */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-500/10 dark:bg-green-500/15 rounded-full border border-green-500/20 text-green-600 dark:text-green-400 text-xs font-semibold tracking-wider uppercase"
            >
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span>Authenticated</span>
            </motion.div>
          </motion.div>

          {/* Action buttons */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-wrap gap-3"
          >
            <motion.button
              whileHover={{ x: -2 }}
              onClick={handleViewPortfolio}
              className="flex items-center gap-2 text-sm font-bold text-[#3b82f6] hover:text-blue-600 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              <span>View Portfolio</span>
            </motion.button>

            <motion.button
              whileHover={{ x: 2 }}
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm font-bold text-muted hover:text-red-500 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </motion.button>
          </motion.div>
        </div>

        {/* DASHBOARD NAVIGATION */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mb-8 sm:mb-12"
        >
          <nav className="flex flex-wrap gap-2 border-b-2 border-[#151515]/10 dark:border-slate-800/60 pb-4">
            <button 
              onClick={() => setActiveTab('home')}
              className={`px-4 py-2 rounded-lg font-sans font-bold text-sm border-2 shadow-[2px_2px_0px_0px_#151515] transition-all duration-300 cursor-pointer ${
                activeTab === 'home'
                  ? 'bg-[#3b82f6] text-white border-[#151515]'
                  : 'bg-surface-primary text-muted border-[#151515]/20 hover:border-[#151515]/40'
              }`}
            >
              <Home className="w-4 h-4 inline mr-1" />
              Home
            </button>
            <button 
              onClick={() => setActiveTab('skills')}
              className={`px-4 py-2 rounded-lg font-sans font-bold text-sm border-2 shadow-[2px_2px_0px_0px_#151515] transition-all duration-300 cursor-pointer ${
                activeTab === 'skills'
                  ? 'bg-[#3b82f6] text-white border-[#151515]'
                  : 'bg-surface-primary text-muted border-[#151515]/20 hover:border-[#151515]/40'
              }`}
            >
              Skills
            </button>
            <button 
              onClick={() => setActiveTab('education')}
              className={`px-4 py-2 rounded-lg font-sans font-bold text-sm border-2 shadow-[2px_2px_0px_0px_#151515] transition-all duration-300 cursor-pointer ${
                activeTab === 'education'
                  ? 'bg-[#3b82f6] text-white border-[#151515]'
                  : 'bg-surface-primary text-muted border-[#151515]/20 hover:border-[#151515]/40'
              }`}
            >
              Education
            </button>
            <button 
              onClick={() => setActiveTab('experience')}
              className={`px-4 py-2 rounded-lg font-sans font-bold text-sm border-2 shadow-[2px_2px_0px_0px_#151515] transition-all duration-300 cursor-pointer ${
                activeTab === 'experience'
                  ? 'bg-[#3b82f6] text-white border-[#151515]'
                  : 'bg-surface-primary text-muted border-[#151515]/20 hover:border-[#151515]/40'
              }`}
            >
              Experience
            </button>
            <button 
              onClick={() => setActiveTab('projects')}
              className={`px-4 py-2 rounded-lg font-sans font-bold text-sm border-2 shadow-[2px_2px_0px_0px_#151515] transition-all duration-300 cursor-pointer ${
                activeTab === 'projects'
                  ? 'bg-[#3b82f6] text-white border-[#151515]'
                  : 'bg-surface-primary text-muted border-[#151515]/20 hover:border-[#151515]/40'
              }`}
            >
              Projects
            </button>
            <button 
              onClick={() => setActiveTab('certificates')}
              className={`px-4 py-2 rounded-lg font-sans font-bold text-sm border-2 shadow-[2px_2px_0px_0px_#151515] transition-all duration-300 cursor-pointer ${
                activeTab === 'certificates'
                  ? 'bg-[#3b82f6] text-white border-[#151515]'
                  : 'bg-surface-primary text-muted border-[#151515]/20 hover:border-[#151515]/40'
              }`}
            >
              Certificates
            </button>
            <button 
              onClick={() => setActiveTab('achievements')}
              className={`px-4 py-2 rounded-lg font-sans font-bold text-sm border-2 shadow-[2px_2px_0px_0px_#151515] transition-all duration-300 cursor-pointer ${
                activeTab === 'achievements'
                  ? 'bg-[#3b82f6] text-white border-[#151515]'
                  : 'bg-surface-primary text-muted border-[#151515]/20 hover:border-[#151515]/40'
              }`}
            >
              Achievements
            </button>
            <button 
              onClick={() => setActiveTab('sectionDividers')}
              className={`px-4 py-2 rounded-lg font-sans font-bold text-sm border-2 shadow-[2px_2px_0px_0px_#151515] transition-all duration-300 cursor-pointer ${
                activeTab === 'sectionDividers'
                  ? 'bg-[#3b82f6] text-white border-[#151515]'
                  : 'bg-surface-primary text-muted border-[#151515]/20 hover:border-[#151515]/40'
              }`}
            >
              Section Dividers
            </button>
          </nav>
        </motion.div>

        {/* HOME MANAGEMENT SECTION */}
        {activeTab === 'home' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="w-full"
          >
            <div className="mb-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-primary mb-2">
                  Home Content Management
                </h2>
                <p className="font-sans text-sm text-secondary">
                  Manage the Hero, About, and Contact sections displayed on the public portfolio.
                </p>
              </div>
            </div>

            {/* Loading state */}
            {isProfileLoading && (
              <div className="w-full flex items-center justify-center py-16">
                <RefreshCw className="w-8 h-8 text-[#3b82f6] animate-spin" />
              </div>
            )}

            {/* Error state */}
            {profileError && (
              <div className="w-full p-6 rounded-xl border-2 border-red-700 dark:border-red-800 bg-red-50 dark:bg-red-950/30 mb-6">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
                  <p className="font-sans text-sm text-red-700 dark:text-red-300">{profileError}</p>
                </div>
                <button
                  onClick={fetchProfile}
                  className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-sans font-bold text-sm rounded-lg transition-colors cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Profile loaded - show management cards */}
            {!isProfileLoading && !profileError && profile && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Hero Card */}
                <div className="border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary rounded-xl shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-display text-xl font-bold text-primary mb-1">Hero</h3>
                      <p className="font-sans text-xs text-secondary">Main introduction section</p>
                    </div>
                    <button
                      onClick={() => {
                        setShowEditHeroModal(true);
                        setHeroFormData({
                          greeting: profile.greeting,
                          name: profile.name,
                          title: profile.title,
                          tagline: profile.tagline,
                          contactButtonText: profile.contactButtonText,
                          cvButtonText: profile.cvButtonText,
                          cvUrl: profile.cvUrl,
                          profilePhotoUrl: profile.profilePhotoUrl,
                          heroStatus: profile.heroStatus,
                          heroChapter: profile.heroChapter,
                          heroWatermark: profile.heroWatermark,
                          socialLinks: profile.socialLinks,
                        });
                        setProfileSaveError(null);
                        setProfileSuccessMessage(null);
                        // Clear photo upload state
                        setSelectedProfileFile(null);
                        if (profilePhotoPreviewUrl) {
                          URL.revokeObjectURL(profilePhotoPreviewUrl);
                          setProfilePhotoPreviewUrl(null);
                        }
                        setProfilePhotoUploadError(null);
                        // Clear CV upload state
                        setSelectedCvFile(null);
                        setCvUploadError(null);
                      }}
                      className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="font-mono text-[10px] text-muted uppercase tracking-wider mb-1">Name</p>
                      <p className="font-sans text-sm font-bold text-primary">{profile.name}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] text-muted uppercase tracking-wider mb-1">Title</p>
                      <p className="font-sans text-sm text-secondary">{profile.title}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] text-muted uppercase tracking-wider mb-1">Social Links</p>
                      <p className="font-sans text-sm text-secondary">
                        {Object.values(profile.socialLinks).filter(s => s.enabled).length} enabled
                      </p>
                    </div>
                  </div>
                </div>

                {/* About Card */}
                <div className="border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary rounded-xl shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-display text-xl font-bold text-primary mb-1">About</h3>
                      <p className="font-sans text-xs text-secondary">About me section</p>
                    </div>
                    <button
                      onClick={() => {
                        setShowEditAboutModal(true);
                        setAboutFormData({
                          aboutSectionLabel: profile.aboutSectionLabel,
                          aboutHeading: profile.aboutHeading,
                          aboutParagraphs: profile.aboutParagraphs,
                          aboutHighlights: profile.aboutHighlights,
                          aboutCardTitle: profile.aboutCardTitle,
                          aboutCardSubtitle: profile.aboutCardSubtitle,
                          aboutEducation: profile.aboutEducation,
                          aboutLocation: profile.aboutLocation,
                          aboutCurrentFocus: profile.aboutCurrentFocus,
                          aboutCodeBlock: profile.aboutCodeBlock,
                        });
                        setProfileSaveError(null);
                        setProfileSuccessMessage(null);
                      }}
                      className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="font-mono text-[10px] text-muted uppercase tracking-wider mb-1">Heading</p>
                      <p className="font-sans text-sm font-bold text-primary">{profile.aboutHeading}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] text-muted uppercase tracking-wider mb-1">Paragraphs</p>
                      <p className="font-sans text-sm text-secondary">{profile.aboutParagraphs.length}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] text-muted uppercase tracking-wider mb-1">Highlights</p>
                      <p className="font-sans text-sm text-secondary">{profile.aboutHighlights.length}</p>
                    </div>
                  </div>
                </div>

                {/* Contact Card */}
                <div className="border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary rounded-xl shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-display text-xl font-bold text-primary mb-1">Contact</h3>
                      <p className="font-sans text-xs text-secondary">Contact information</p>
                    </div>
                    <button
                      onClick={() => {
                        setShowEditContactModal(true);
                        setContactFormData({
                          contactSectionLabel: profile.contactSectionLabel,
                          contactHeading: profile.contactHeading,
                          contactSubtitle: profile.contactSubtitle,
                          contactInfoHeading: profile.contactInfoHeading,
                          contactInfoDescription: profile.contactInfoDescription,
                          contactEmail: profile.contactEmail,
                          contactPhone: profile.contactPhone,
                          contactLocation: profile.contactLocation,
                          contactFormHeader: profile.contactFormHeader,
                        });
                        setProfileSaveError(null);
                        setProfileSuccessMessage(null);
                      }}
                      className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="font-mono text-[10px] text-muted uppercase tracking-wider mb-1">Email</p>
                      <p className="font-sans text-sm text-secondary">{profile.contactEmail}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] text-muted uppercase tracking-wider mb-1">Phone</p>
                      <p className="font-sans text-sm text-secondary">{profile.contactPhone}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] text-muted uppercase tracking-wider mb-1">Location</p>
                      <p className="font-sans text-sm text-secondary">{profile.contactLocation}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Success message */}
            {profileSuccessMessage && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 p-4 bg-green-50 dark:bg-green-950/30 border-2 border-green-600 dark:border-green-700 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                  <p className="font-sans text-sm text-green-700 dark:text-green-300">{profileSuccessMessage}</p>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Edit Hero Modal */}
        <AnimatePresence>
          {showEditHeroModal && (
            <>
              {/* Full-screen Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    setShowEditHeroModal(false);
                    // Clear photo upload state
                    setSelectedProfileFile(null);
                    if (profilePhotoPreviewUrl) {
                      URL.revokeObjectURL(profilePhotoPreviewUrl);
                      setProfilePhotoPreviewUrl(null);
                    }
                    setProfilePhotoUploadError(null);
                    // Clear CV upload state
                    setSelectedCvFile(null);
                    setCvUploadError(null);
                  }
                }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              />
              
              {/* Modal Content */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
              >
                <div className="w-full max-w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]">
                  {/* Modal Header */}
                  <div className="sticky top-0 bg-surface-primary border-b-2 border-[#151515]/10 dark:border-slate-800/60 p-4 flex items-center justify-between z-10">
                    <h3 className="font-display text-xl font-bold text-primary">Edit Hero</h3>
                    <button
                      onClick={() => {
                        setShowEditHeroModal(false);
                        // Clear photo upload state
                        setSelectedProfileFile(null);
                        if (profilePhotoPreviewUrl) {
                          URL.revokeObjectURL(profilePhotoPreviewUrl);
                          setProfilePhotoPreviewUrl(null);
                        }
                        setProfilePhotoUploadError(null);
                        // Clear CV upload state
                        setSelectedCvFile(null);
                        setCvUploadError(null);
                      }}
                      className="p-2 hover:bg-[#151515]/5 dark:hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5 text-muted" />
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div className="p-6 space-y-4">
                    {profileSaveError && (
                      <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-600 dark:border-red-700 rounded-lg">
                        <p className="font-sans text-sm text-red-700 dark:text-red-300">{profileSaveError}</p>
                      </div>
                    )}

                    <div className="space-y-3">
                      <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Greeting</label>
                      <input
                        type="text"
                        value={heroFormData.greeting}
                        onChange={(e) => setHeroFormData({ ...heroFormData, greeting: e.target.value })}
                        className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Name</label>
                      <input
                        type="text"
                        value={heroFormData.name}
                        onChange={(e) => setHeroFormData({ ...heroFormData, name: e.target.value })}
                        className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Title</label>
                      <input
                        type="text"
                        value={heroFormData.title}
                        onChange={(e) => setHeroFormData({ ...heroFormData, title: e.target.value })}
                        className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Tagline</label>
                      <textarea
                        value={heroFormData.tagline}
                        onChange={(e) => setHeroFormData({ ...heroFormData, tagline: e.target.value })}
                        rows={2}
                        className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary resize-y"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Contact Button Text</label>
                        <input
                          type="text"
                          value={heroFormData.contactButtonText}
                          onChange={(e) => setHeroFormData({ ...heroFormData, contactButtonText: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">CV Button Text</label>
                        <input
                          type="text"
                          value={heroFormData.cvButtonText}
                          onChange={(e) => setHeroFormData({ ...heroFormData, cvButtonText: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">CV URL</label>
                      <input
                        type="text"
                        value={heroFormData.cvUrl}
                        onChange={(e) => setHeroFormData({ ...heroFormData, cvUrl: e.target.value })}
                        className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                      />
                    </div>

                    {/* Profile Photo Upload Section */}
                    <div className="border-t-2 border-[#151515]/10 dark:border-slate-800/60 pt-4">
                      <h4 className="font-display text-lg font-bold text-primary mb-4">Profile Photo</h4>
                      
                      {/* Current Profile Photo */}
                      <div className="mb-4">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider mb-2 block">Current Photo</label>
                        <div className="w-32 h-40 bg-surface-secondary rounded-lg border-2 border-[#151515]/20 dark:border-slate-800/60 overflow-hidden">
                          <img
                            src={heroFormData.profilePhotoUrl || "/placeholder-profile.svg"}
                            alt="Current profile photo"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "/placeholder-profile.svg";
                            }}
                          />
                        </div>
                      </div>

                      {/* Upload New Photo */}
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Upload New Photo</label>
                        
                        {!selectedProfileFile ? (
                          <div>
                            <input
                              type="file"
                              id="profile-photo-input"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  // Validate file size (5 MB)
                                  if (file.size > 5 * 1024 * 1024) {
                                    setProfilePhotoUploadError('File size must be less than 5 MB');
                                    return;
                                  }
                                  // Validate file type
                                  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
                                  if (!allowedTypes.includes(file.type)) {
                                    setProfilePhotoUploadError('Only JPEG, PNG, and WebP formats are allowed');
                                    return;
                                  }
                                  
                                  setSelectedProfileFile(file);
                                  setProfilePhotoUploadError(null);
                                  // Create local preview
                                  const previewUrl = URL.createObjectURL(file);
                                  setProfilePhotoPreviewUrl(previewUrl);
                                }
                              }}
                              className="hidden"
                            />
                            <label
                              htmlFor="profile-photo-input"
                              className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-[#151515]/30 dark:border-slate-700/50 rounded-lg cursor-pointer hover:border-[#3b82f6] hover:bg-[#3b82f6]/5 transition-all"
                            >
                              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <p className="font-sans text-sm text-secondary mb-1">Click to upload or drag and drop</p>
                                <p className="font-sans text-xs text-muted">JPEG, PNG, WebP (max 5 MB)</p>
                              </div>
                            </label>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {/* Local Preview */}
                            <div className="relative">
                              <img
                                src={profilePhotoPreviewUrl || ""}
                                alt="Preview"
                                className="w-32 h-40 object-cover rounded-lg border-2 border-[#151515]/20 dark:border-slate-800/60"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedProfileFile(null);
                                  if (profilePhotoPreviewUrl) {
                                    URL.revokeObjectURL(profilePhotoPreviewUrl);
                                    setProfilePhotoPreviewUrl(null);
                                  }
                                  setProfilePhotoUploadError(null);
                                }}
                                className="absolute top-2 right-2 p-1 bg-red-600 hover:bg-red-700 text-white rounded-full cursor-pointer transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                            
                            {/* File Info */}
                            <div className="text-xs text-secondary">
                              <p className="font-bold">{selectedProfileFile.name}</p>
                              <p>{(selectedProfileFile.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                          </div>
                        )}

                        {profilePhotoUploadError && (
                          <p className="font-sans text-xs text-red-600 dark:text-red-400">{profilePhotoUploadError}</p>
                        )}
                      </div>
                    </div>

                    {/* CV Upload Section */}
                    <div className="border-t-2 border-[#151515]/10 dark:border-slate-800/60 pt-4">
                      <h4 className="font-display text-lg font-bold text-primary mb-4">CV / Resume</h4>
                      
                      {/* Current CV */}
                      <div className="mb-4">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider mb-2 block">Current CV</label>
                        {heroFormData.cvUrl && heroFormData.cvUrl !== '#' ? (
                          <div className="flex items-center gap-3 p-3 bg-surface-secondary rounded-lg border-2 border-[#151515]/20 dark:border-slate-800/60">
                            <FileText className="w-5 h-5 text-[#3b82f6]" />
                            <div className="flex-1">
                              <p className="font-sans text-sm font-bold text-primary">CV uploaded</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => window.open(heroFormData.cvUrl, '_blank')}
                              className="px-3 py-1 bg-[#3b82f6] hover:bg-blue-600 text-white font-sans font-bold text-xs rounded-lg transition-colors cursor-pointer"
                            >
                              View Current CV
                            </button>
                          </div>
                        ) : (
                          <p className="font-sans text-sm text-muted">No CV uploaded yet.</p>
                        )}
                      </div>

                      {/* Upload New CV */}
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Upload New CV</label>
                        
                        {!selectedCvFile ? (
                          <div>
                            <input
                              type="file"
                              id="cv-input"
                              accept="application/pdf,.pdf"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  // Validate file size (10 MB)
                                  if (file.size > 10 * 1024 * 1024) {
                                    setCvUploadError('File size must be less than 10 MB');
                                    return;
                                  }
                                  // Validate file type
                                  if (file.type !== 'application/pdf') {
                                    setCvUploadError('Only PDF files are allowed');
                                    return;
                                  }
                                  // Validate file extension
                                  if (!file.name.toLowerCase().endsWith('.pdf')) {
                                    setCvUploadError('Only PDF files are allowed');
                                    return;
                                  }
                                  
                                  setSelectedCvFile(file);
                                  setCvUploadError(null);
                                }
                              }}
                              className="hidden"
                            />
                            <label
                              htmlFor="cv-input"
                              className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-[#151515]/30 dark:border-slate-700/50 rounded-lg cursor-pointer hover:border-[#3b82f6] hover:bg-[#3b82f6]/5 transition-all"
                            >
                              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <p className="font-sans text-sm text-secondary mb-1">Click to upload or drag and drop</p>
                                <p className="font-sans text-xs text-muted">PDF only (max 10 MB)</p>
                              </div>
                            </label>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {/* Selected File Info */}
                            <div className="flex items-center gap-3 p-3 bg-surface-secondary rounded-lg border-2 border-[#151515]/20 dark:border-slate-800/60">
                              <FileText className="w-5 h-5 text-[#3b82f6]" />
                              <div className="flex-1">
                                <p className="font-sans text-sm font-bold text-primary">{selectedCvFile.name}</p>
                                <p className="font-sans text-xs text-muted">{(selectedCvFile.size / 1024 / 1024).toFixed(2)} MB</p>
                                <p className="font-sans text-xs text-[#3b82f6] font-bold">Ready to upload</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedCvFile(null);
                                  setCvUploadError(null);
                                }}
                                className="p-1 bg-red-600 hover:bg-red-700 text-white rounded-full cursor-pointer transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}

                        {cvUploadError && (
                          <p className="font-sans text-xs text-red-600 dark:text-red-400">{cvUploadError}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Profile Photo URL</label>
                      <input
                        type="text"
                        value={heroFormData.profilePhotoUrl}
                        onChange={(e) => setHeroFormData({ ...heroFormData, profilePhotoUrl: e.target.value })}
                        className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        readOnly
                      />
                      <p className="font-sans text-xs text-muted">Auto-updated from upload</p>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Hero Status</label>
                        <input
                          type="text"
                          value={heroFormData.heroStatus}
                          onChange={(e) => setHeroFormData({ ...heroFormData, heroStatus: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Hero Chapter</label>
                        <input
                          type="text"
                          value={heroFormData.heroChapter}
                          onChange={(e) => setHeroFormData({ ...heroFormData, heroChapter: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Hero Watermark</label>
                        <input
                          type="text"
                          value={heroFormData.heroWatermark}
                          onChange={(e) => setHeroFormData({ ...heroFormData, heroWatermark: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                    </div>

                    {/* Social Links */}
                    <div className="border-t-2 border-[#151515]/10 dark:border-slate-800/60 pt-4">
                      <h4 className="font-display text-lg font-bold text-primary mb-4">Social Links</h4>
                      
                      <div className="space-y-4">
                        {/* LinkedIn */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">LinkedIn</label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={heroFormData.socialLinks.linkedin.enabled}
                                onChange={(e) => setHeroFormData({
                                  ...heroFormData,
                                  socialLinks: {
                                    ...heroFormData.socialLinks,
                                    linkedin: { ...heroFormData.socialLinks.linkedin, enabled: e.target.checked }
                                  }
                                })}
                                className="w-4 h-4 accent-[#3b82f6]"
                              />
                              <span className="font-sans text-xs text-secondary">Enabled</span>
                            </label>
                          </div>
                          <input
                            type="text"
                            value={heroFormData.socialLinks.linkedin.url}
                            onChange={(e) => setHeroFormData({
                              ...heroFormData,
                              socialLinks: {
                                ...heroFormData.socialLinks,
                                linkedin: { ...heroFormData.socialLinks.linkedin, url: e.target.value }
                              }
                            })}
                            className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                            placeholder="LinkedIn URL"
                          />
                        </div>

                        {/* Email */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Email</label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={heroFormData.socialLinks.email.enabled}
                                onChange={(e) => setHeroFormData({
                                  ...heroFormData,
                                  socialLinks: {
                                    ...heroFormData.socialLinks,
                                    email: { ...heroFormData.socialLinks.email, enabled: e.target.checked }
                                  }
                                })}
                                className="w-4 h-4 accent-[#3b82f6]"
                              />
                              <span className="font-sans text-xs text-secondary">Enabled</span>
                            </label>
                          </div>
                          <input
                            type="text"
                            value={heroFormData.socialLinks.email.url}
                            onChange={(e) => setHeroFormData({
                              ...heroFormData,
                              socialLinks: {
                                ...heroFormData.socialLinks,
                                email: { ...heroFormData.socialLinks.email, url: e.target.value }
                              }
                            })}
                            className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                            placeholder="mailto:email@example.com"
                          />
                        </div>

                        {/* GitHub */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">GitHub</label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={heroFormData.socialLinks.github.enabled}
                                onChange={(e) => setHeroFormData({
                                  ...heroFormData,
                                  socialLinks: {
                                    ...heroFormData.socialLinks,
                                    github: { ...heroFormData.socialLinks.github, enabled: e.target.checked }
                                  }
                                })}
                                className="w-4 h-4 accent-[#3b82f6]"
                              />
                              <span className="font-sans text-xs text-secondary">Enabled</span>
                            </label>
                          </div>
                          <input
                            type="text"
                            value={heroFormData.socialLinks.github.url}
                            onChange={(e) => setHeroFormData({
                              ...heroFormData,
                              socialLinks: {
                                ...heroFormData.socialLinks,
                                github: { ...heroFormData.socialLinks.github, url: e.target.value }
                              }
                            })}
                            className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                            placeholder="GitHub URL"
                          />
                        </div>

                        {/* Phone */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Phone</label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={heroFormData.socialLinks.phone.enabled}
                                onChange={(e) => setHeroFormData({
                                  ...heroFormData,
                                  socialLinks: {
                                    ...heroFormData.socialLinks,
                                    phone: { ...heroFormData.socialLinks.phone, enabled: e.target.checked }
                                  }
                                })}
                                className="w-4 h-4 accent-[#3b82f6]"
                              />
                              <span className="font-sans text-xs text-secondary">Enabled</span>
                            </label>
                          </div>
                          <input
                            type="text"
                            value={heroFormData.socialLinks.phone.url}
                            onChange={(e) => setHeroFormData({
                              ...heroFormData,
                              socialLinks: {
                                ...heroFormData.socialLinks,
                                phone: { ...heroFormData.socialLinks.phone, url: e.target.value }
                              }
                            })}
                            className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                            placeholder="tel:+1234567890"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Modal Footer */}
                  <div className="sticky bottom-0 bg-surface-primary border-t-2 border-[#151515]/10 dark:border-slate-800/60 p-4 flex justify-end gap-3">
                    <button
                      onClick={() => {
                        setShowEditHeroModal(false);
                        // Clear photo upload state
                        setSelectedProfileFile(null);
                        if (profilePhotoPreviewUrl) {
                          URL.revokeObjectURL(profilePhotoPreviewUrl);
                          setProfilePhotoPreviewUrl(null);
                        }
                        setProfilePhotoUploadError(null);
                        // Clear CV upload state
                        setSelectedCvFile(null);
                        setCvUploadError(null);
                      }}
                      className="px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] text-primary font-sans font-bold text-sm rounded-lg hover:bg-[#151515]/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveHero}
                      disabled={isSavingProfile}
                      className="px-4 py-2 bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-sans font-bold text-sm rounded-lg transition-colors cursor-pointer"
                    >
                      {isUploadingCv ? 'Uploading CV...' : isUploadingProfilePhoto ? 'Uploading photo...' : isSavingProfile ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Edit About Modal */}
        <AnimatePresence>
          {showEditAboutModal && (
            <>
              {/* Full-screen Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    setShowEditAboutModal(false);
                  }
                }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              />
              
              {/* Modal Content */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
              >
                <div className="w-full max-w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]">
                  {/* Modal Header */}
                  <div className="sticky top-0 bg-surface-primary border-b-2 border-[#151515]/10 dark:border-slate-800/60 p-4 flex items-center justify-between z-10">
                    <h3 className="font-display text-xl font-bold text-primary">Edit About</h3>
                    <button
                      onClick={() => setShowEditAboutModal(false)}
                      className="p-2 hover:bg-[#151515]/5 dark:hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5 text-muted" />
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div className="p-6 space-y-4">
                    {profileSaveError && (
                      <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-600 dark:border-red-700 rounded-lg">
                        <p className="font-sans text-sm text-red-700 dark:text-red-300">{profileSaveError}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Section Label</label>
                        <input
                          type="text"
                          value={aboutFormData.aboutSectionLabel}
                          onChange={(e) => setAboutFormData({ ...aboutFormData, aboutSectionLabel: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Heading</label>
                        <input
                          type="text"
                          value={aboutFormData.aboutHeading}
                          onChange={(e) => setAboutFormData({ ...aboutFormData, aboutHeading: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                    </div>

                    {/* Paragraphs */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Paragraphs</label>
                        <button
                          type="button"
                          onClick={() => setAboutFormData({ ...aboutFormData, aboutParagraphs: [...aboutFormData.aboutParagraphs, ''] })}
                          className="px-3 py-1 bg-[#3b82f6] hover:bg-blue-600 text-white font-sans font-bold text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          Add Paragraph
                        </button>
                      </div>
                      <div className="space-y-2">
                        {aboutFormData.aboutParagraphs.map((paragraph, index) => (
                          <div key={index} className="flex gap-2">
                            <textarea
                              value={paragraph}
                              onChange={(e) => {
                                const newParagraphs = [...aboutFormData.aboutParagraphs];
                                newParagraphs[index] = e.target.value;
                                setAboutFormData({ ...aboutFormData, aboutParagraphs: newParagraphs });
                              }}
                              rows={2}
                              className="flex-1 px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary resize-y"
                              placeholder={`Paragraph ${index + 1}`}
                            />
                            {aboutFormData.aboutParagraphs.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const newParagraphs = aboutFormData.aboutParagraphs.filter((_, i) => i !== index);
                                  setAboutFormData({ ...aboutFormData, aboutParagraphs: newParagraphs });
                                }}
                                className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-red-700 dark:hover:border-red-800 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Highlights */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Highlights</label>
                        <button
                          type="button"
                          onClick={() => setAboutFormData({ ...aboutFormData, aboutHighlights: [...aboutFormData.aboutHighlights, { label: '', value: '' }] })}
                          className="px-3 py-1 bg-[#3b82f6] hover:bg-blue-600 text-white font-sans font-bold text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          Add Highlight
                        </button>
                      </div>
                      <div className="space-y-2">
                        {aboutFormData.aboutHighlights.map((highlight, index) => (
                          <div key={index} className="flex gap-2 items-start">
                            <div className="flex-1 grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={highlight.label}
                                onChange={(e) => {
                                  const newHighlights = [...aboutFormData.aboutHighlights];
                                  newHighlights[index] = { ...newHighlights[index], label: e.target.value };
                                  setAboutFormData({ ...aboutFormData, aboutHighlights: newHighlights });
                                }}
                                className="px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                                placeholder="Label"
                              />
                              <input
                                type="text"
                                value={highlight.value}
                                onChange={(e) => {
                                  const newHighlights = [...aboutFormData.aboutHighlights];
                                  newHighlights[index] = { ...newHighlights[index], value: e.target.value };
                                  setAboutFormData({ ...aboutFormData, aboutHighlights: newHighlights });
                                }}
                                className="px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                                placeholder="Value"
                              />
                            </div>
                            {aboutFormData.aboutHighlights.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const newHighlights = aboutFormData.aboutHighlights.filter((_, i) => i !== index);
                                  setAboutFormData({ ...aboutFormData, aboutHighlights: newHighlights });
                                }}
                                className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-red-700 dark:hover:border-red-800 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Card Title</label>
                        <input
                          type="text"
                          value={aboutFormData.aboutCardTitle}
                          onChange={(e) => setAboutFormData({ ...aboutFormData, aboutCardTitle: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Card Subtitle</label>
                        <input
                          type="text"
                          value={aboutFormData.aboutCardSubtitle}
                          onChange={(e) => setAboutFormData({ ...aboutFormData, aboutCardSubtitle: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Education</label>
                        <input
                          type="text"
                          value={aboutFormData.aboutEducation}
                          onChange={(e) => setAboutFormData({ ...aboutFormData, aboutEducation: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Location</label>
                        <input
                          type="text"
                          value={aboutFormData.aboutLocation}
                          onChange={(e) => setAboutFormData({ ...aboutFormData, aboutLocation: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Current Focus</label>
                      <input
                        type="text"
                        value={aboutFormData.aboutCurrentFocus}
                        onChange={(e) => setAboutFormData({ ...aboutFormData, aboutCurrentFocus: e.target.value })}
                        className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Code Block</label>
                      <textarea
                        value={aboutFormData.aboutCodeBlock}
                        onChange={(e) => setAboutFormData({ ...aboutFormData, aboutCodeBlock: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary resize-y font-mono"
                      />
                    </div>
                  </div>

                  {/* Modal Footer */}
                  <div className="sticky bottom-0 bg-surface-primary border-t-2 border-[#151515]/10 dark:border-slate-800/60 p-4 flex justify-end gap-3">
                    <button
                      onClick={() => setShowEditAboutModal(false)}
                      className="px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] text-primary font-sans font-bold text-sm rounded-lg hover:bg-[#151515]/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveAbout}
                      disabled={isSavingProfile}
                      className="px-4 py-2 bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-sans font-bold text-sm rounded-lg transition-colors cursor-pointer"
                    >
                      {isSavingProfile ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Edit Contact Modal */}
        <AnimatePresence>
          {showEditContactModal && (
            <>
              {/* Full-screen Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    setShowEditContactModal(false);
                  }
                }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              />
              
              {/* Modal Content */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
              >
                <div className="w-full max-w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]">
                  {/* Modal Header */}
                  <div className="sticky top-0 bg-surface-primary border-b-2 border-[#151515]/10 dark:border-slate-800/60 p-4 flex items-center justify-between z-10">
                    <h3 className="font-display text-xl font-bold text-primary">Edit Contact</h3>
                    <button
                      onClick={() => setShowEditContactModal(false)}
                      className="p-2 hover:bg-[#151515]/5 dark:hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5 text-muted" />
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div className="p-6 space-y-4">
                    {profileSaveError && (
                      <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-600 dark:border-red-700 rounded-lg">
                        <p className="font-sans text-sm text-red-700 dark:text-red-300">{profileSaveError}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Section Label</label>
                        <input
                          type="text"
                          value={contactFormData.contactSectionLabel}
                          onChange={(e) => setContactFormData({ ...contactFormData, contactSectionLabel: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Heading</label>
                        <input
                          type="text"
                          value={contactFormData.contactHeading}
                          onChange={(e) => setContactFormData({ ...contactFormData, contactHeading: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Subtitle</label>
                      <textarea
                        value={contactFormData.contactSubtitle}
                        onChange={(e) => setContactFormData({ ...contactFormData, contactSubtitle: e.target.value })}
                        rows={2}
                        className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary resize-y"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Info Heading</label>
                        <input
                          type="text"
                          value={contactFormData.contactInfoHeading}
                          onChange={(e) => setContactFormData({ ...contactFormData, contactInfoHeading: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Form Header</label>
                        <input
                          type="text"
                          value={contactFormData.contactFormHeader}
                          onChange={(e) => setContactFormData({ ...contactFormData, contactFormHeader: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Info Description</label>
                      <textarea
                        value={contactFormData.contactInfoDescription}
                        onChange={(e) => setContactFormData({ ...contactFormData, contactInfoDescription: e.target.value })}
                        rows={2}
                        className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary resize-y"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Email</label>
                        <input
                          type="text"
                          value={contactFormData.contactEmail}
                          onChange={(e) => setContactFormData({ ...contactFormData, contactEmail: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Phone</label>
                        <input
                          type="text"
                          value={contactFormData.contactPhone}
                          onChange={(e) => setContactFormData({ ...contactFormData, contactPhone: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="font-sans font-bold text-xs text-primary uppercase tracking-wider">Location</label>
                        <input
                          type="text"
                          value={contactFormData.contactLocation}
                          onChange={(e) => setContactFormData({ ...contactFormData, contactLocation: e.target.value })}
                          className="w-full px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-lg focus:outline-none focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Modal Footer */}
                  <div className="sticky bottom-0 bg-surface-primary border-t-2 border-[#151515]/10 dark:border-slate-800/60 p-4 flex justify-end gap-3">
                    <button
                      onClick={() => setShowEditContactModal(false)}
                      className="px-4 py-2 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] text-primary font-sans font-bold text-sm rounded-lg hover:bg-[#151515]/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveContact}
                      disabled={isSavingProfile}
                      className="px-4 py-2 bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-sans font-bold text-sm rounded-lg transition-colors cursor-pointer"
                    >
                      {isSavingProfile ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* SKILLS MANAGEMENT SECTION */}
        {activeTab === 'skills' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="w-full"
          >
          <div className="mb-6">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-primary mb-2">
                  Skills Management
                </h2>
                <p className="font-sans text-sm text-secondary">
                  Manage the skills displayed on the public portfolio.
                </p>
                {!isLoading && !error && (
                  <p className="font-sans text-xs text-muted mt-1">
                    Total skills: {sortedSkills.length}
                  </p>
                )}
              </div>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowAddForm(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#3b82f6] hover:bg-blue-600 text-white font-sans font-bold text-sm rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Skill</span>
              </motion.button>
            </div>
          </div>

          {/* Success message for visibility toggle */}
          {visibilitySuccessMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`mb-6 p-4 rounded-xl border-2 text-sm font-medium ${
                visibilitySuccessMessage.includes('hidden')
                  ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-700 dark:border-amber-600 text-amber-900 dark:text-amber-200'
                  : 'bg-green-50 dark:bg-green-900/20 border-green-700 dark:border-green-600 text-green-900 dark:text-green-200'
              }`}
            >
              {visibilitySuccessMessage}
            </motion.div>
          )}

          {/* Error message for visibility toggle */}
          {visibilityError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border-2 border-red-700 dark:border-red-800 text-red-800 dark:text-red-200 text-sm font-medium"
            >
              {visibilityError}
            </motion.div>
          )}

          {/* Add Skill Form Modal */}
          <AnimatePresence>
            {showAddForm && (
              <>
                {/* Full-screen Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
                  onClick={(event) => {
                    if (event.target === event.currentTarget) {
                      setShowAddForm(false);
                    }
                  }}
                />
                {/* Modal Positioning Container */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="fixed left-0 right-0 bottom-0 top-[120px] z-[9999] flex items-start justify-center px-4 pb-4"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="add-skill-title"
                >
                  <div 
                    className="w-full max-w-full sm:max-w-2xl max-h-[calc(100dvh-136px)] rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] flex flex-col overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Modal Header */}
                    <div className="flex-shrink-0 bg-surface-primary border-b border-[#151515]/10 dark:border-[#2D2D35]/10 p-6 sm:p-8 pb-4">
                      <div className="flex items-center justify-between">
                        <h3 id="add-skill-title" className="font-display text-xl font-bold text-primary">
                          Add New Skill
                        </h3>
                        <button
                          type="button"
                          onClick={() => setShowAddForm(false)}
                          aria-label="Close modal"
                          className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                        >
                          <X className="w-5 h-5 text-muted" />
                        </button>
                      </div>
                    </div>

                    {/* Scrollable Content */}
                    <div className="flex-1 overflow-y-auto p-6 sm:p-8 pt-4">
                      {/* Success message */}
                      {successMessage && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 text-sm font-medium"
                        >
                          {successMessage}
                        </motion.div>
                      )}

                      {/* Form error */}
                      {formError && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-700 dark:border-red-800 text-red-800 dark:text-red-200 text-sm font-medium"
                        >
                          {formError}
                        </motion.div>
                      )}

                      <form onSubmit={handleAddSkill} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Name */}
                          <div>
                            <label htmlFor="name" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                              Name *
                            </label>
                            <input
                              type="text"
                              id="name"
                              name="name"
                              value={formData.name}
                              onChange={handleFormChange}
                              disabled={isSubmitting}
                              className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all disabled:opacity-50"
                              placeholder="e.g., React"
                            />
                          </div>

                          {/* Category */}
                          <div>
                            <label htmlFor="category" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                              Category *
                            </label>
                            <select
                              id="category"
                              name="category"
                              value={formData.category}
                              onChange={handleFormChange}
                              disabled={isSubmitting}
                              className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50 cursor-pointer"
                            >
                              <option value="Languages">Languages</option>
                              <option value="Frontend">Frontend</option>
                              <option value="Backend">Backend</option>
                              <option value="Databases">Databases</option>
                              <option value="Tools">Tools</option>
                            </select>
                          </div>
                        </div>

                        {/* Description */}
                        <div>
                          <label htmlFor="description" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Description *
                          </label>
                          <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleFormChange}
                            disabled={isSubmitting}
                            rows={3}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all disabled:opacity-50 resize-none"
                            placeholder="Brief description of the skill"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Icon */}
                          <div>
                            <label htmlFor="icon" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                              Icon *
                            </label>
                            <input
                              type="text"
                              id="icon"
                              name="icon"
                              value={formData.icon}
                              onChange={handleFormChange}
                              disabled={isSubmitting}
                              className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all disabled:opacity-50"
                              placeholder="java, react, mongodb, github"
                            />
                            <p className="font-sans text-xs text-muted mt-1">
                              Use lowercase icon names
                            </p>
                          </div>

                          {/* Order */}
                          <div>
                            <label htmlFor="order" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                              Order *
                            </label>
                            <input
                              type="number"
                              id="order"
                              name="order"
                              value={formData.order}
                              onChange={handleFormChange}
                              disabled={isSubmitting}
                              min="0"
                              className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                            />
                          </div>
                        </div>

                        {/* Visible */}
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            id="isVisible"
                            name="isVisible"
                            checked={formData.isVisible}
                            onChange={handleFormChange}
                            disabled={isSubmitting}
                            className="w-5 h-5 rounded border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary text-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer disabled:opacity-50"
                          />
                          <label htmlFor="isVisible" className="font-sans text-sm text-secondary cursor-pointer">
                            Visible on public portfolio
                          </label>
                        </div>

                        {/* Submit button */}
                        <div className="flex gap-3 pt-2">
                          <motion.button
                            type="submit"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            disabled={isSubmitting}
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-75 text-white font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:cursor-not-allowed"
                          >
                            {isSubmitting ? (
                              <>
                                <RefreshCw className="w-4 h-4 animate-spin" />
                                <span>Adding...</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-4 h-4" />
                                <span>Add Skill</span>
                              </>
                            )}
                          </motion.button>
                          <button
                            type="button"
                            onClick={() => setShowAddForm(false)}
                            disabled={isSubmitting}
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-surface-primary hover:bg-[#151515]/5 dark:hover:bg-white/5 text-primary font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <span>Cancel</span>
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Loading state */}
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center gap-4">
                <RefreshCw className="w-8 h-8 text-[#3b82f6] animate-spin" />
                <p className="font-sans text-sm text-secondary">Loading skills...</p>
              </div>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="rounded-xl border-2 border-red-700 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-sans text-sm font-semibold mb-3 text-[#991B1B] dark:text-[#FCA5A5]">
                    {error}
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={fetchSkills}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#3b82f6] hover:bg-blue-600 text-white font-sans font-bold text-sm rounded-lg border-2 border-[#151515] shadow-[2px_2px_0px_0px_#151515] cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Retry</span>
                  </motion.button>
                </div>
              </div>
            </div>
          )}

          {/* Empty state */}
          {!isLoading && !error && sortedSkills.length === 0 && (
            <div className="rounded-xl border-2 border-[#151515]/20 dark:border-slate-800/60 bg-surface-primary/50 p-12 text-center">
              <LayoutGrid className="w-12 h-12 text-muted mx-auto mb-4" />
              <p className="font-sans text-base text-secondary">
                No skills have been added yet.
              </p>
            </div>
          )}

          {/* Skills list */}
          {!isLoading && !error && sortedSkills.length > 0 && (
            <div className="space-y-4">
              {sortedSkills.map((skill) => {
                const iconMeta = getSkillIconMeta(skill.icon);
                const IconComponent = iconMeta.component;
                return (
                  <motion.div
                    key={skill._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary p-4 sm:p-6 shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] transition-all duration-300"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                      {/* Icon */}
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 rounded-lg border-2 border-[#151515] dark:border-[#2D2D35] flex items-center justify-center" style={{ backgroundColor: hexToRgba(iconMeta.color, 0.12) }}>
                          <IconComponent className="w-6 h-6" style={{ color: iconMeta.color }} />
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                          <h3 className="font-display text-lg font-bold text-primary">
                            {skill.name}
                          </h3>
                          <div className="flex flex-col gap-2 items-start sm:items-end">
                            {/* Status row */}
                            <div className="flex items-center gap-2">
                              {/* Visibility badge */}
                              <span className={`inline-flex items-center justify-center w-fit gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase border border-[#151515] dark:border-[#2D2D35] ${
                                skill.isVisible
                                  ? 'bg-green-500 text-white'
                                  : 'bg-slate-500 text-white'
                              }`}>
                                {skill.isVisible ? (
                                  <>
                                    <Eye className="w-3 h-3" />
                                    VISIBLE
                                  </>
                                ) : (
                                  <>
                                    <EyeOff className="w-3 h-3" />
                                    HIDDEN
                                  </>
                                )}
                              </span>
                              {/* Order badge */}
                              <span className="inline-flex items-center px-2 py-1 rounded-full bg-[#3b82f6]/10 text-[#3b82f6] text-xs font-semibold border border-[#3b82f6]/20">
                                Order: {skill.order}
                              </span>
                            </div>
                            {/* Action row */}
                            <div className="flex items-center gap-2">
                              {/* Edit button */}
                              <motion.button
                                type="button"
                                whileHover={{ y: -2 }}
                                whileTap={{ y: 0 }}
                                onClick={() => handleEditClick(skill)}
                                aria-label="Edit skill"
                                title="Edit skill"
                                className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </motion.button>
                              {/* Visibility toggle button */}
                              <motion.button
                                type="button"
                                whileHover={{ y: -2 }}
                                whileTap={{ y: 0 }}
                                onClick={() => handleVisibilityToggle(skill)}
                                disabled={togglingSkillId === skill._id}
                                className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer disabled:opacity-50"
                              >
                                {togglingSkillId === skill._id ? (
                                  <RefreshCw className="w-4 h-4 animate-spin" />
                                ) : skill.isVisible ? (
                                  <EyeOff className="w-4 h-4" />
                                ) : (
                                  <Eye className="w-4 h-4" />
                                )}
                              </motion.button>
                              {/* Delete button */}
                              <motion.button
                                type="button"
                                whileHover={{ y: -2 }}
                                whileTap={{ y: 0 }}
                                onClick={() => handleDeleteClick(skill)}
                                aria-label="Delete skill"
                                title="Delete skill"
                                className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-red-700 dark:hover:border-red-800 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </motion.button>
                            </div>
                          </div>
                        </div>

                        <p className="font-sans text-sm text-secondary mb-2">
                          {skill.description}
                        </p>

                        <div className="flex flex-wrap gap-2">
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#151515]/5 dark:bg-white/5 text-xs font-medium text-muted">
                            {skill.category}
                          </span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#151515]/5 dark:bg-white/5 text-xs font-mono text-muted">
                            {skill.icon}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
        )}

        {/* Edit Skill Modal */}
        <AnimatePresence>
          {showEditSkillForm && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
                onClick={(event) => {
                  if (event.target === event.currentTarget) {
                    handleCancelEdit();
                  }
                }}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="fixed left-0 right-0 bottom-0 top-[120px] z-[9999] flex items-start justify-center px-4 pb-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-skill-title"
              >
                <div 
                  className="w-full max-w-full sm:max-w-2xl max-h-[calc(100dvh-136px)] rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] flex flex-col overflow-hidden"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Modal Header */}
                  <div className="flex-shrink-0 bg-surface-primary border-b border-[#151515]/10 dark:border-[#2D2D35]/10 p-6 sm:p-8 pb-4">
                    <div className="flex items-center justify-between">
                      <h3 id="edit-skill-title" className="font-display text-xl font-bold text-primary">
                        Edit Skill
                      </h3>
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        aria-label="Close modal"
                        className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                      >
                        <X className="w-5 h-5 text-muted" />
                      </button>
                    </div>
                  </div>

                  {/* Scrollable Content */}
                  <div className="flex-1 overflow-y-auto p-6 sm:p-8 pt-4">
                    {/* Form error */}
                    {editFormError && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-700 dark:border-red-800 text-red-800 dark:text-red-200 text-sm font-medium"
                      >
                        {editFormError}
                      </motion.div>
                    )}

                    {/* Form success */}
                    {editSuccessMessage && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 text-sm font-medium"
                      >
                        {editSuccessMessage}
                      </motion.div>
                    )}

                    <form onSubmit={handleUpdateSkill} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Name */}
                        <div>
                          <label htmlFor="edit-skill-name" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Name *
                          </label>
                          <input
                            type="text"
                            id="edit-skill-name"
                            name="name"
                            value={editFormData.name}
                            onChange={handleEditFormChange}
                            disabled={isEditing}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all disabled:opacity-50"
                            placeholder="e.g., React"
                          />
                        </div>

                        {/* Category */}
                        <div>
                          <label htmlFor="edit-skill-category" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Category *
                          </label>
                          <select
                            id="edit-skill-category"
                            name="category"
                            value={editFormData.category}
                            onChange={handleEditFormChange}
                            disabled={isEditing}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50 cursor-pointer"
                          >
                            <option value="Languages">Languages</option>
                            <option value="Frontend">Frontend</option>
                            <option value="Backend">Backend</option>
                            <option value="Databases">Databases</option>
                            <option value="Tools">Tools</option>
                          </select>
                        </div>
                      </div>

                      {/* Description */}
                      <div>
                        <label htmlFor="edit-skill-description" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                          Description *
                        </label>
                        <textarea
                          id="edit-skill-description"
                          name="description"
                          value={editFormData.description}
                          onChange={handleEditFormChange}
                          disabled={isEditing}
                          rows={3}
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all disabled:opacity-50 resize-none"
                          placeholder="Brief description of the skill"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Icon */}
                        <div>
                          <label htmlFor="edit-skill-icon" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Icon *
                          </label>
                          <input
                            type="text"
                            id="edit-skill-icon"
                            name="icon"
                            value={editFormData.icon}
                            onChange={handleEditFormChange}
                            disabled={isEditing}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all disabled:opacity-50"
                            placeholder="java, react, mongodb, github"
                          />
                        </div>

                        {/* Order */}
                        <div>
                          <label htmlFor="edit-skill-order" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Order *
                          </label>
                          <input
                            type="number"
                            id="edit-skill-order"
                            name="order"
                            value={editFormData.order}
                            onChange={handleEditFormChange}
                            disabled={isEditing}
                            min="0"
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>
                      </div>

                      {/* Visible */}
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id="edit-skill-isVisible"
                          name="isVisible"
                          checked={editFormData.isVisible}
                          onChange={handleEditFormChange}
                          disabled={isEditing}
                          className="w-5 h-5 rounded border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary text-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer disabled:opacity-50"
                        />
                        <label htmlFor="edit-skill-isVisible" className="font-sans text-sm text-secondary cursor-pointer">
                          Visible on public portfolio
                        </label>
                      </div>

                      {/* Submit button */}
                      <div className="flex gap-3 pt-2">
                        <motion.button
                          type="submit"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          disabled={isEditing}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-75 text-white font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:cursor-not-allowed"
                        >
                          {isEditing ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Updating...</span>
                            </>
                          ) : (
                            <>
                              <Pencil className="w-4 h-4" />
                              <span>Update Skill</span>
                            </>
                          )}
                        </motion.button>
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          disabled={isEditing}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-surface-primary hover:bg-[#151515]/5 dark:hover:bg-white/5 text-primary font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <span>Cancel</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Shared Delete Confirmation Dialog for Skills */}
        <DeleteConfirmationDialog
          isOpen={deletingSkillId !== null}
          title="Delete Skill?"
          primaryTarget={skills.find(s => s._id === deletingSkillId)?.name || ''}
          warningMessage="This action cannot be undone. This skill will be permanently removed."
          isDeleting={isDeleting}
          onCancel={handleCancelDelete}
          onConfirm={handleConfirmDelete}
        />

        {/* EDUCATION MANAGEMENT SECTION */}
        {activeTab === 'education' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="w-full"
          >
            <div className="mb-6">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-primary mb-2">
                    Education Management
                  </h2>
                  <p className="font-sans text-sm text-secondary">
                    Manage the education timeline displayed on the public portfolio.
                  </p>
                  {!isEducationLoading && !educationError && (
                    <p className="font-sans text-xs text-muted mt-1">
                      Total education entries: {education.length}
                    </p>
                  )}
                </div>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowAddEducationForm(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#3b82f6] hover:bg-blue-600 text-white font-sans font-bold text-sm rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Education</span>
                </motion.button>
              </div>
            </div>

            {/* Success message */}
            {educationSuccessMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border-2 border-green-700 dark:border-green-800 text-green-800 dark:text-green-200 text-sm font-medium"
              >
                {educationSuccessMessage}
              </motion.div>
            )}

            {/* Add Education Form Modal */}
            <AnimatePresence>
              {showAddEducationForm && (
                <>
                  {/* Full-screen Backdrop */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
                    onClick={(event) => {
                      if (event.target === event.currentTarget) {
                        setShowAddEducationForm(false);
                      }
                    }}
                  />
                  {/* Modal Positioning Container */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="fixed left-0 right-0 bottom-0 top-[120px] z-[9999] flex items-start justify-center px-4 pb-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="add-education-title"
                  >
                    <div 
                      className="w-full max-w-full sm:max-w-2xl max-h-[calc(100dvh-136px)] rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] flex flex-col overflow-hidden"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Modal Header */}
                      <div className="flex-shrink-0 bg-surface-primary border-b border-[#151515]/10 dark:border-[#2D2D35]/10 p-6 sm:p-8 pb-4">
                        <div className="flex items-center justify-between">
                          <h3 id="add-education-title" className="font-display text-xl font-bold text-primary">
                            Add New Education
                          </h3>
                          <button
                            type="button"
                            onClick={() => {
                              setShowAddEducationForm(false);
                              setEducationFormData({
                                level: '',
                                degree: '',
                                course: '',
                                institution: '',
                                location: '',
                                startYear: '',
                                endYear: '',
                                current: false,
                                score: '',
                                description: '',
                                order: 0,
                                isVisible: true
                              });
                            }}
                            aria-label="Close modal"
                            className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                          >
                            <X className="w-5 h-5 text-muted" />
                          </button>
                        </div>
                      </div>

                      {/* Scrollable Content */}
                      <div className="flex-1 overflow-y-auto p-6 sm:p-8 pt-4">
                        {/* Form error */}
                        {educationFormError && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-700 dark:border-red-800 text-sm font-semibold"
                            style={{ color: '#991B1B' }}
                          >
                            {educationFormError}
                          </motion.div>
                        )}

                        <form onSubmit={handleAddEducation} className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Level */}
                            <div>
                              <label htmlFor="education-level" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                Level *
                              </label>
                              <select
                                id="education-level"
                                name="level"
                                value={educationFormData.level}
                                onChange={handleEducationFormChange}
                                disabled={isEducationSubmitting}
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              >
                                <option value="" disabled>
                                  Select education level
                                </option>
                                <option value="PHD">Doctorate / Ph.D.</option>
                                <option value="PG">Postgraduate</option>
                                <option value="UG">Undergraduate</option>
                                <option value="DIPLOMA">Diploma</option>
                                <option value="HSC">Higher Secondary</option>
                                <option value="SSLC">Secondary School</option>
                                <option value="CERTIFICATION">Certification Program</option>
                                <option value="OTHER">Other Education</option>
                              </select>
                            </div>

                            {/* Degree */}
                            <div>
                              <label htmlFor="education-degree" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                Degree *
                              </label>
                              <input
                                type="text"
                                id="education-degree"
                                name="degree"
                                value={educationFormData.degree}
                                onChange={handleEducationFormChange}
                                disabled={isEducationSubmitting}
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              />
                            </div>

                            {/* Course */}
                            <div>
                              <label htmlFor="education-course" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                Course
                              </label>
                              <input
                                type="text"
                                id="education-course"
                                name="course"
                                value={educationFormData.course}
                                onChange={handleEducationFormChange}
                                disabled={isEducationSubmitting}
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              />
                            </div>

                            {/* Institution */}
                            <div>
                              <label htmlFor="education-institution" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                Institution *
                              </label>
                              <input
                                type="text"
                                id="education-institution"
                                name="institution"
                                value={educationFormData.institution}
                                onChange={handleEducationFormChange}
                                disabled={isEducationSubmitting}
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              />
                            </div>

                            {/* Location */}
                            <div>
                              <label htmlFor="education-location" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                Location *
                              </label>
                              <input
                                type="text"
                                id="education-location"
                                name="location"
                                value={educationFormData.location}
                                onChange={handleEducationFormChange}
                                disabled={isEducationSubmitting}
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              />
                            </div>

                            {/* Start Year */}
                            <div>
                              <label htmlFor="education-startYear" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                Start Year *
                              </label>
                              <input
                                type="text"
                                id="education-startYear"
                                name="startYear"
                                value={educationFormData.startYear}
                                onChange={handleEducationFormChange}
                                disabled={isEducationSubmitting}
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              />
                            </div>

                            {/* End Year */}
                            <div>
                              <label htmlFor="education-endYear" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                End Year *
                              </label>
                              <input
                                type="text"
                                id="education-endYear"
                                name="endYear"
                                value={educationFormData.endYear}
                                onChange={handleEducationFormChange}
                                disabled={isEducationSubmitting || educationFormData.current}
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              />
                            </div>

                            {/* Score */}
                            <div>
                              <label htmlFor="education-score" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                Score
                              </label>
                              <input
                                type="text"
                                id="education-score"
                                name="score"
                                value={educationFormData.score}
                                onChange={handleEducationFormChange}
                                disabled={isEducationSubmitting}
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              />
                            </div>

                            {/* Order */}
                            <div>
                              <label htmlFor="education-order" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                Order *
                              </label>
                              <input
                                type="number"
                                id="education-order"
                                name="order"
                                value={educationFormData.order}
                                onChange={handleEducationFormChange}
                                disabled={isEducationSubmitting}
                                min="0"
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              />
                            </div>

                            {/* Current */}
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                id="education-current"
                                name="current"
                                checked={educationFormData.current}
                                onChange={handleEducationFormChange}
                                disabled={isEducationSubmitting}
                                className="w-5 h-5 rounded border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary text-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer disabled:opacity-50"
                              />
                              <label htmlFor="education-current" className="font-sans text-sm text-secondary cursor-pointer">
                                Currently studying
                              </label>
                            </div>

                            {/* Visible */}
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                id="education-isVisible"
                                name="isVisible"
                                checked={educationFormData.isVisible}
                                onChange={handleEducationFormChange}
                                disabled={isEducationSubmitting}
                                className="w-5 h-5 rounded border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary text-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer disabled:opacity-50"
                              />
                              <label htmlFor="education-isVisible" className="font-sans text-sm text-secondary cursor-pointer">
                                Visible on public portfolio
                              </label>
                            </div>
                          </div>

                          {/* Description - full width */}
                          <div>
                            <label htmlFor="education-description" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                              Description *
                            </label>
                            <textarea
                              id="education-description"
                              name="description"
                              value={educationFormData.description}
                              onChange={handleEducationFormChange}
                              disabled={isEducationSubmitting}
                              rows={4}
                              className="w-full px-4 py-3 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all resize-y disabled:opacity-50"
                            />
                          </div>

                          {/* Submit button */}
                          <div className="flex gap-3 pt-2">
                            <motion.button
                              type="submit"
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              disabled={isEducationSubmitting}
                              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-75 text-white font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:cursor-not-allowed"
                            >
                              {isEducationSubmitting ? (
                                <>
                                  <RefreshCw className="w-4 h-4 animate-spin" />
                                  <span>Adding...</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-4 h-4" />
                                  <span>Add Education</span>
                                </>
                              )}
                            </motion.button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowAddEducationForm(false);
                                setEducationFormData({
                                  level: '',
                                  degree: '',
                                  course: '',
                                  institution: '',
                                  location: '',
                                  startYear: '',
                                  endYear: '',
                                  current: false,
                                  score: '',
                                  description: '',
                                  order: 0,
                                  isVisible: true
                                });
                              }}
                              disabled={isEducationSubmitting}
                              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-surface-primary hover:bg-[#151515]/5 dark:hover:bg-white/5 text-primary font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <span>Cancel</span>
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            {/* Edit Education Modal */}
            <AnimatePresence>
              {editingEducationId && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
                    onClick={handleCancelEditEducation}
                  />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="fixed left-0 right-0 bottom-0 top-[120px] z-[9999] flex items-start justify-center px-4 pb-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="edit-education-title"
                  >
                    <div 
                      className="w-full max-w-full sm:max-w-2xl max-h-[calc(100dvh-136px)] rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] flex flex-col overflow-hidden"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Modal Header */}
                      <div className="flex-shrink-0 bg-surface-primary border-b border-[#151515]/10 dark:border-[#2D2D35]/10 p-6 sm:p-8 pb-4">
                        <div className="flex items-center justify-between">
                          <h3 id="edit-education-title" className="font-display text-xl font-bold text-primary">
                            Edit Education
                          </h3>
                          <button
                            type="button"
                            onClick={handleCancelEditEducation}
                            aria-label="Close modal"
                            className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                          >
                            <X className="w-5 h-5 text-muted" />
                          </button>
                        </div>
                      </div>

                      {/* Scrollable Content */}
                      <div className="flex-1 overflow-y-auto p-6 sm:p-8 pt-4">
                        {/* Form error */}
                        {editEducationFormError && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-700 dark:border-red-800 text-sm font-semibold"
                            style={{ color: '#991B1B' }}
                          >
                            {editEducationFormError}
                          </motion.div>
                        )}

                        {/* Form success */}
                        {editEducationSuccessMessage && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-700 dark:border-green-800 text-sm font-semibold"
                            style={{ color: '#166534' }}
                          >
                            {editEducationSuccessMessage}
                          </motion.div>
                        )}

                        <form onSubmit={handleEditEducationSubmit} className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Level */}
                            <div>
                              <label htmlFor="edit-education-level" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                Level *
                              </label>
                              <select
                                id="edit-education-level"
                                name="level"
                                value={editEducationFormData.level}
                                onChange={handleEditEducationFormChange}
                                disabled={isEditingEducation}
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              >
                                <option value="PHD">Doctorate / Ph.D.</option>
                                <option value="PG">Postgraduate</option>
                                <option value="UG">Undergraduate</option>
                                <option value="DIPLOMA">Diploma</option>
                                <option value="HSC">Higher Secondary</option>
                                <option value="SSLC">Secondary School</option>
                                <option value="CERTIFICATION">Certification Program</option>
                                <option value="OTHER">Other Education</option>
                              </select>
                            </div>

                            {/* Degree */}
                            <div>
                              <label htmlFor="edit-education-degree" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                Degree *
                              </label>
                              <input
                                type="text"
                                id="edit-education-degree"
                                name="degree"
                                value={editEducationFormData.degree}
                                onChange={handleEditEducationFormChange}
                                disabled={isEditingEducation}
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              />
                            </div>

                            {/* Course */}
                            <div>
                              <label htmlFor="edit-education-course" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                Course
                              </label>
                              <input
                                type="text"
                                id="edit-education-course"
                                name="course"
                                value={editEducationFormData.course}
                                onChange={handleEditEducationFormChange}
                                disabled={isEditingEducation}
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              />
                            </div>

                            {/* Institution */}
                            <div>
                              <label htmlFor="edit-education-institution" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                Institution *
                              </label>
                              <input
                                type="text"
                                id="edit-education-institution"
                                name="institution"
                                value={editEducationFormData.institution}
                                onChange={handleEditEducationFormChange}
                                disabled={isEditingEducation}
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              />
                            </div>

                            {/* Location */}
                            <div>
                              <label htmlFor="edit-education-location" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                Location *
                              </label>
                              <input
                                type="text"
                                id="edit-education-location"
                                name="location"
                                value={editEducationFormData.location}
                                onChange={handleEditEducationFormChange}
                                disabled={isEditingEducation}
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              />
                            </div>

                            {/* Start Year */}
                            <div>
                              <label htmlFor="edit-education-startYear" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                Start Year *
                              </label>
                              <input
                                type="text"
                                id="edit-education-startYear"
                                name="startYear"
                                value={editEducationFormData.startYear}
                                onChange={handleEditEducationFormChange}
                                disabled={isEditingEducation}
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              />
                            </div>

                            {/* End Year */}
                            <div>
                              <label htmlFor="edit-education-endYear" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                End Year *
                              </label>
                              <input
                                type="text"
                                id="edit-education-endYear"
                                name="endYear"
                                value={editEducationFormData.endYear}
                                onChange={handleEditEducationFormChange}
                                disabled={isEditingEducation || editEducationFormData.current}
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              />
                            </div>

                            {/* Score */}
                            <div>
                              <label htmlFor="edit-education-score" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                Score
                              </label>
                              <input
                                type="text"
                                id="edit-education-score"
                                name="score"
                                value={editEducationFormData.score}
                                onChange={handleEditEducationFormChange}
                                disabled={isEditingEducation}
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              />
                            </div>

                            {/* Order */}
                            <div>
                              <label htmlFor="edit-education-order" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                Order *
                              </label>
                              <input
                                type="number"
                                id="edit-education-order"
                                name="order"
                                value={editEducationFormData.order}
                                onChange={handleEditEducationFormChange}
                                disabled={isEditingEducation}
                                min="0"
                                className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                              />
                            </div>

                            {/* Current */}
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                id="edit-education-current"
                                name="current"
                                checked={editEducationFormData.current}
                                onChange={handleEditEducationFormChange}
                                disabled={isEditingEducation}
                                className="w-5 h-5 rounded border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary text-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer disabled:opacity-50"
                              />
                              <label htmlFor="edit-education-current" className="font-sans text-sm text-secondary cursor-pointer">
                                Currently studying
                              </label>
                            </div>

                            {/* Visible */}
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                id="edit-education-isVisible"
                                name="isVisible"
                                checked={editEducationFormData.isVisible}
                                onChange={handleEditEducationFormChange}
                                disabled={isEditingEducation}
                                className="w-5 h-5 rounded border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary text-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer disabled:opacity-50"
                              />
                              <label htmlFor="edit-education-isVisible" className="font-sans text-sm text-secondary cursor-pointer">
                                Visible on public portfolio
                              </label>
                            </div>
                          </div>

                          {/* Description - full width */}
                          <div>
                            <label htmlFor="edit-education-description" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                              Description *
                            </label>
                            <textarea
                              id="edit-education-description"
                              name="description"
                              value={editEducationFormData.description}
                              onChange={handleEditEducationFormChange}
                              disabled={isEditingEducation}
                              rows={4}
                              className="w-full px-4 py-3 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all resize-y disabled:opacity-50"
                            />
                          </div>

                          {/* Submit button */}
                          <div className="flex gap-3 pt-2">
                            <motion.button
                              type="submit"
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              disabled={isEditingEducation}
                              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-75 text-white font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:cursor-not-allowed"
                            >
                              {isEditingEducation ? (
                                <>
                                  <RefreshCw className="w-4 h-4 animate-spin" />
                                  <span>Updating...</span>
                                </>
                              ) : (
                                <>
                                  <Pencil className="w-4 h-4" />
                                  <span>Update Education</span>
                                </>
                              )}
                            </motion.button>
                            <button
                              type="button"
                              onClick={handleCancelEditEducation}
                              disabled={isEditingEducation}
                              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-surface-primary hover:bg-[#151515]/5 dark:hover:bg-white/5 text-primary font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <span>Cancel</span>
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            {/* Loading state */}
            {isEducationLoading && (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="w-8 h-8 text-[#3b82f6] animate-spin" />
              </div>
            )}

            {/* Error state */}
            {educationError && (
              <div className="rounded-xl border-2 border-red-700 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-6 text-center">
                <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
                <p className="font-sans text-base text-red-800 dark:text-red-200 mb-4">
                  {educationError}
                </p>
                <button
                  onClick={fetchEducation}
                  className="px-4 py-2 bg-[#3b82f6] text-white font-sans font-bold text-sm rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_0px_#151515] hover:bg-blue-600 transition-colors cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Empty state */}
            {!isEducationLoading && !educationError && education.length === 0 && (
              <div className="rounded-xl border-2 border-[#151515]/20 dark:border-slate-800/60 bg-surface-primary p-12 text-center">
                <GraduationCap className="w-16 h-16 text-muted mx-auto mb-4" />
                <p className="font-sans text-base text-secondary mb-2">
                  No education entries have been added yet.
                </p>
                <p className="font-sans text-sm text-muted">
                  Education management features coming soon.
                </p>
              </div>
            )}

            {/* Education list */}
            {!isEducationLoading && !educationError && education.length > 0 && (
              <>
                {/* Success message for visibility toggle */}
                <AnimatePresence>
                  {educationVisibilitySuccessMessage && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className={`mb-6 p-4 rounded-xl border-2 text-sm font-medium ${
                        educationVisibilitySuccessMessage.includes('hidden')
                          ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-700 dark:border-amber-600 text-amber-900 dark:text-amber-200'
                          : 'bg-green-50 dark:bg-green-900/20 border-green-700 dark:border-green-600 text-green-900 dark:text-green-200'
                      }`}
                    >
                      {educationVisibilitySuccessMessage}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Error message for visibility toggle */}
                {educationVisibilityError && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 rounded-xl border-2 border-red-700 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-sm font-medium text-red-900 dark:text-red-200"
                  >
                    {educationVisibilityError}
                  </motion.div>
                )}

                <div className="space-y-4">
                {education.map((edu) => (
                  <motion.div
                    key={edu._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary p-4 sm:p-6 shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] transition-all duration-300"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#3b82f6] text-white border border-[#151515] dark:border-[#2D2D35]">
                          {getEducationLevelLabel(edu.level)}
                        </span>
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-2">
                            <span className={`inline-flex items-center justify-center w-fit gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase border border-[#151515] dark:border-[#2D2D35] ${
                              edu.isVisible
                                ? 'bg-green-500 text-white'
                                : 'bg-slate-500 text-white'
                            }`}>
                              {edu.isVisible ? (
                                <>
                                  <Eye className="w-3 h-3" />
                                  VISIBLE
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3 h-3" />
                                  HIDDEN
                                </>
                              )}
                            </span>
                            <span className="inline-flex items-center px-2 py-1 rounded-full bg-[#3b82f6]/10 text-[#3b82f6] text-xs font-semibold border border-[#3b82f6]/20">
                              Order: {edu.order}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <motion.button
                              onClick={() => handleEditEducationClick(edu)}
                              aria-label="Edit education"
                              title="Edit education"
                              whileHover={{ y: -2 }}
                              whileTap={{ y: 0 }}
                              className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </motion.button>
                            <motion.button
                              type="button"
                              whileHover={{ y: -2 }}
                              whileTap={{ y: 0 }}
                              onClick={() => handleEducationVisibilityToggle(edu)}
                              disabled={togglingEducationId === edu._id}
                              className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {togglingEducationId === edu._id ? (
                                <RefreshCw className="w-4 h-4 animate-spin" />
                              ) : edu.isVisible ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </motion.button>
                            <motion.button
                              type="button"
                              whileHover={{ y: -2 }}
                              whileTap={{ y: 0 }}
                              onClick={() => handleEducationDeleteClick(edu)}
                              aria-label="Delete education"
                              title="Delete education"
                              className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-red-700 dark:hover:border-red-800 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </motion.button>
                          </div>
                        </div>
                      </div>

                      <h3 className="font-display text-lg font-bold text-primary">
                        {edu.degree}
                      </h3>

                      {edu.course && (
                        <p className="font-sans text-sm font-semibold text-secondary">
                          {edu.course}
                        </p>
                      )}

                      <p className="font-sans text-sm text-primary font-semibold">
                        {edu.institution}
                      </p>

                      <div className="flex flex-wrap gap-4 text-xs text-muted font-semibold">
                        <div className="flex items-center gap-1">
                          <span>{edu.location}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span>{edu.startYear} — {edu.endYear}</span>
                        </div>
                        {edu.score && (
                          <div className="flex items-center gap-1">
                            <span>Score: {edu.score}</span>
                          </div>
                        )}
                      </div>

                      <p className="font-sans text-xs text-secondary leading-relaxed border-t-2 border-[#151515]/10 dark:border-[#2D2D35] pt-3">
                        {edu.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
              </>
            )}
          </motion.div>
        )}

        {/* Shared Delete Confirmation Dialog for Education */}
        <DeleteConfirmationDialog
          isOpen={deletingEducationId !== null}
          title="Delete Education Entry?"
          primaryTarget={education.find(e => e._id === deletingEducationId)?.degree || ''}
          secondaryTarget={education.find(e => e._id === deletingEducationId)?.institution || ''}
          warningMessage="This action cannot be undone. This education entry will be permanently removed."
          isDeleting={isDeletingEducation}
          onCancel={handleCancelEducationDelete}
          onConfirm={handleConfirmEducationDelete}
        />

        {/* EXPERIENCE MANAGEMENT SECTION */}
        {activeTab === 'experience' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="w-full"
          >
            <div className="mb-6">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-primary mb-2">
                    Experience Management
                  </h2>
                  <p className="font-sans text-sm text-secondary">
                    Manage the work experience displayed on the public portfolio.
                  </p>
                  {!isExperiencesLoading && !experiencesError && (
                    <p className="font-sans text-xs text-muted mt-1">
                      Total experiences: {experiences.length}
                    </p>
                  )}
                </div>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowAddExperienceForm(true)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#3b82f6] hover:bg-blue-600 text-white font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm self-start"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Experience</span>
                </motion.button>
              </div>
            </div>

            {/* Success message for visibility toggle */}
            {experienceVisibilitySuccessMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`mb-6 p-4 rounded-xl border-2 text-sm font-medium ${
                  experienceVisibilitySuccessMessage.includes('hidden')
                    ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-700 dark:border-amber-600 text-amber-900 dark:text-amber-200'
                    : 'bg-green-50 dark:bg-green-900/20 border-green-700 dark:border-green-600 text-green-900 dark:text-green-200'
                }`}
              >
                {experienceVisibilitySuccessMessage}
              </motion.div>
            )}

            {/* Success message for add/edit/delete */}
            {experienceSuccessMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-4 rounded-xl border-2 bg-green-50 dark:bg-green-900/20 border-green-700 dark:border-green-600 text-green-900 dark:text-green-200 text-sm font-medium"
              >
                {experienceSuccessMessage}
              </motion.div>
            )}

            {/* Loading state */}
            {isExperiencesLoading && (
              <div className="w-full text-center py-20 border-2 border-[#151515]/10 dark:border-slate-800/60 bg-surface-primary rounded-xl flex flex-col items-center justify-center space-y-4">
                <RefreshCw className="w-8 h-8 text-[#3b82f6] animate-spin" />
                <p className="font-sans font-semibold text-primary">Loading experiences...</p>
              </div>
            )}

            {/* Error state */}
            {experiencesError && (
              <div className="w-full text-center py-20 border-2 border-[#151515]/10 dark:border-slate-800/60 bg-surface-primary rounded-xl flex flex-col items-center justify-center space-y-4">
                <AlertCircle className="w-12 h-12 text-red-500" />
                <p className="font-sans font-extrabold text-primary text-lg">{experiencesError}</p>
                <button
                  onClick={fetchExperiences}
                  className="px-4 py-2 bg-[#3b82f6] text-white font-sans font-bold text-sm rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_0px_#151515] hover:bg-blue-600 transition-colors cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Empty state */}
            {!isExperiencesLoading && !experiencesError && experiences.length === 0 && (
              <div className="w-full text-center py-20 border-2 border-[#151515]/10 dark:border-slate-800/60 bg-surface-primary rounded-xl flex flex-col items-center justify-center space-y-4 shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]">
                <p className="font-sans font-extrabold text-primary text-lg">No experience available yet.</p>
              </div>
            )}

            {/* Experience list */}
            {!isExperiencesLoading && !experiencesError && experiences.length > 0 && (
              <div className="grid grid-cols-1 gap-6">
                {experiences.map((experience) => (
                  <motion.div
                    key={experience._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary p-4 sm:p-6 shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] transition-all duration-300"
                  >
                    <div className="flex flex-col gap-4">
                      {/* Header */}
                      <div className="px-5 py-4">
                        {/* Top row: employment type and order */}
                        <div className="flex items-center justify-between mb-3">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#3b82f6] text-[#FAF8F2] dark:text-[#F2EFE7] border border-[#151515] dark:border-[#2D2D35]">
                            {experience.employmentType}
                          </span>
                          <span className="text-[10px] font-bold text-muted">
                            Order: {experience.order}
                          </span>
                        </div>

                        {/* Role */}
                        <h3 className="font-display text-lg font-bold text-primary mb-1">
                          {experience.role}
                        </h3>

                        {/* Company */}
                        <p className="font-sans text-sm font-semibold text-secondary mb-2">
                          {experience.companyUrl ? (
                            <a 
                              href={experience.companyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-[#3b82f6] transition-colors flex items-center gap-1"
                            >
                              <span className="font-bold text-primary">{experience.company}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="font-bold text-primary">{experience.company}</span>
                          )}
                        </p>

                        {/* Date range */}
                        <div className="flex items-center gap-1.5 text-[11px] font-sans text-muted font-semibold mb-2">
                          <Calendar className="w-3.5 h-3.5 text-[#3b82f6]" />
                          <span>
                            {experience.currentlyWorking 
                              ? `${experience.startDate} — Present` 
                              : experience.endDate 
                                ? `${experience.startDate} — ${experience.endDate}`
                                : experience.startDate
                            }
                          </span>
                          {experience.currentlyWorking && (
                            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-emerald-500 text-white border border-[#151515] dark:border-[#2D2D35]">
                              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                              PRESENT
                            </span>
                          )}
                        </div>

                        {/* Location if available */}
                        {experience.location && (
                          <div className="flex items-center gap-1 text-[11px] font-sans text-muted font-semibold">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>{experience.location}</span>
                          </div>
                        )}
                      </div>

                      {/* Full-width divider */}
                      <div className="border-t border-[#151515]/10 dark:border-[#2D2D35]/10" />

                      {/* Body */}
                      <div className="p-5 pt-4">
                        {/* Description */}
                        <p className="font-sans text-xs text-secondary leading-relaxed mb-4">
                          {experience.description}
                        </p>

                        {/* Technology tags */}
                        {experience.technologies && experience.technologies.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {experience.technologies.map((tech, idx) => (
                              <span 
                                key={idx}
                                className="px-2 py-0.5 rounded-md text-[10px] font-sans font-semibold bg-surface-primary text-primary border border-[#151515]/30 dark:border-slate-700/60"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Action buttons */}
                        <div className="pt-3 border-t border-[#151515]/10 dark:border-slate-800/40 flex items-center gap-2">
                          <motion.button
                            onClick={() => handleEditExperienceClick(experience)}
                            whileHover={{ y: -2 }}
                            whileTap={{ y: 0 }}
                            className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            onClick={() => handleExperienceVisibilityToggle(experience)}
                            disabled={experienceVisibilityLoading === experience._id}
                            whileHover={{ y: -2 }}
                            whileTap={{ y: 0 }}
                            className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {experienceVisibilityLoading === experience._id ? (
                              <RefreshCw className="w-4 h-4 animate-spin" />
                            ) : experience.isVisible ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </motion.button>
                          <motion.button
                            onClick={() => handleExperienceDeleteClick(experience)}
                            whileHover={{ y: -2 }}
                            whileTap={{ y: 0 }}
                            className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-red-700 dark:hover:border-red-800 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Shared Delete Confirmation Dialog for Experience */}
        <DeleteConfirmationDialog
          isOpen={deletingExperienceId !== null}
          title="Delete Experience Entry?"
          primaryTarget={experiences.find(e => e._id === deletingExperienceId)?.role || ''}
          secondaryTarget={experiences.find(e => e._id === deletingExperienceId)?.company || ''}
          warningMessage="This action cannot be undone. This experience entry will be permanently removed."
          isDeleting={false}
          onCancel={handleCancelExperienceDelete}
          onConfirm={handleConfirmExperienceDelete}
        />

        {/* Add Experience Form Modal */}
        <AnimatePresence>
          {showAddExperienceForm && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
                onClick={(event) => {
                  if (event.target === event.currentTarget) {
                    setShowAddExperienceForm(false);
                  }
                }}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="fixed left-0 right-0 bottom-0 top-[120px] z-[9999] flex items-start justify-center px-4 pb-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="add-experience-title"
              >
                <div 
                  className="w-full max-w-full sm:max-w-2xl max-h-[calc(100dvh-136px)] rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] flex flex-col overflow-hidden"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex-shrink-0 bg-surface-primary border-b border-[#151515]/10 dark:border-[#2D2D35]/10 p-6 sm:p-8 pb-4">
                    <div className="flex items-center justify-between">
                      <h3 id="add-experience-title" className="font-display text-xl font-bold text-primary">
                        Add New Experience
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddExperienceForm(false);
                          setExperienceFormData({
                            company: '',
                            role: '',
                            employmentType: '',
                            location: '',
                            startDate: '',
                            endDate: '',
                            currentlyWorking: false,
                            description: '',
                            technologies: '',
                            companyUrl: '',
                            order: 0,
                            isVisible: true
                          });
                        }}
                        aria-label="Close modal"
                        className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                      >
                        <X className="w-5 h-5 text-muted" />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 sm:p-8 pt-4">
                    {experienceFormError && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-700 dark:border-red-800 text-sm font-semibold"
                        style={{ color: '#991B1B' }}
                      >
                        {experienceFormError}
                      </motion.div>
                    )}

                    {experienceSuccessMessage && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-700 dark:border-green-800 text-sm font-semibold"
                        style={{ color: '#166534' }}
                      >
                        {experienceSuccessMessage}
                      </motion.div>
                    )}

                    <form onSubmit={handleAddExperience} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="experience-company" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Company *
                          </label>
                          <input
                            type="text"
                            id="experience-company"
                            name="company"
                            value={experienceFormData.company}
                            onChange={(e) => setExperienceFormData({...experienceFormData, company: e.target.value})}
                            disabled={isExperienceSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        <div>
                          <label htmlFor="experience-role" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Role *
                          </label>
                          <input
                            type="text"
                            id="experience-role"
                            name="role"
                            value={experienceFormData.role}
                            onChange={(e) => setExperienceFormData({...experienceFormData, role: e.target.value})}
                            disabled={isExperienceSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        <div>
                          <label htmlFor="experience-employmentType" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Employment Type *
                          </label>
                          <select
                            id="experience-employmentType"
                            name="employmentType"
                            value={experienceFormData.employmentType}
                            onChange={(e) => setExperienceFormData({...experienceFormData, employmentType: e.target.value as any})}
                            disabled={isExperienceSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          >
                            <option value="" disabled>Select employment type</option>
                            <option value="Internship">Internship</option>
                            <option value="Full-time">Full-time</option>
                            <option value="Part-time">Part-time</option>
                            <option value="Freelance">Freelance</option>
                            <option value="Contract">Contract</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        <div>
                          <label htmlFor="experience-location" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Location
                          </label>
                          <input
                            type="text"
                            id="experience-location"
                            name="location"
                            value={experienceFormData.location}
                            onChange={(e) => setExperienceFormData({...experienceFormData, location: e.target.value})}
                            disabled={isExperienceSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        <div>
                          <label htmlFor="experience-startDate" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Start Date *
                          </label>
                          <input
                            type="text"
                            id="experience-startDate"
                            name="startDate"
                            value={experienceFormData.startDate}
                            onChange={(e) => setExperienceFormData({...experienceFormData, startDate: e.target.value})}
                            disabled={isExperienceSubmitting}
                            placeholder="e.g., Jan 2023"
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        <div>
                          <label htmlFor="experience-endDate" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            End Date
                          </label>
                          <input
                            type="text"
                            id="experience-endDate"
                            name="endDate"
                            value={experienceFormData.endDate}
                            onChange={(e) => setExperienceFormData({...experienceFormData, endDate: e.target.value})}
                            disabled={isExperienceSubmitting || experienceFormData.currentlyWorking}
                            placeholder="e.g., Dec 2023"
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        <div>
                          <label htmlFor="experience-companyUrl" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Company URL
                          </label>
                          <input
                            type="text"
                            id="experience-companyUrl"
                            name="companyUrl"
                            value={experienceFormData.companyUrl}
                            onChange={(e) => setExperienceFormData({...experienceFormData, companyUrl: e.target.value})}
                            disabled={isExperienceSubmitting}
                            placeholder="https://..."
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        <div>
                          <label htmlFor="experience-order" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Order *
                          </label>
                          <input
                            type="number"
                            id="experience-order"
                            name="order"
                            value={experienceFormData.order}
                            onChange={(e) => setExperienceFormData({...experienceFormData, order: parseInt(e.target.value) || 0})}
                            disabled={isExperienceSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={experienceFormData.currentlyWorking}
                              onChange={(e) => setExperienceFormData({...experienceFormData, currentlyWorking: e.target.checked, endDate: e.target.checked ? '' : experienceFormData.endDate})}
                              disabled={isExperienceSubmitting}
                              className="w-4 h-4 rounded border-2 border-[#151515] dark:border-[#2D2D35] text-[#3b82f6] focus:ring-[#3b82f6]"
                            />
                            <span className="font-sans text-sm font-semibold text-primary">Currently Working Here</span>
                          </label>
                        </div>

                        <div className="sm:col-span-2">
                          <label htmlFor="experience-description" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Description *
                          </label>
                          <textarea
                            id="experience-description"
                            name="description"
                            value={experienceFormData.description}
                            onChange={(e) => setExperienceFormData({...experienceFormData, description: e.target.value})}
                            disabled={isExperienceSubmitting}
                            rows={4}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50 resize-none"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label htmlFor="experience-technologies" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Technologies (comma-separated)
                          </label>
                          <input
                            type="text"
                            id="experience-technologies"
                            name="technologies"
                            value={experienceFormData.technologies}
                            onChange={(e) => setExperienceFormData({...experienceFormData, technologies: e.target.value})}
                            disabled={isExperienceSubmitting}
                            placeholder="e.g., React, Node.js, TypeScript"
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={experienceFormData.isVisible}
                              onChange={(e) => setExperienceFormData({...experienceFormData, isVisible: e.target.checked})}
                              disabled={isExperienceSubmitting}
                              className="w-4 h-4 rounded border-2 border-[#151515] dark:border-[#2D2D35] text-[#3b82f6] focus:ring-[#3b82f6]"
                            />
                            <span className="font-sans text-sm font-semibold text-primary">Visible on portfolio</span>
                          </label>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-3 pt-4">
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddExperienceForm(false);
                            setExperienceFormData({
                              company: '',
                              role: '',
                              employmentType: '',
                              location: '',
                              startDate: '',
                              endDate: '',
                              currentlyWorking: false,
                              description: '',
                              technologies: '',
                              companyUrl: '',
                              order: 0,
                              isVisible: true
                            });
                          }}
                          disabled={isExperienceSubmitting}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-surface-primary hover:bg-[#151515]/5 dark:hover:bg-white/5 text-primary font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <span>Cancel</span>
                        </button>
                        <button
                          type="submit"
                          disabled={isExperienceSubmitting}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#3b82f6] hover:bg-blue-600 text-white font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isExperienceSubmitting ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Adding...</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4" />
                              <span>Add Experience</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Edit Experience Form Modal */}
        <AnimatePresence>
          {editingExperienceId && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
                onClick={handleCancelEditExperience}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="fixed left-0 right-0 bottom-0 top-[120px] z-[9999] flex items-start justify-center px-4 pb-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-experience-title"
              >
                <div 
                  className="w-full max-w-full sm:max-w-2xl max-h-[calc(100dvh-136px)] rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] flex flex-col overflow-hidden"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex-shrink-0 bg-surface-primary border-b border-[#151515]/10 dark:border-[#2D2D35]/10 p-6 sm:p-8 pb-4">
                    <div className="flex items-center justify-between">
                      <h3 id="edit-experience-title" className="font-display text-xl font-bold text-primary">
                        Edit Experience
                      </h3>
                      <button
                        type="button"
                        onClick={handleCancelEditExperience}
                        aria-label="Close modal"
                        className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                      >
                        <X className="w-5 h-5 text-muted" />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 sm:p-8 pt-4">
                    {editExperienceFormError && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-700 dark:border-red-800 text-sm font-semibold"
                        style={{ color: '#991B1B' }}
                      >
                        {editExperienceFormError}
                      </motion.div>
                    )}

                    {editExperienceSuccessMessage && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-700 dark:border-green-800 text-sm font-semibold"
                        style={{ color: '#166534' }}
                      >
                        {editExperienceSuccessMessage}
                      </motion.div>
                    )}

                    <form onSubmit={handleEditExperienceSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="edit-experience-company" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Company *
                          </label>
                          <input
                            type="text"
                            id="edit-experience-company"
                            name="company"
                            value={editExperienceFormData.company}
                            onChange={(e) => setEditExperienceFormData({...editExperienceFormData, company: e.target.value})}
                            disabled={isEditExperienceSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        <div>
                          <label htmlFor="edit-experience-role" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Role *
                          </label>
                          <input
                            type="text"
                            id="edit-experience-role"
                            name="role"
                            value={editExperienceFormData.role}
                            onChange={(e) => setEditExperienceFormData({...editExperienceFormData, role: e.target.value})}
                            disabled={isEditExperienceSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        <div>
                          <label htmlFor="edit-experience-employmentType" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Employment Type *
                          </label>
                          <select
                            id="edit-experience-employmentType"
                            name="employmentType"
                            value={editExperienceFormData.employmentType}
                            onChange={(e) => setEditExperienceFormData({...editExperienceFormData, employmentType: e.target.value as any})}
                            disabled={isEditExperienceSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          >
                            <option value="Internship">Internship</option>
                            <option value="Full-time">Full-time</option>
                            <option value="Part-time">Part-time</option>
                            <option value="Freelance">Freelance</option>
                            <option value="Contract">Contract</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        <div>
                          <label htmlFor="edit-experience-location" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Location
                          </label>
                          <input
                            type="text"
                            id="edit-experience-location"
                            name="location"
                            value={editExperienceFormData.location}
                            onChange={(e) => setEditExperienceFormData({...editExperienceFormData, location: e.target.value})}
                            disabled={isEditExperienceSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        <div>
                          <label htmlFor="edit-experience-startDate" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Start Date *
                          </label>
                          <input
                            type="text"
                            id="edit-experience-startDate"
                            name="startDate"
                            value={editExperienceFormData.startDate}
                            onChange={(e) => setEditExperienceFormData({...editExperienceFormData, startDate: e.target.value})}
                            disabled={isEditExperienceSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        <div>
                          <label htmlFor="edit-experience-endDate" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            End Date
                          </label>
                          <input
                            type="text"
                            id="edit-experience-endDate"
                            name="endDate"
                            value={editExperienceFormData.endDate}
                            onChange={(e) => setEditExperienceFormData({...editExperienceFormData, endDate: e.target.value})}
                            disabled={isEditExperienceSubmitting || editExperienceFormData.currentlyWorking}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        <div>
                          <label htmlFor="edit-experience-companyUrl" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Company URL
                          </label>
                          <input
                            type="text"
                            id="edit-experience-companyUrl"
                            name="companyUrl"
                            value={editExperienceFormData.companyUrl}
                            onChange={(e) => setEditExperienceFormData({...editExperienceFormData, companyUrl: e.target.value})}
                            disabled={isEditExperienceSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        <div>
                          <label htmlFor="edit-experience-order" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Order *
                          </label>
                          <input
                            type="number"
                            id="edit-experience-order"
                            name="order"
                            value={editExperienceFormData.order}
                            onChange={(e) => setEditExperienceFormData({...editExperienceFormData, order: parseInt(e.target.value) || 0})}
                            disabled={isEditExperienceSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editExperienceFormData.currentlyWorking}
                              onChange={(e) => setEditExperienceFormData({...editExperienceFormData, currentlyWorking: e.target.checked, endDate: e.target.checked ? '' : editExperienceFormData.endDate})}
                              disabled={isEditExperienceSubmitting}
                              className="w-4 h-4 rounded border-2 border-[#151515] dark:border-[#2D2D35] text-[#3b82f6] focus:ring-[#3b82f6]"
                            />
                            <span className="font-sans text-sm font-semibold text-primary">Currently Working Here</span>
                          </label>
                        </div>

                        <div className="sm:col-span-2">
                          <label htmlFor="edit-experience-description" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Description *
                          </label>
                          <textarea
                            id="edit-experience-description"
                            name="description"
                            value={editExperienceFormData.description}
                            onChange={(e) => setEditExperienceFormData({...editExperienceFormData, description: e.target.value})}
                            disabled={isEditExperienceSubmitting}
                            rows={4}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50 resize-none"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label htmlFor="edit-experience-technologies" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Technologies (comma-separated)
                          </label>
                          <input
                            type="text"
                            id="edit-experience-technologies"
                            name="technologies"
                            value={editExperienceFormData.technologies}
                            onChange={(e) => setEditExperienceFormData({...editExperienceFormData, technologies: e.target.value})}
                            disabled={isEditExperienceSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editExperienceFormData.isVisible}
                              onChange={(e) => setEditExperienceFormData({...editExperienceFormData, isVisible: e.target.checked})}
                              disabled={isEditExperienceSubmitting}
                              className="w-4 h-4 rounded border-2 border-[#151515] dark:border-[#2D2D35] text-[#3b82f6] focus:ring-[#3b82f6]"
                            />
                            <span className="font-sans text-sm font-semibold text-primary">Visible on portfolio</span>
                          </label>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-3 pt-4">
                        <button
                          type="button"
                          onClick={handleCancelEditExperience}
                          disabled={isEditExperienceSubmitting}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-surface-primary hover:bg-[#151515]/5 dark:hover:bg-white/5 text-primary font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <span>Cancel</span>
                        </button>
                        <button
                          type="submit"
                          disabled={isEditExperienceSubmitting}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#3b82f6] hover:bg-blue-600 text-white font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isEditExperienceSubmitting ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Updating...</span>
                            </>
                          ) : (
                            <>
                              <Pencil className="w-4 h-4" />
                              <span>Update Experience</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* PROJECTS MANAGEMENT SECTION */}
        {activeTab === 'projects' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="w-full"
          >
            <div className="mb-6">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-primary mb-2">
                    Projects Management
                  </h2>
                  <p className="font-sans text-sm text-secondary">
                    Manage the projects displayed on the public portfolio.
                  </p>
                  {!isProjectsLoading && !projectsError && (
                    <p className="font-sans text-xs text-muted mt-1">
                      Total projects: {projects.length}
                    </p>
                  )}
                </div>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setShowAddProjectForm(true);
                    setProjectFormError(null);
                    setProjectSuccessMessage(null);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#3b82f6] hover:bg-blue-600 text-white font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm self-start"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Project</span>
                </motion.button>
              </div>
            </div>

            {/* Success message for visibility toggle */}
            {projectVisibilitySuccessMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`mb-6 p-4 rounded-xl border-2 text-sm font-medium ${
                  projectVisibilitySuccessMessage.includes('hidden')
                    ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-700 dark:border-amber-600 text-amber-900 dark:text-amber-200'
                    : 'bg-green-50 dark:bg-green-900/20 border-green-700 dark:border-green-600 text-green-900 dark:text-green-200'
                }`}
              >
                {projectVisibilitySuccessMessage}
              </motion.div>
            )}

            {/* Success message for add/edit/delete */}
            {projectSuccessMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-4 rounded-xl border-2 bg-green-50 dark:bg-green-900/20 border-green-700 dark:border-green-600 text-green-900 dark:text-green-200 text-sm font-medium"
              >
                {projectSuccessMessage}
              </motion.div>
            )}

            {/* Loading state */}
            {isProjectsLoading && (
              <div className="w-full text-center py-20 border-2 border-[#151515]/10 dark:border-slate-800/60 bg-surface-primary rounded-xl flex flex-col items-center justify-center space-y-4">
                <RefreshCw className="w-8 h-8 text-[#3b82f6] animate-spin" />
                <p className="font-sans font-semibold text-primary">Loading projects...</p>
              </div>
            )}

            {/* Error state */}
            {projectsError && (
              <div className="w-full text-center py-20 border-2 border-[#151515]/10 dark:border-slate-800/60 bg-surface-primary rounded-xl flex flex-col items-center justify-center space-y-4">
                <AlertCircle className="w-12 h-12 text-red-500" />
                <p className="font-sans font-extrabold text-primary text-lg">{projectsError}</p>
                <button
                  onClick={fetchProjects}
                  className="px-4 py-2 bg-[#3b82f6] text-white font-sans font-bold text-sm rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_0px_#151515] hover:bg-blue-600 transition-colors cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Empty state */}
            {!isProjectsLoading && !projectsError && projects.length === 0 && (
              <div className="w-full text-center py-20 border-2 border-[#151515]/10 dark:border-slate-800/60 bg-surface-primary rounded-xl flex flex-col items-center justify-center space-y-4 shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]">
                <p className="font-sans font-extrabold text-primary text-lg">No projects available yet.</p>
              </div>
            )}

            {/* Projects list */}
            {!isProjectsLoading && !projectsError && projects.length > 0 && (
              <div className="grid grid-cols-1 gap-6">
                {projects.map((project) => (
                  <motion.div
                    key={project._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary p-4 sm:p-6 shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] transition-all duration-300"
                  >
                    <div className="flex flex-col gap-4">
                      {/* Image preview */}
                      <div className="relative aspect-video rounded-lg overflow-hidden bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35]">
                        <img
                          src={project.image}
                          alt={`${project.title} preview`}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.parentElement!.innerHTML = '<div class="w-full h-full flex items-center justify-center text-muted text-sm">Project preview unavailable</div>';
                          }}
                        />
                        {project.featured && (
                          <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#3b82f6] text-white border border-[#151515] dark:border-[#2D2D35] shadow-sm z-10">
                            FEATURED
                          </span>
                        )}
                      </div>

                      {/* Title and category */}
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                        <div>
                          <h3 className="font-display text-lg font-bold text-primary mb-1">
                            {project.title}
                          </h3>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#3b82f6] text-white border border-[#151515] dark:border-[#2D2D35]">
                            {project.category}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center justify-center w-fit gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase border border-[#151515] dark:border-[#2D2D35] ${
                            project.isVisible
                              ? 'bg-green-500 text-white'
                              : 'bg-slate-500 text-white'
                          }`}>
                            {project.isVisible ? (
                              <>
                                <Eye className="w-3 h-3" />
                                VISIBLE
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3 h-3" />
                                HIDDEN
                              </>
                            )}
                          </span>
                          <span className="inline-flex items-center px-2 py-1 rounded-full bg-[#3b82f6]/10 text-[#3b82f6] text-xs font-semibold border border-[#3b82f6]/20">
                            Order: {project.order}
                          </span>
                        </div>
                        {/* Action row */}
                        <div className="flex items-center gap-2">
                          {/* Edit button */}
                          <motion.button
                            type="button"
                            whileHover={{ y: -2 }}
                            whileTap={{ y: 0 }}
                            onClick={() => handleEditProjectClick(project)}
                            aria-label="Edit project"
                            title="Edit project"
                            className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </motion.button>
                          {/* Visibility toggle button */}
                          <motion.button
                            type="button"
                            whileHover={{ y: -2 }}
                            whileTap={{ y: 0 }}
                            onClick={() => handleProjectVisibilityToggle(project)}
                            disabled={togglingProjectId === project._id}
                            className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {togglingProjectId === project._id ? (
                              <RefreshCw className="w-4 h-4 animate-spin" />
                            ) : project.isVisible ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </motion.button>
                          {/* Delete button */}
                          <motion.button
                            type="button"
                            whileHover={{ y: -2 }}
                            whileTap={{ y: 0 }}
                            onClick={() => handleDeleteProjectClick(project)}
                            aria-label="Delete project"
                            title="Delete project"
                            className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-red-700 dark:hover:border-red-800 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="font-sans text-sm text-secondary leading-relaxed">
                        {project.description}
                      </p>

                      {/* Technologies */}
                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 rounded-md text-[11px] font-sans font-semibold bg-surface-primary text-primary border border-[#151515]/30 dark:border-slate-700/60"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      {/* Links */}
                      <div className="flex items-center gap-4 pt-3 border-t border-[#151515]/10 dark:border-slate-800/40 text-xs font-bold">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-[#3b82f6] hover:text-blue-600 transition-colors"
                          >
                            <span>Live Demo</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-secondary hover:text-[#3b82f6] transition-colors"
                          >
                            <Github className="w-3.5 h-3.5" />
                            <span>GitHub</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Add Project Form Modal */}
        <AnimatePresence>
          {showAddProjectForm && (
            <>
              {/* Full-screen Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
                onClick={(event) => {
                  if (event.target === event.currentTarget) {
                    setShowAddProjectForm(false);
                    setProjectFormData({
                      title: '',
                      category: '',
                      description: '',
                      image: '',
                      technologies: '',
                      liveUrl: '',
                      githubUrl: '',
                      featured: false,
                      order: 0,
                      isVisible: true
                    });
                    setImagePreviewError(false);
                    
                    // Clean up upload state
                    setSelectedProjectFile(null);
                    if (projectLocalPreviewUrl) {
                      URL.revokeObjectURL(projectLocalPreviewUrl);
                      setProjectLocalPreviewUrl(null);
                    }
                    setProjectUploadError(null);
                    setProjectImageSource('upload');
                  }
                }}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="fixed left-0 right-0 bottom-0 top-[120px] z-[9999] flex items-start justify-center px-4 pb-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="add-project-title"
              >
                <div 
                  className="w-full max-w-full sm:max-w-2xl max-h-[calc(100dvh-136px)] rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] flex flex-col overflow-hidden"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Modal Header */}
                  <div className="flex items-center justify-between px-6 py-4 border-b-2 border-[#151515]/10 dark:border-slate-800/60 bg-surface-primary">
                    <h2 id="add-project-title" className="font-display text-xl font-bold text-primary">
                      Add New Project
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddProjectForm(false);
                        setProjectFormData({
                          title: '',
                          category: '',
                          description: '',
                          image: '',
                          technologies: '',
                          liveUrl: '',
                          githubUrl: '',
                          featured: false,
                          order: 0,
                          isVisible: true
                        });
                        setImagePreviewError(false);
                        
                        // Clean up upload state
                        setSelectedProjectFile(null);
                        if (projectLocalPreviewUrl) {
                          URL.revokeObjectURL(projectLocalPreviewUrl);
                          setProjectLocalPreviewUrl(null);
                        }
                        setProjectUploadError(null);
                        setProjectImageSource('upload');
                      }}
                      disabled={isProjectSubmitting}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-[#151515]/5 dark:hover:bg-white/5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <X className="w-5 h-5 text-muted" />
                    </button>
                  </div>

                  {/* Modal Body - Scrollable */}
                  <div className="flex-1 overflow-y-auto px-6 py-4">
                    {projectSuccessMessage && (
                      <div className="mb-4 px-4 py-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                        <p className="font-sans text-sm font-semibold text-green-600 dark:text-green-400">
                          {projectSuccessMessage}
                        </p>
                      </div>
                    )}

                    {projectFormError && (
                      <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                        <p className="font-sans text-sm font-semibold text-red-600 dark:text-red-400">
                          {projectFormError}
                        </p>
                      </div>
                    )}

                    <form onSubmit={handleAddProject} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Title */}
                        <div>
                          <label htmlFor="project-title" className="block font-sans text-sm font-semibold text-primary mb-2">
                            Title *
                          </label>
                          <input
                            type="text"
                            id="project-title"
                            name="title"
                            value={projectFormData.title}
                            onChange={handleProjectFormChange}
                            disabled={isProjectSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                            placeholder="Project title"
                          />
                        </div>

                        {/* Category */}
                        <div>
                          <label htmlFor="project-category" className="block font-sans text-sm font-semibold text-primary mb-2">
                            Category *
                          </label>
                          <select
                            id="project-category"
                            name="category"
                            value={projectFormData.category}
                            onChange={handleProjectFormChange}
                            disabled={isProjectSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          >
                            <option value="">Select project category</option>
                            <option value="Full Stack">Full Stack</option>
                            <option value="Frontend">Frontend</option>
                            <option value="Backend">Backend</option>
                            <option value="Mobile">Mobile</option>
                            <option value="AI / ML">AI / ML</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>

                      {/* Image Source Selector */}
                      <div>
                        <label className="block font-sans text-sm font-semibold text-primary mb-2">
                          Image Source
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setProjectImageSource('upload');
                              setProjectUploadError(null);
                              // Clear file when switching to upload mode
                              if (projectLocalPreviewUrl) {
                                URL.revokeObjectURL(projectLocalPreviewUrl);
                                setProjectLocalPreviewUrl(null);
                              }
                              setSelectedProjectFile(null);
                            }}
                            disabled={isProjectSubmitting || isUploadingProjectImage}
                            className={`flex-1 px-4 py-2 text-sm font-semibold rounded-lg border-2 transition-all ${
                              projectImageSource === 'upload'
                                ? 'bg-[#3b82f6] text-white border-[#3b82f6]'
                                : 'bg-surface-primary text-primary border-[#151515] dark:border-[#2D2D35] hover:bg-[#151515]/5 dark:hover:bg-white/5'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                          >
                            Upload Image
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setProjectImageSource('url');
                              setProjectUploadError(null);
                              // Clear file when switching to URL mode
                              if (projectLocalPreviewUrl) {
                                URL.revokeObjectURL(projectLocalPreviewUrl);
                                setProjectLocalPreviewUrl(null);
                              }
                              setSelectedProjectFile(null);
                            }}
                            disabled={isProjectSubmitting || isUploadingProjectImage}
                            className={`flex-1 px-4 py-2 text-sm font-semibold rounded-lg border-2 transition-all ${
                              projectImageSource === 'url'
                                ? 'bg-[#3b82f6] text-white border-[#3b82f6]'
                                : 'bg-surface-primary text-primary border-[#151515] dark:border-[#2D2D35] hover:bg-[#151515]/5 dark:hover:bg-white/5'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                          >
                            Use URL / Path
                          </button>
                        </div>
                      </div>

                      {/* Image Input - Upload Mode */}
                      {projectImageSource === 'upload' ? (
                        <div>
                          <label className="block font-sans text-sm font-semibold text-primary mb-2">
                            Project Image *
                          </label>
                          <div className="relative">
                            <input
                              type="file"
                              id="project-image-upload"
                              accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) {
                                  setSelectedProjectFile(null);
                                  if (projectLocalPreviewUrl) {
                                    URL.revokeObjectURL(projectLocalPreviewUrl);
                                    setProjectLocalPreviewUrl(null);
                                  }
                                  return;
                                }

                                // Validate file size (5 MB)
                                if (file.size > 5 * 1024 * 1024) {
                                  setProjectUploadError('Image must be 5 MB or smaller.');
                                  setSelectedProjectFile(null);
                                  if (projectLocalPreviewUrl) {
                                    URL.revokeObjectURL(projectLocalPreviewUrl);
                                    setProjectLocalPreviewUrl(null);
                                  }
                                  return;
                                }

                                // Validate MIME type
                                const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
                                if (!allowedTypes.includes(file.type)) {
                                  setProjectUploadError('Unsupported image format. Allowed formats: JPEG, PNG, WebP, GIF, SVG.');
                                  setSelectedProjectFile(null);
                                  if (projectLocalPreviewUrl) {
                                    URL.revokeObjectURL(projectLocalPreviewUrl);
                                    setProjectLocalPreviewUrl(null);
                                  }
                                  return;
                                }

                                setProjectUploadError(null);
                                setSelectedProjectFile(file);

                                // Create local preview
                                if (projectLocalPreviewUrl) {
                                  URL.revokeObjectURL(projectLocalPreviewUrl);
                                }
                                const previewUrl = URL.createObjectURL(file);
                                setProjectLocalPreviewUrl(previewUrl);
                              }}
                              disabled={isProjectSubmitting || isUploadingProjectImage}
                              className="hidden"
                            />
                            <button
                              type="button"
                              onClick={() => document.getElementById('project-image-upload')?.click()}
                              disabled={isProjectSubmitting || isUploadingProjectImage}
                              className="w-full px-4 py-3 bg-surface-primary border-2 border-dashed border-[#151515] dark:border-[#2D2D35] rounded-xl text-sm font-sans text-primary hover:border-[#3b82f6] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {selectedProjectFile ? (
                                <span className="text-primary font-semibold">{selectedProjectFile.name}</span>
                              ) : (
                                <span>Choose Image</span>
                              )}
                            </button>
                          </div>
                          <p className="font-sans text-xs text-muted mt-1">
                            JPEG, PNG, WebP, GIF or SVG — maximum 5 MB
                          </p>
                          {projectUploadError && (
                            <p className="font-sans text-xs text-red-600 dark:text-red-400 mt-1">
                              {projectUploadError}
                            </p>
                          )}
                        </div>
                      ) : (
                        /* Image Input - URL Mode */
                        <div>
                          <label htmlFor="project-image" className="block font-sans text-sm font-semibold text-primary mb-2">
                            Project Image URL or Path *
                          </label>
                          <input
                            type="text"
                            id="project-image"
                            name="image"
                            value={projectFormData.image}
                            onChange={handleProjectFormChange}
                            disabled={isProjectSubmitting || isUploadingProjectImage}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                            placeholder="/projects/project-preview.svg or https://example.com/project-image.png"
                          />
                        </div>
                      )}

                      {/* Image Preview */}
                      {(projectLocalPreviewUrl || projectFormData.image) && (
                        <div className="relative aspect-video rounded-lg overflow-hidden bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35]">
                          {imagePreviewError ? (
                            <div className="w-full h-full flex items-center justify-center text-muted text-sm">
                              Project preview unavailable
                            </div>
                          ) : (
                            <img
                              src={projectLocalPreviewUrl || projectFormData.image}
                              alt="Project preview"
                              className="w-full h-full object-contain"
                              onError={() => setImagePreviewError(true)}
                              onLoad={() => setImagePreviewError(false)}
                            />
                          )}
                        </div>
                      )}

                      {/* Description */}
                      <div>
                        <label htmlFor="project-description" className="block font-sans text-sm font-semibold text-primary mb-2">
                          Description *
                        </label>
                        <textarea
                          id="project-description"
                          name="description"
                          value={projectFormData.description}
                          onChange={handleProjectFormChange}
                          disabled={isProjectSubmitting}
                          rows={4}
                          className="w-full px-4 py-3 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all resize-y disabled:opacity-50"
                          placeholder="Project description"
                        />
                      </div>

                      {/* Technologies */}
                      <div>
                        <label htmlFor="project-technologies" className="block font-sans text-sm font-semibold text-primary mb-2">
                          Technologies *
                        </label>
                        <input
                          type="text"
                          id="project-technologies"
                          name="technologies"
                          value={projectFormData.technologies}
                          onChange={handleProjectFormChange}
                          disabled={isProjectSubmitting}
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          placeholder="React, Node.js, Express.js, MongoDB"
                        />
                        <p className="font-sans text-xs text-muted mt-1">Separate technologies with commas</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Live Demo URL */}
                        <div>
                          <label htmlFor="project-liveUrl" className="block font-sans text-sm font-semibold text-primary mb-2">
                            Live Demo URL
                          </label>
                          <input
                            type="text"
                            id="project-liveUrl"
                            name="liveUrl"
                            value={projectFormData.liveUrl}
                            onChange={handleProjectFormChange}
                            disabled={isProjectSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                            placeholder="https://example.com"
                          />
                        </div>

                        {/* GitHub URL */}
                        <div>
                          <label htmlFor="project-githubUrl" className="block font-sans text-sm font-semibold text-primary mb-2">
                            GitHub URL
                          </label>
                          <input
                            type="text"
                            id="project-githubUrl"
                            name="githubUrl"
                            value={projectFormData.githubUrl}
                            onChange={handleProjectFormChange}
                            disabled={isProjectSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                            placeholder="https://github.com/username/repo"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Order */}
                        <div>
                          <label htmlFor="project-order" className="block font-sans text-sm font-semibold text-primary mb-2">
                            Order *
                          </label>
                          <input
                            type="number"
                            id="project-order"
                            name="order"
                            value={projectFormData.order}
                            onChange={handleProjectFormChange}
                            disabled={isProjectSubmitting}
                            min="0"
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        {/* Featured */}
                        <div className="flex items-center gap-3 pt-6">
                          <input
                            type="checkbox"
                            id="project-featured"
                            name="featured"
                            checked={projectFormData.featured}
                            onChange={handleProjectFormChange}
                            disabled={isProjectSubmitting}
                            className="w-5 h-5 rounded border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary text-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer disabled:opacity-50"
                          />
                          <label htmlFor="project-featured" className="font-sans text-sm font-semibold text-primary cursor-pointer">
                            Featured Project
                          </label>
                        </div>
                      </div>

                      {/* Visible */}
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id="project-isVisible"
                          name="isVisible"
                          checked={projectFormData.isVisible}
                          onChange={handleProjectFormChange}
                          disabled={isProjectSubmitting}
                          className="w-5 h-5 rounded border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary text-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer disabled:opacity-50"
                        />
                        <label htmlFor="project-isVisible" className="font-sans text-sm font-semibold text-primary cursor-pointer">
                          Visible on public portfolio
                        </label>
                      </div>

                      {/* Form Actions */}
                      <div className="flex items-center gap-3 pt-4 border-t-2 border-[#151515]/10 dark:border-slate-800/60">
                        <motion.button
                          type="submit"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          disabled={isProjectSubmitting || isUploadingProjectImage}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-75 text-white font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:cursor-not-allowed"
                        >
                          {isUploadingProjectImage ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Uploading image...</span>
                            </>
                          ) : isProjectSubmitting ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Adding...</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4" />
                              <span>Add Project</span>
                            </>
                          )}
                        </motion.button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddProjectForm(false);
                            setProjectFormData({
                              title: '',
                              category: '',
                              description: '',
                              image: '',
                              technologies: '',
                              liveUrl: '',
                              githubUrl: '',
                              featured: false,
                              order: 0,
                              isVisible: true
                            });
                            setImagePreviewError(false);
                          }}
                          disabled={isProjectSubmitting}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-surface-primary hover:bg-[#151515]/5 dark:hover:bg-white/5 text-primary font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <span>Cancel</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Edit Project Form Modal */}
        <AnimatePresence>
          {editingProjectId && (
            <>
              {/* Full-screen Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
                onClick={(event) => {
                  if (event.target === event.currentTarget) {
                    handleCancelEditProject();
                  }
                }}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="fixed left-0 right-0 bottom-0 top-[120px] z-[9999] flex items-start justify-center px-4 pb-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-project-title"
              >
                <div 
                  className="w-full max-w-full sm:max-w-2xl max-h-[calc(100dvh-136px)] rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] flex flex-col overflow-hidden"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Modal Header */}
                  <div className="flex items-center justify-between px-6 py-4 border-b-2 border-[#151515]/10 dark:border-slate-800/60 bg-surface-primary">
                    <h2 id="edit-project-title" className="font-display text-xl font-bold text-primary">
                      Edit Project
                    </h2>
                    <button
                      type="button"
                      onClick={handleCancelEditProject}
                      disabled={isEditingProject}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-[#151515]/5 dark:hover:bg-white/5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <X className="w-5 h-5 text-muted" />
                    </button>
                  </div>

                  {/* Modal Body - Scrollable */}
                  <div className="flex-1 overflow-y-auto px-6 py-4">
                    {editProjectSuccessMessage && (
                      <div className="mb-4 px-4 py-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                        <p className="font-sans text-sm font-semibold text-green-600 dark:text-green-400">
                          {editProjectSuccessMessage}
                        </p>
                      </div>
                    )}

                    {editProjectFormError && (
                      <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                        <p className="font-sans text-sm font-semibold text-red-600 dark:text-red-400">
                          {editProjectFormError}
                        </p>
                      </div>
                    )}

                    <form onSubmit={handleEditProject} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Title */}
                        <div>
                          <label htmlFor="edit-project-title" className="block font-sans text-sm font-semibold text-primary mb-2">
                            Title *
                          </label>
                          <input
                            type="text"
                            id="edit-project-title"
                            name="title"
                            value={editProjectFormData.title}
                            onChange={handleEditProjectFormChange}
                            disabled={isEditingProject}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                            placeholder="Project title"
                          />
                        </div>

                        {/* Category */}
                        <div>
                          <label htmlFor="edit-project-category" className="block font-sans text-sm font-semibold text-primary mb-2">
                            Category *
                          </label>
                          <select
                            id="edit-project-category"
                            name="category"
                            value={editProjectFormData.category}
                            onChange={handleEditProjectFormChange}
                            disabled={isEditingProject}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          >
                            <option value="">Select project category</option>
                            <option value="Full Stack">Full Stack</option>
                            <option value="Frontend">Frontend</option>
                            <option value="Backend">Backend</option>
                            <option value="Mobile">Mobile</option>
                            <option value="AI / ML">AI / ML</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>

                      {/* Image Source Selector */}
                      <div>
                        <label className="block font-sans text-sm font-semibold text-primary mb-2">
                          Image Source
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditProjectImageSource('upload');
                              setEditProjectUploadError(null);
                              // Clear file when switching to upload mode
                              if (editProjectLocalPreviewUrl) {
                                URL.revokeObjectURL(editProjectLocalPreviewUrl);
                                setEditProjectLocalPreviewUrl(null);
                              }
                              setSelectedEditProjectFile(null);
                            }}
                            disabled={isEditingProject || isUploadingEditProjectImage}
                            className={`flex-1 px-4 py-2 text-sm font-semibold rounded-lg border-2 transition-all ${
                              editProjectImageSource === 'upload'
                                ? 'bg-[#3b82f6] text-white border-[#3b82f6]'
                                : 'bg-surface-primary text-primary border-[#151515] dark:border-[#2D2D35] hover:bg-[#151515]/5 dark:hover:bg-white/5'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                          >
                            Upload Image
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditProjectImageSource('url');
                              setEditProjectUploadError(null);
                              // Clear file when switching to URL mode
                              if (editProjectLocalPreviewUrl) {
                                URL.revokeObjectURL(editProjectLocalPreviewUrl);
                                setEditProjectLocalPreviewUrl(null);
                              }
                              setSelectedEditProjectFile(null);
                            }}
                            disabled={isEditingProject || isUploadingEditProjectImage}
                            className={`flex-1 px-4 py-2 text-sm font-semibold rounded-lg border-2 transition-all ${
                              editProjectImageSource === 'url'
                                ? 'bg-[#3b82f6] text-white border-[#3b82f6]'
                                : 'bg-surface-primary text-primary border-[#151515] dark:border-[#2D2D35] hover:bg-[#151515]/5 dark:hover:bg-white/5'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                          >
                            Use URL / Path
                          </button>
                        </div>
                      </div>

                      {/* Image Input - Upload Mode */}
                      {editProjectImageSource === 'upload' ? (
                        <div>
                          <label className="block font-sans text-sm font-semibold text-primary mb-2">
                            Project Image *
                          </label>
                          <div className="relative">
                            <input
                              type="file"
                              id="edit-project-image-upload"
                              accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) {
                                  setSelectedEditProjectFile(null);
                                  if (editProjectLocalPreviewUrl) {
                                    URL.revokeObjectURL(editProjectLocalPreviewUrl);
                                    setEditProjectLocalPreviewUrl(null);
                                  }
                                  return;
                                }

                                // Validate file size (5 MB)
                                if (file.size > 5 * 1024 * 1024) {
                                  setEditProjectUploadError('Image must be 5 MB or smaller.');
                                  setSelectedEditProjectFile(null);
                                  if (editProjectLocalPreviewUrl) {
                                    URL.revokeObjectURL(editProjectLocalPreviewUrl);
                                    setEditProjectLocalPreviewUrl(null);
                                  }
                                  return;
                                }

                                // Validate MIME type
                                const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
                                if (!allowedTypes.includes(file.type)) {
                                  setEditProjectUploadError('Unsupported image format. Allowed formats: JPEG, PNG, WebP, GIF, SVG.');
                                  setSelectedEditProjectFile(null);
                                  if (editProjectLocalPreviewUrl) {
                                    URL.revokeObjectURL(editProjectLocalPreviewUrl);
                                    setEditProjectLocalPreviewUrl(null);
                                  }
                                  return;
                                }

                                setEditProjectUploadError(null);
                                setSelectedEditProjectFile(file);

                                // Create local preview
                                if (editProjectLocalPreviewUrl) {
                                  URL.revokeObjectURL(editProjectLocalPreviewUrl);
                                }
                                const previewUrl = URL.createObjectURL(file);
                                setEditProjectLocalPreviewUrl(previewUrl);
                              }}
                              disabled={isEditingProject || isUploadingEditProjectImage}
                              className="hidden"
                            />
                            <button
                              type="button"
                              onClick={() => document.getElementById('edit-project-image-upload')?.click()}
                              disabled={isEditingProject || isUploadingEditProjectImage}
                              className="w-full px-4 py-3 bg-surface-primary border-2 border-dashed border-[#151515] dark:border-[#2D2D35] rounded-xl text-sm font-sans text-primary hover:border-[#3b82f6] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {selectedEditProjectFile ? (
                                <span className="text-primary font-semibold">{selectedEditProjectFile.name}</span>
                              ) : (
                                <span>Choose Image</span>
                              )}
                            </button>
                          </div>
                          <p className="font-sans text-xs text-muted mt-1">
                            JPEG, PNG, WebP, GIF or SVG — maximum 5 MB
                          </p>
                          {editProjectUploadError && (
                            <p className="font-sans text-xs text-red-600 dark:text-red-400 mt-1">
                              {editProjectUploadError}
                            </p>
                          )}
                        </div>
                      ) : (
                        /* Image Input - URL Mode */
                        <div>
                          <label htmlFor="edit-project-image" className="block font-sans text-sm font-semibold text-primary mb-2">
                            Project Image URL or Path *
                          </label>
                          <input
                            type="text"
                            id="edit-project-image"
                            name="image"
                            value={editProjectFormData.image}
                            onChange={handleEditProjectFormChange}
                            disabled={isEditingProject || isUploadingEditProjectImage}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                            placeholder="/projects/project-preview.svg or https://example.com/project-image.png"
                          />
                        </div>
                      )}

                      {/* Image Preview */}
                      {(editProjectLocalPreviewUrl || editProjectFormData.image) && (
                        <div className="relative aspect-video rounded-lg overflow-hidden bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35]">
                          {editImagePreviewError ? (
                            <div className="w-full h-full flex items-center justify-center text-muted text-sm">
                              Project preview unavailable
                            </div>
                          ) : (
                            <img
                              src={editProjectLocalPreviewUrl || editProjectFormData.image}
                              alt="Project preview"
                              className="w-full h-full object-contain"
                              onError={() => setEditImagePreviewError(true)}
                              onLoad={() => setEditImagePreviewError(false)}
                            />
                          )}
                        </div>
                      )}

                      {/* Description */}
                      <div>
                        <label htmlFor="edit-project-description" className="block font-sans text-sm font-semibold text-primary mb-2">
                          Description *
                        </label>
                        <textarea
                          id="edit-project-description"
                          name="description"
                          value={editProjectFormData.description}
                          onChange={handleEditProjectFormChange}
                          disabled={isEditingProject}
                          rows={4}
                          className="w-full px-4 py-3 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all resize-y disabled:opacity-50"
                          placeholder="Project description"
                        />
                      </div>

                      {/* Technologies */}
                      <div>
                        <label htmlFor="edit-project-technologies" className="block font-sans text-sm font-semibold text-primary mb-2">
                          Technologies *
                        </label>
                        <input
                          type="text"
                          id="edit-project-technologies"
                          name="technologies"
                          value={editProjectFormData.technologies}
                          onChange={handleEditProjectFormChange}
                          disabled={isEditingProject}
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          placeholder="React, Node.js, Express.js, MongoDB"
                        />
                        <p className="font-sans text-xs text-muted mt-1">Separate technologies with commas</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Live Demo URL */}
                        <div>
                          <label htmlFor="edit-project-liveUrl" className="block font-sans text-sm font-semibold text-primary mb-2">
                            Live Demo URL
                          </label>
                          <input
                            type="text"
                            id="edit-project-liveUrl"
                            name="liveUrl"
                            value={editProjectFormData.liveUrl}
                            onChange={handleEditProjectFormChange}
                            disabled={isEditingProject}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                            placeholder="https://example.com"
                          />
                        </div>

                        {/* GitHub URL */}
                        <div>
                          <label htmlFor="edit-project-githubUrl" className="block font-sans text-sm font-semibold text-primary mb-2">
                            GitHub URL
                          </label>
                          <input
                            type="text"
                            id="edit-project-githubUrl"
                            name="githubUrl"
                            value={editProjectFormData.githubUrl}
                            onChange={handleEditProjectFormChange}
                            disabled={isEditingProject}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                            placeholder="https://github.com/username/repo"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Order */}
                        <div>
                          <label htmlFor="edit-project-order" className="block font-sans text-sm font-semibold text-primary mb-2">
                            Order *
                          </label>
                          <input
                            type="number"
                            id="edit-project-order"
                            name="order"
                            value={editProjectFormData.order}
                            onChange={handleEditProjectFormChange}
                            disabled={isEditingProject}
                            min="0"
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>

                        {/* Featured */}
                        <div className="flex items-center gap-3 pt-6">
                          <input
                            type="checkbox"
                            id="edit-project-featured"
                            name="featured"
                            checked={editProjectFormData.featured}
                            onChange={handleEditProjectFormChange}
                            disabled={isEditingProject}
                            className="w-5 h-5 rounded border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary text-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer disabled:opacity-50"
                          />
                          <label htmlFor="edit-project-featured" className="font-sans text-sm font-semibold text-primary cursor-pointer">
                            Featured Project
                          </label>
                        </div>
                      </div>

                      {/* Visible */}
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id="edit-project-isVisible"
                          name="isVisible"
                          checked={editProjectFormData.isVisible}
                          onChange={handleEditProjectFormChange}
                          disabled={isEditingProject}
                          className="w-5 h-5 rounded border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary text-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer disabled:opacity-50"
                        />
                        <label htmlFor="edit-project-isVisible" className="font-sans text-sm font-semibold text-primary cursor-pointer">
                          Visible on public portfolio
                        </label>
                      </div>

                      {/* Form Actions */}
                      <div className="flex items-center gap-3 pt-4 border-t-2 border-[#151515]/10 dark:border-slate-800/60">
                        <motion.button
                          type="submit"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          disabled={isEditingProject || isUploadingEditProjectImage}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-75 text-white font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:cursor-not-allowed"
                        >
                          {isUploadingEditProjectImage ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Uploading image...</span>
                            </>
                          ) : isEditingProject ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Updating...</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4" />
                              <span>Update Project</span>
                            </>
                          )}
                        </motion.button>
                        <button
                          type="button"
                          onClick={handleCancelEditProject}
                          disabled={isEditingProject}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-surface-primary hover:bg-[#151515]/5 dark:hover:bg-white/5 text-primary font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <span>Cancel</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Delete Project Confirmation Modal */}
        <AnimatePresence>
          {deleteProjectTarget && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
                onClick={(event) => {
                  if (event.target === event.currentTarget) {
                    handleCancelDeleteProject();
                  }
                }}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="fixed left-0 right-0 bottom-0 top-[120px] z-[9999] flex items-start justify-center px-4 pb-4"
                role="dialog"
                aria-modal="true"
              >
                <div
                  className="w-full max-w-lg rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] flex flex-col overflow-hidden"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Header */}
                  <div className="flex-shrink-0 p-6 sm:p-8 pb-4">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/30 border-2 border-red-700 dark:border-red-800 flex items-center justify-center">
                        <Trash2 className="w-6 h-6 text-red-700 dark:text-red-400" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-display text-xl font-bold text-primary mb-3">
                          Delete Project?
                        </h3>
                        <p className="font-sans text-sm text-secondary leading-relaxed">
                          Are you sure you want to permanently delete <span className="font-semibold text-primary">{deleteProjectTarget.title}</span>?
                        </p>
                        <p className="font-sans text-xs text-muted mt-1">
                          {deleteProjectTarget.category}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Warning */}
                  <div className="flex-shrink-0 px-6 sm:px-8 pb-4">
                    <p className="font-sans text-sm font-medium text-red-600 dark:text-red-400">
                      This action cannot be undone. This project will be permanently removed.
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex-shrink-0 p-6 sm:p-8 pt-4 flex items-center justify-end gap-3 border-t-2 border-[#151515]/10 dark:border-slate-800/60">
                    <button
                      type="button"
                      onClick={handleCancelDeleteProject}
                      disabled={isDeletingProject}
                      className="inline-flex items-center justify-center px-6 py-3 bg-surface-primary hover:bg-[#151515]/5 dark:hover:bg-white/5 text-primary font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span>Cancel</span>
                    </button>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleConfirmDeleteProject}
                      disabled={isDeletingProject}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-red-500 hover:bg-red-600 disabled:opacity-75 text-white font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:cursor-not-allowed"
                    >
                      {isDeletingProject ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Deleting...</span>
                        </>
                      ) : (
                        <>
                          <Trash2 className="w-4 h-4" />
                          <span>Delete permanently</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* CERTIFICATES MANAGEMENT SECTION */}
        {activeTab === 'certificates' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="w-full"
          >
            <div className="mb-6">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-primary mb-2">
                    Certificates Management
                  </h2>
                  <p className="font-sans text-sm text-secondary">
                    Manage the certificates displayed on the public portfolio.
                  </p>
                  {!isCertificatesLoading && !certificatesError && (
                    <p className="font-sans text-xs text-muted mt-1">
                      Total certificates: {certificates.length}
                    </p>
                  )}
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setShowAddCertificateForm(true);
                    setCertificateFormError(null);
                    setCertificateSuccessMessage(null);
                    setSelectedCertificateFile(null);
                    if (certificatePreviewUrl) {
                      URL.revokeObjectURL(certificatePreviewUrl);
                      setCertificatePreviewUrl(null);
                    }
                    setCertificateUploadError(null);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#3b82f6] hover:bg-blue-600 text-white font-sans font-bold text-sm rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Certificate</span>
                </motion.button>
              </div>
            </div>

            {/* Loading state */}
            {isCertificatesLoading && (
              <div className="w-full flex items-center justify-center py-16">
                <RefreshCw className="w-8 h-8 text-[#3b82f6] animate-spin" />
              </div>
            )}

            {/* Error state */}
            {certificatesError && (
              <div className="w-full p-6 rounded-xl border-2 border-red-700 dark:border-red-800 bg-red-50 dark:bg-red-950/30 mb-6">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-red-700 dark:text-red-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-sans text-sm font-semibold text-red-700 dark:text-red-400">
                      {certificatesError}
                    </p>
                  </div>
                  <button
                    onClick={fetchCertificates}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-sans font-bold text-sm rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] transition-all duration-300 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Retry</span>
                  </button>
                </div>
              </div>
            )}

            {/* Empty state */}
            {!isCertificatesLoading && !certificatesError && certificates.length === 0 && (
              <div className="w-full p-12 rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary text-center">
                <p className="font-sans text-base text-secondary">
                  No certificates available yet.
                </p>
              </div>
            )}

            {/* Certificates grid */}
            {!isCertificatesLoading && !certificatesError && certificates.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {certificates.map((certificate) => (
                  <motion.div
                    key={certificate._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]"
                  >
                    {/* Card Header */}
                    <div className="px-5 py-4">
                      {/* Top row: visibility and order */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {certificate.isVisible ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-green-500/10 text-green-700 dark:text-green-400 border border-green-700 dark:border-green-800">
                              <Eye className="w-3 h-3" />
                              VISIBLE
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-red-500/10 text-red-700 dark:text-red-400 border border-red-700 dark:border-red-800">
                              <EyeOff className="w-3 h-3" />
                              HIDDEN
                            </span>
                          )}
                          {certificate.featured && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#3b82f6]/10 text-[#3b82f6] border border-[#3b82f6]">
                              FEATURED
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-bold text-muted">
                          Order: {certificate.order}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="font-display text-lg font-bold text-primary mb-1">
                        {certificate.title}
                      </h3>

                      {/* Issuer */}
                      <p className="font-sans text-sm font-semibold text-secondary mb-2">
                        {certificate.issuer}
                      </p>

                      {/* Issue date */}
                      <div className="flex items-center gap-1.5 text-[11px] font-sans text-muted font-semibold">
                        <Calendar className="w-3.5 h-3.5 text-[#3b82f6]" />
                        <span>Issued: {certificate.issueDate}</span>
                      </div>
                    </div>

                    {/* Full-width divider */}
                    <div className="border-t border-[#151515]/10 dark:border-[#2D2D35]/10" />

                    {/* Card Body */}
                    <div className="p-5 pt-4">

                    {/* Category */}
                    <div className="mb-3">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-sans font-semibold bg-surface-primary text-primary border border-[#151515]/30 dark:border-slate-700/60">
                        {certificate.category}
                      </span>
                    </div>

                    {/* Skills tags */}
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {certificate.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="px-2 py-0.5 rounded-md text-[10px] font-sans font-semibold bg-surface-primary text-primary border border-[#151515]/30 dark:border-slate-700/60"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    {/* Credential URL */}
                    {certificate.credentialUrl && certificate.credentialUrl.trim() !== '' && (
                      <div className="pt-3 border-t border-[#151515]/10 dark:border-slate-800/40">
                        <a
                          href={certificate.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#3b82f6] hover:text-blue-600 transition-colors cursor-pointer"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Verify Credential</span>
                        </a>
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="pt-3 border-t border-[#151515]/10 dark:border-slate-800/40 flex items-center gap-2">
                      <motion.button
                        onClick={() => handleEditCertificateClick(certificate)}
                        whileHover={{ y: -2 }}
                        whileTap={{ y: 0 }}
                        className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </motion.button>
                      <motion.button
                        onClick={() => handleCertificateVisibilityToggle(certificate)}
                        disabled={certificateVisibilityLoading === certificate._id}
                        whileHover={{ y: -2 }}
                        whileTap={{ y: 0 }}
                        className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {certificateVisibilityLoading === certificate._id ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : certificate.isVisible ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </motion.button>
                      <motion.button
                        onClick={() => handleCertificateDeleteClick(certificate)}
                        whileHover={{ y: -2 }}
                        whileTap={{ y: 0 }}
                        className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-red-700 dark:hover:border-red-800 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Add Certificate Form Modal */}
        <AnimatePresence>
          {showAddCertificateForm && (
            <>
              {/* Full-screen Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
                onClick={(event) => {
                  if (event.target === event.currentTarget) {
                    setShowAddCertificateForm(false);
                    setCertificateFormData({
                      title: '',
                      issuer: '',
                      issueDate: '',
                      category: '',
                      skills: '',
                      credentialUrl: '',
                      featured: false,
                      order: 0,
                      isVisible: true
                    });
                    setCertificateFormError(null);
                    setCertificateSuccessMessage(null);
                    setSelectedCertificateFile(null);
                    if (certificatePreviewUrl) {
                      URL.revokeObjectURL(certificatePreviewUrl);
                      setCertificatePreviewUrl(null);
                    }
                    setCertificateUploadError(null);
                  }
                }}
              />
              {/* Modal Positioning Container */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="fixed left-0 right-0 bottom-0 top-[120px] z-[9999] flex items-start justify-center px-4 pb-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="add-certificate-title"
              >
                <div 
                  className="w-full max-w-full sm:max-w-2xl max-h-[calc(100dvh-136px)] rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] flex flex-col overflow-hidden"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Modal Header */}
                  <div className="flex-shrink-0 bg-surface-primary border-b border-[#151515]/10 dark:border-[#2D2D35]/10 p-6 sm:p-8 pb-4">
                    <div className="flex items-center justify-between">
                      <h3 id="add-certificate-title" className="font-display text-xl font-bold text-primary">
                        Add New Certificate
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddCertificateForm(false);
                          setCertificateFormData({
                            title: '',
                            issuer: '',
                            issueDate: '',
                            category: '',
                            skills: '',
                            credentialUrl: '',
                            featured: false,
                            order: 0,
                            isVisible: true
                          });
                          setCertificateFormError(null);
                          setCertificateSuccessMessage(null);
                          setSelectedCertificateFile(null);
                          if (certificatePreviewUrl) {
                            URL.revokeObjectURL(certificatePreviewUrl);
                            setCertificatePreviewUrl(null);
                          }
                          setCertificateUploadError(null);
                        }}
                        aria-label="Close modal"
                        className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                      >
                        <X className="w-5 h-5 text-muted" />
                      </button>
                    </div>
                  </div>

                  {/* Scrollable Content */}
                  <div className="flex-1 overflow-y-auto p-6 sm:p-8 pt-4">
                    {/* Success message */}
                    {certificateSuccessMessage && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 text-sm font-medium"
                      >
                        {certificateSuccessMessage}
                      </motion.div>
                    )}

                    {/* Form error */}
                    {certificateFormError && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-700 dark:border-red-800 text-red-800 dark:text-red-200 text-sm font-medium"
                      >
                        {certificateFormError}
                      </motion.div>
                    )}

                    <form onSubmit={async (e) => {
                      e.preventDefault();
                      
                      // Validate certificate file is selected
                      if (!selectedCertificateFile) {
                        setCertificateFormError('Please select a certificate file');
                        return;
                      }
                      
                      // Client-side validation
                      if (!certificateFormData.title.trim()) {
                        setCertificateFormError('Certificate title is required');
                        return;
                      }
                      if (!certificateFormData.issuer.trim()) {
                        setCertificateFormError('Issuer is required');
                        return;
                      }
                      if (!certificateFormData.issueDate.trim()) {
                        setCertificateFormError('Issue date is required');
                        return;
                      }
                      if (!certificateFormData.category) {
                        setCertificateFormError('Please select a category');
                        return;
                      }
                      
                      // Skills conversion
                      const skillsArray = certificateFormData.skills
                        .split(',')
                        .map(s => s.trim())
                        .filter(s => s.length > 0);
                      
                      if (skillsArray.length === 0) {
                        setCertificateFormError('At least one skill is required');
                        return;
                      }
                      
                      // Credential URL validation
                      if (certificateFormData.credentialUrl.trim()) {
                        const url = certificateFormData.credentialUrl.trim();
                        if (!url.startsWith('http://') && !url.startsWith('https://')) {
                          setCertificateFormError('Credential URL must start with http:// or https://');
                          return;
                        }
                      }
                      
                      // Order validation
                      const numericOrder = Number(certificateFormData.order);
                      if (!Number.isFinite(numericOrder)) {
                        setCertificateFormError('Order must be a valid number');
                        return;
                      }
                      
                      const token = sessionStorage.getItem('portfolio-admin-token');
                      if (!token) {
                        window.history.pushState(null, '', '/admin/login');
                        window.dispatchEvent(new Event('pushstate'));
                        return;
                      }
                      
                      setIsCertificateSubmitting(true);
                      setIsUploadingCertificate(true);
                      setCertificateFormError(null);
                      
                      try {
                        // Phase 1: Upload certificate file
                        const uploadFormData = new FormData();
                        uploadFormData.append('certificate', selectedCertificateFile);
                        
                        const uploadResponse = await fetch('/api/certificates/upload', {
                          method: 'POST',
                          headers: {
                            'Authorization': `Bearer ${token}`
                          },
                          body: uploadFormData
                        });
                        
                        if (uploadResponse.status === 401) {
                          sessionStorage.removeItem('portfolio-admin-token');
                          window.history.pushState(null, '', '/admin/login');
                          window.dispatchEvent(new Event('pushstate'));
                          return;
                        }
                        
                        if (!uploadResponse.ok) {
                          const errorData = await uploadResponse.json().catch(() => null);
                          throw new Error(errorData?.message || 'Unable to upload certificate. Please try again.');
                        }
                        
                        const uploadData = await uploadResponse.json();
                        
                        if (!uploadData.success || !uploadData.certificateUrl || !uploadData.certificatePublicId || !uploadData.certificateResourceType || !uploadData.certificateFormat) {
                          throw new Error('Invalid upload response from server');
                        }
                        
                        // Phase 2: Create certificate record
                        setIsUploadingCertificate(false);
                        
                        const createResponse = await fetch('/api/certificates', {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                          },
                          body: JSON.stringify({
                            title: certificateFormData.title.trim(),
                            issuer: certificateFormData.issuer.trim(),
                            issueDate: certificateFormData.issueDate.trim(),
                            category: certificateFormData.category,
                            skills: skillsArray,
                            credentialUrl: certificateFormData.credentialUrl.trim(),
                            featured: certificateFormData.featured,
                            order: numericOrder,
                            isVisible: certificateFormData.isVisible,
                            certificateUrl: uploadData.certificateUrl,
                            certificatePublicId: uploadData.certificatePublicId,
                            certificateResourceType: uploadData.certificateResourceType,
                            certificateFormat: uploadData.certificateFormat
                          })
                        });
                        
                        if (createResponse.status === 401) {
                          sessionStorage.removeItem('portfolio-admin-token');
                          window.history.pushState(null, '', '/admin/login');
                          window.dispatchEvent(new Event('pushstate'));
                          return;
                        }
                        
                        if (!createResponse.ok) {
                          const errorData = await createResponse.json().catch(() => null);
                          throw new Error(errorData?.message || 'Failed to add certificate');
                        }
                        
                        const data = await createResponse.json();
                        
                        if (data.success && data.certificate) {
                          // Add to local state and sort
                          setCertificates(prev => {
                            const updated = [...prev, data.certificate];
                            return updated.sort((a, b) => {
                              if (a.order !== b.order) return a.order - b.order;
                              return a.title.localeCompare(b.title);
                            });
                          });
                          
                          setCertificateSuccessMessage('Certificate added successfully');
                          setCertificateFormData({
                            title: '',
                            issuer: '',
                            issueDate: '',
                            category: '',
                            skills: '',
                            credentialUrl: '',
                            featured: false,
                            order: 0,
                            isVisible: true
                          });
                          setSelectedCertificateFile(null);
                          if (certificatePreviewUrl) {
                            URL.revokeObjectURL(certificatePreviewUrl);
                            setCertificatePreviewUrl(null);
                          }
                          setCertificateUploadError(null);
                          
                          setTimeout(() => {
                            setShowAddCertificateForm(false);
                            setCertificateSuccessMessage(null);
                          }, 1500);
                        } else {
                          throw new Error(data?.message || 'Invalid response from server');
                        }
                      } catch (err) {
                        const errorMessage = err instanceof Error ? err.message : 'Unable to add certificate. Please try again.';
                        setCertificateFormError(errorMessage);
                        setIsUploadingCertificate(false);
                      } finally {
                        setIsCertificateSubmitting(false);
                      }
                    }} className="space-y-4">
                      {/* Upload Certificate Section */}
                      <div>
                        <label className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                          Upload Certificate *
                        </label>
                        <input
                          type="file"
                          id="cert-file"
                          accept="image/jpeg,image/png,image/webp,application/pdf"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;

                            // Client-side validation
                            const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
                            if (!allowedMimeTypes.includes(file.type)) {
                              setCertificateUploadError('Unsupported certificate format.');
                              setSelectedCertificateFile(null);
                              setCertificatePreviewUrl(null);
                              return;
                            }

                            const maxSize = 10 * 1024 * 1024; // 10 MB
                            if (file.size > maxSize) {
                              setCertificateUploadError('Certificate must be 10 MB or smaller.');
                              setSelectedCertificateFile(null);
                              setCertificatePreviewUrl(null);
                              return;
                            }

                            setCertificateUploadError(null);
                            setSelectedCertificateFile(file);

                            // Revoke previous object URL if exists
                            if (certificatePreviewUrl) {
                              URL.revokeObjectURL(certificatePreviewUrl);
                            }

                            // Create preview for images
                            if (file.type.startsWith('image/')) {
                              const previewUrl = URL.createObjectURL(file);
                              setCertificatePreviewUrl(previewUrl);
                            } else {
                              setCertificatePreviewUrl(null);
                            }
                          }}
                          disabled={isCertificateSubmitting || isUploadingCertificate}
                          className="hidden"
                        />
                        
                        {!selectedCertificateFile ? (
                          <div
                            onClick={() => document.getElementById('cert-file')?.click()}
                            className="w-full px-6 py-8 border-2 border-dashed border-[#151515]/30 dark:border-[#2D2D35]/50 rounded-xl bg-surface-primary hover:border-[#3b82f6]/50 dark:hover:border-[#3b82f6]/50 transition-all cursor-pointer text-center"
                          >
                            <Upload className="w-10 h-10 text-muted mx-auto mb-3" />
                            <p className="font-sans text-sm font-semibold text-primary mb-1">
                              Choose Certificate
                            </p>
                            <p className="font-sans text-xs text-muted">
                              or browse file
                            </p>
                            <p className="font-sans text-xs text-muted mt-2">
                              JPEG, PNG, WebP or PDF — maximum 10 MB
                            </p>
                          </div>
                        ) : (
                          <div className="w-full p-4 border-2 border-[#151515]/30 dark:border-[#2D2D35]/50 rounded-xl bg-surface-primary">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                {selectedCertificateFile.type === 'application/pdf' ? (
                                  <FileText className="w-8 h-8 text-[#3b82f6]" />
                                ) : (
                                  <Image className="w-8 h-8 text-[#3b82f6]" />
                                )}
                                <div>
                                  <p className="font-sans text-sm font-semibold text-primary">
                                    {selectedCertificateFile.name}
                                  </p>
                                  <p className="font-sans text-xs text-muted">
                                    {selectedCertificateFile.type === 'application/pdf' ? 'PDF' : selectedCertificateFile.type.split('/')[1].toUpperCase()} • {(selectedCertificateFile.size / 1024 / 1024).toFixed(2)} MB
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedCertificateFile(null);
                                  if (certificatePreviewUrl) {
                                    URL.revokeObjectURL(certificatePreviewUrl);
                                    setCertificatePreviewUrl(null);
                                  }
                                  setCertificateUploadError(null);
                                  document.getElementById('cert-file')!.value = '';
                                }}
                                disabled={isCertificateSubmitting || isUploadingCertificate}
                                className="text-xs font-sans font-bold text-[#3b82f6] hover:text-blue-600 transition-colors cursor-pointer disabled:opacity-50"
                              >
                                Change
                              </button>
                            </div>
                            {selectedCertificateFile.type === 'application/pdf' && (
                              <div className="flex items-center gap-2 px-3 py-2 bg-[#3b82f6]/10 border border-[#3b82f6]/20 rounded-lg">
                                <CheckCircle className="w-4 h-4 text-[#3b82f6]" />
                                <p className="font-sans text-xs font-semibold text-[#3b82f6]">
                                  PDF certificate selected
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                        
                        {certificateUploadError && (
                          <p className="font-sans text-xs text-red-600 dark:text-red-400 mt-2">
                            {certificateUploadError}
                          </p>
                        )}
                      </div>

                      {/* Image Preview */}
                      {certificatePreviewUrl && (
                        <div className="w-full">
                          <label className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Preview
                          </label>
                          <div className="w-full border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl overflow-hidden bg-surface-primary">
                            <img
                              src={certificatePreviewUrl}
                              alt="Certificate preview"
                              className="w-full h-auto object-contain"
                              style={{ maxHeight: '400px' }}
                            />
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Certificate Title */}
                        <div>
                          <label htmlFor="cert-title" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Certificate Title *
                          </label>
                          <input
                            type="text"
                            id="cert-title"
                            value={certificateFormData.title}
                            onChange={(e) => setCertificateFormData(prev => ({ ...prev, title: e.target.value }))}
                            disabled={isCertificateSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all disabled:opacity-50"
                            placeholder="Introduction to Cybersecurity"
                          />
                        </div>

                        {/* Issuer */}
                        <div>
                          <label htmlFor="cert-issuer" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Issuer *
                          </label>
                          <input
                            type="text"
                            id="cert-issuer"
                            value={certificateFormData.issuer}
                            onChange={(e) => setCertificateFormData(prev => ({ ...prev, issuer: e.target.value }))}
                            disabled={isCertificateSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all disabled:opacity-50"
                            placeholder="Cisco Networking Academy"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Issue Date */}
                        <div>
                          <label htmlFor="cert-issue-date" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Issue Date *
                          </label>
                          <input
                            type="text"
                            id="cert-issue-date"
                            value={certificateFormData.issueDate}
                            onChange={(e) => setCertificateFormData(prev => ({ ...prev, issueDate: e.target.value }))}
                            disabled={isCertificateSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all disabled:opacity-50"
                            placeholder="January 2026"
                          />
                        </div>

                        {/* Category */}
                        <div>
                          <label htmlFor="cert-category" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Category *
                          </label>
                          <select
                            id="cert-category"
                            value={certificateFormData.category}
                            onChange={(e) => setCertificateFormData(prev => ({ ...prev, category: e.target.value as any }))}
                            disabled={isCertificateSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50 cursor-pointer"
                          >
                            <option value="">Select certificate category</option>
                            <option value="Development">Development</option>
                            <option value="Networking">Networking</option>
                            <option value="Cybersecurity">Cybersecurity</option>
                            <option value="Cloud">Cloud</option>
                            <option value="Database">Database</option>
                            <option value="AI / ML">AI / ML</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>

                      {/* Skills */}
                      <div>
                        <label htmlFor="cert-skills" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                          Skills *
                        </label>
                        <input
                          type="text"
                          id="cert-skills"
                          value={certificateFormData.skills}
                          onChange={(e) => setCertificateFormData(prev => ({ ...prev, skills: e.target.value }))}
                          disabled={isCertificateSubmitting}
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all disabled:opacity-50"
                          placeholder="Cybersecurity, Network Security, Threat Intelligence"
                        />
                        <p className="font-sans text-xs text-muted mt-1">
                          Separate skills with commas
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Credential URL */}
                        <div>
                          <label htmlFor="cert-credential-url" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Credential URL
                          </label>
                          <input
                            type="text"
                            id="cert-credential-url"
                            value={certificateFormData.credentialUrl}
                            onChange={(e) => setCertificateFormData(prev => ({ ...prev, credentialUrl: e.target.value }))}
                            disabled={isCertificateSubmitting}
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans placeholder-[#65615B] dark:placeholder-[#7E7F87] text-primary transition-all disabled:opacity-50"
                            placeholder="https://www.credly.com/..."
                          />
                        </div>

                        {/* Order */}
                        <div>
                          <label htmlFor="cert-order" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                            Order *
                          </label>
                          <input
                            type="number"
                            id="cert-order"
                            value={certificateFormData.order}
                            onChange={(e) => setCertificateFormData(prev => ({ ...prev, order: parseInt(e.target.value) || 0 }))}
                            disabled={isCertificateSubmitting}
                            min="0"
                            className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] text-sm font-sans text-primary transition-all disabled:opacity-50"
                          />
                        </div>
                      </div>

                      {/* Featured */}
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id="cert-featured"
                          checked={certificateFormData.featured}
                          onChange={(e) => setCertificateFormData(prev => ({ ...prev, featured: e.target.checked }))}
                          disabled={isCertificateSubmitting}
                          className="w-5 h-5 rounded border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary text-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer disabled:opacity-50"
                        />
                        <label htmlFor="cert-featured" className="font-sans text-sm text-secondary cursor-pointer">
                          Featured Certificate
                        </label>
                      </div>

                      {/* Visible */}
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id="cert-visible"
                          checked={certificateFormData.isVisible}
                          onChange={(e) => setCertificateFormData(prev => ({ ...prev, isVisible: e.target.checked }))}
                          disabled={isCertificateSubmitting}
                          className="w-5 h-5 rounded border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary text-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer disabled:opacity-50"
                        />
                        <label htmlFor="cert-visible" className="font-sans text-sm text-secondary cursor-pointer">
                          Visible on public portfolio
                        </label>
                      </div>

                      {/* Submit button */}
                      <div className="flex gap-3 pt-2">
                        <motion.button
                          type="submit"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          disabled={isCertificateSubmitting}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-75 text-white font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:cursor-not-allowed"
                        >
                          {isUploadingCertificate ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Uploading certificate...</span>
                            </>
                          ) : isCertificateSubmitting ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Adding...</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4" />
                              <span>Add Certificate</span>
                            </>
                          )}
                        </motion.button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddCertificateForm(false);
                            setCertificateFormData({
                              title: '',
                              issuer: '',
                              issueDate: '',
                              category: '',
                              skills: '',
                              credentialUrl: '',
                              featured: false,
                              order: 0,
                              isVisible: true
                            });
                            setCertificateFormError(null);
                            setCertificateSuccessMessage(null);
                            setSelectedCertificateFile(null);
                            if (certificatePreviewUrl) {
                              URL.revokeObjectURL(certificatePreviewUrl);
                              setCertificatePreviewUrl(null);
                            }
                            setCertificateUploadError(null);
                          }}
                          disabled={isCertificateSubmitting}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-surface-primary hover:bg-[#151515]/5 dark:hover:bg-white/5 text-primary font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <span>Cancel</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Edit Certificate Form Modal */}
        <AnimatePresence>
          {editingCertificateId && (
            <>
              {/* Full-screen Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
                onClick={(event) => {
                  if (event.target === event.currentTarget) {
                    handleCancelEditCertificate();
                  }
                }}
              />
              {/* Modal Positioning Container */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="fixed left-0 right-0 bottom-0 top-[120px] z-[9999] flex items-start justify-center px-4 pb-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-certificate-title"
              >
                <div 
                  className="w-full max-w-full sm:max-w-2xl max-h-[calc(100dvh-136px)] rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] flex flex-col overflow-hidden"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Modal Header */}
                  <div className="flex-shrink-0 bg-surface-primary border-b border-[#151515]/10 dark:border-[#2D2D35]/10 p-6 sm:p-8 pb-4">
                    <div className="flex items-center justify-between">
                      <h2 id="edit-certificate-title" className="font-display text-xl sm:text-2xl font-bold text-primary">
                        Edit Certificate
                      </h2>
                      <button
                        onClick={handleCancelEditCertificate}
                        className="flex items-center justify-center w-10 h-10 rounded-lg bg-surface-primary border-2 border-[#151515]/20 dark:border-slate-700/40 text-muted hover:text-red-600 hover:border-red-600/50 transition-colors cursor-pointer"
                        aria-label="Close modal"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Modal Body with Scroll */}
                  <div className="flex-grow overflow-y-auto p-6 sm:p-8">
                    {/* Success message */}
                    {editCertificateSuccessMessage && (
                      <div className="mb-6 p-4 rounded-xl border-2 border-green-700 dark:border-green-800 bg-green-50 dark:bg-green-950/30">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-5 h-5 text-green-700 dark:text-green-400 flex-shrink-0" />
                          <p className="font-sans text-sm font-semibold text-green-800 dark:text-green-200">
                            {editCertificateSuccessMessage}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Error message */}
                    {editCertificateFormError && (
                      <div className="mb-6 p-4 rounded-xl border-2 border-red-700 dark:border-red-800 bg-red-50 dark:bg-red-950/30">
                        <div className="flex items-center gap-3">
                          <AlertCircle className="w-5 h-5 text-red-700 dark:text-red-400 flex-shrink-0" />
                          <p className="font-sans text-sm font-semibold text-red-800 dark:text-red-200">
                            {editCertificateFormError}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Current Certificate Preview */}
                    {(() => {
                      const cert = certificates.find(c => c._id === editingCertificateId);
                      if (!cert) return null;
                      
                      return (
                        <div className="mb-6 p-4 rounded-xl border-2 border-[#151515]/20 dark:border-slate-700/40 bg-surface-primary">
                          <p className="font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-3">
                            CURRENT CERTIFICATE
                          </p>
                          {cert.certificateUrl && cert.certificateResourceType === "image" ? (
                            <img
                              src={cert.certificateUrl}
                              alt={cert.title}
                              className="w-full h-auto max-h-64 object-contain rounded-lg border border-[#151515]/20 dark:border-slate-700/40"
                            />
                          ) : cert.certificateUrl && (cert.certificateResourceType === "raw" || cert.certificateFormat === "pdf") ? (
                            <div className="w-full p-6 rounded-lg border-2 border-dashed border-[#151515]/20 dark:border-slate-700/40 bg-surface-primary flex flex-col items-center justify-center">
                              <FileText className="w-12 h-12 text-muted mb-2" />
                              <p className="font-sans text-sm font-semibold text-primary mb-1">
                                {cert.title}
                              </p>
                              <p className="font-sans text-xs text-muted">
                                PDF Certificate
                              </p>
                            </div>
                          ) : (
                            <div className="w-full p-6 rounded-lg border-2 border-dashed border-[#151515]/20 dark:border-slate-700/40 bg-surface-primary text-center">
                              <p className="font-sans text-sm text-muted">
                                No certificate file uploaded
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    <form onSubmit={handleEditCertificateSubmit} className="space-y-4">
                      {/* Title */}
                      <div>
                        <label htmlFor="edit-cert-title" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                          Title *
                        </label>
                        <input
                          type="text"
                          id="edit-cert-title"
                          value={editCertificateFormData.title}
                          onChange={(e) => setEditCertificateFormData(prev => ({ ...prev, title: e.target.value }))}
                          disabled={isEditCertificateSubmitting}
                          className="w-full px-4 py-3 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:border-[#3b82f6] focus:ring-[#3b82f6]/20 text-sm font-sans text-primary placeholder-[#65615B] dark:placeholder-[#7E7F87] disabled:opacity-50 disabled:cursor-not-allowed"
                          placeholder="Certificate title"
                        />
                      </div>

                      {/* Issuer */}
                      <div>
                        <label htmlFor="edit-cert-issuer" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                          Issuer *
                        </label>
                        <input
                          type="text"
                          id="edit-cert-issuer"
                          value={editCertificateFormData.issuer}
                          onChange={(e) => setEditCertificateFormData(prev => ({ ...prev, issuer: e.target.value }))}
                          disabled={isEditCertificateSubmitting}
                          className="w-full px-4 py-3 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:border-[#3b82f6] focus:ring-[#3b82f6]/20 text-sm font-sans text-primary placeholder-[#65615B] dark:placeholder-[#7E7F87] disabled:opacity-50 disabled:cursor-not-allowed"
                          placeholder="Issuing organization"
                        />
                      </div>

                      {/* Issue Date */}
                      <div>
                        <label htmlFor="edit-cert-date" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                          Issue Date *
                        </label>
                        <input
                          type="text"
                          id="edit-cert-date"
                          value={editCertificateFormData.issueDate}
                          onChange={(e) => setEditCertificateFormData(prev => ({ ...prev, issueDate: e.target.value }))}
                          disabled={isEditCertificateSubmitting}
                          className="w-full px-4 py-3 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:border-[#3b82f6] focus:ring-[#3b82f6]/20 text-sm font-sans text-primary placeholder-[#65615B] dark:placeholder-[#7E7F87] disabled:opacity-50 disabled:cursor-not-allowed"
                          placeholder="e.g., January 2025"
                        />
                      </div>

                      {/* Category */}
                      <div>
                        <label htmlFor="edit-cert-category" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                          Category *
                        </label>
                        <select
                          id="edit-cert-category"
                          value={editCertificateFormData.category}
                          onChange={(e) => setEditCertificateFormData(prev => ({ ...prev, category: e.target.value as any }))}
                          disabled={isEditCertificateSubmitting}
                          className="w-full px-4 py-3 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:border-[#3b82f6] focus:ring-[#3b82f6]/20 text-sm font-sans text-primary disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <option value="">Select category</option>
                          <option value="Development">Development</option>
                          <option value="Networking">Networking</option>
                          <option value="Cybersecurity">Cybersecurity</option>
                          <option value="Cloud">Cloud</option>
                          <option value="Database">Database</option>
                          <option value="AI / ML">AI / ML</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      {/* Skills */}
                      <div>
                        <label htmlFor="edit-cert-skills" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                          Skills * (comma-separated)
                        </label>
                        <input
                          type="text"
                          id="edit-cert-skills"
                          value={editCertificateFormData.skills}
                          onChange={(e) => setEditCertificateFormData(prev => ({ ...prev, skills: e.target.value }))}
                          disabled={isEditCertificateSubmitting}
                          className="w-full px-4 py-3 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:border-[#3b82f6] focus:ring-[#3b82f6]/20 text-sm font-sans text-primary placeholder-[#65615B] dark:placeholder-[#7E7F87] disabled:opacity-50 disabled:cursor-not-allowed"
                          placeholder="React, TypeScript, Node.js"
                        />
                      </div>

                      {/* Credential URL */}
                      <div>
                        <label htmlFor="edit-cert-credential" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                          Credential URL (optional)
                        </label>
                        <input
                          type="text"
                          id="edit-cert-credential"
                          value={editCertificateFormData.credentialUrl}
                          onChange={(e) => setEditCertificateFormData(prev => ({ ...prev, credentialUrl: e.target.value }))}
                          disabled={isEditCertificateSubmitting}
                          className="w-full px-4 py-3 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:border-[#3b82f6] focus:ring-[#3b82f6]/20 text-sm font-sans text-primary placeholder-[#65615B] dark:placeholder-[#7E7F87] disabled:opacity-50 disabled:cursor-not-allowed"
                          placeholder="https://example.com/verify"
                        />
                      </div>

                      {/* Order */}
                      <div>
                        <label htmlFor="edit-cert-order" className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                          Display Order *
                        </label>
                        <input
                          type="number"
                          id="edit-cert-order"
                          value={editCertificateFormData.order}
                          onChange={(e) => setEditCertificateFormData(prev => ({ ...prev, order: Number(e.target.value) }))}
                          disabled={isEditCertificateSubmitting}
                          className="w-full px-4 py-3 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:ring-4 focus:border-[#3b82f6] focus:ring-[#3b82f6]/20 text-sm font-sans text-primary disabled:opacity-50 disabled:cursor-not-allowed"
                          placeholder="0"
                        />
                      </div>

                      {/* Featured */}
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id="edit-cert-featured"
                          checked={editCertificateFormData.featured}
                          onChange={(e) => setEditCertificateFormData(prev => ({ ...prev, featured: e.target.checked }))}
                          disabled={isEditCertificateSubmitting}
                          className="w-5 h-5 rounded border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary text-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer disabled:opacity-50"
                        />
                        <label htmlFor="edit-cert-featured" className="font-sans text-sm text-secondary cursor-pointer">
                          Featured Certificate
                        </label>
                      </div>

                      {/* Visible */}
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id="edit-cert-visible"
                          checked={editCertificateFormData.isVisible}
                          onChange={(e) => setEditCertificateFormData(prev => ({ ...prev, isVisible: e.target.checked }))}
                          disabled={isEditCertificateSubmitting}
                          className="w-5 h-5 rounded border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary text-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer disabled:opacity-50"
                        />
                        <label htmlFor="edit-cert-visible" className="font-sans text-sm text-secondary cursor-pointer">
                          Visible on public portfolio
                        </label>
                      </div>

                      {/* Submit button */}
                      <div className="flex gap-3 pt-2">
                        <motion.button
                          type="submit"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          disabled={isEditCertificateSubmitting}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-75 text-white font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:cursor-not-allowed"
                        >
                          {isEditCertificateSubmitting ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Updating...</span>
                            </>
                          ) : (
                            <>
                              <Pencil className="w-4 h-4" />
                              <span>Update Certificate</span>
                            </>
                          )}
                        </motion.button>
                        <button
                          type="button"
                          onClick={handleCancelEditCertificate}
                          disabled={isEditCertificateSubmitting}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-surface-primary hover:bg-[#151515]/5 dark:hover:bg-white/5 text-primary font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <span>Cancel</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Delete Certificate Confirmation Modal */}
        <AnimatePresence>
          {deletingCertificateId && (
            <>
              {/* Full-screen Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
                onClick={(event) => {
                  if (event.target === event.currentTarget) {
                    handleCancelCertificateDelete();
                  }
                }}
              />
              {/* Modal Positioning Container */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="fixed left-0 right-0 bottom-0 top-[120px] z-[9999] flex items-start justify-center px-4 pb-4"
                role="dialog"
                aria-modal="true"
              >
                <div 
                  className="w-full max-w-md rounded-xl border-2 border-red-700 dark:border-red-800 bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] flex flex-col overflow-hidden"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Modal Header */}
                  <div className="flex-shrink-0 bg-red-50 dark:bg-red-950/20 border-b border-red-700/20 dark:border-red-800/20 p-6">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 border-2 border-red-700 dark:border-red-800">
                        <Trash2 className="w-6 h-6 text-red-700 dark:text-red-400" />
                      </div>
                      <h2 className="font-display text-xl font-bold text-red-900 dark:text-red-100">
                        Delete Certificate?
                      </h2>
                    </div>
                  </div>

                  {/* Modal Body */}
                  <div className="p-6">
                    {(() => {
                      const cert = certificates.find(c => c._id === deletingCertificateId);
                      if (!cert) return null;
                      
                      return (
                        <>
                          <p className="font-sans text-sm text-primary mb-4">
                            Are you sure you want to permanently delete:
                          </p>
                          <div className="p-4 rounded-lg border-2 border-[#151515]/20 dark:border-slate-700/40 bg-surface-primary mb-4">
                            <p className="font-display font-bold text-primary">
                              {cert.title}
                            </p>
                            <p className="font-sans text-sm text-secondary">
                              {cert.issuer}
                            </p>
                          </div>
                          <p className="font-sans text-sm font-semibold text-red-700 dark:text-red-300 mb-6">
                            This action cannot be undone. This certificate entry will be permanently removed.
                          </p>
                        </>
                      );
                    })()}

                    {/* Error message */}
                    {certificateDeleteError && (
                      <div className="mb-4 p-3 rounded-lg border border-red-700 dark:border-red-800 bg-red-50 dark:bg-red-950/30">
                        <p className="font-sans text-sm font-semibold text-red-800 dark:text-red-200">
                          {certificateDeleteError}
                        </p>
                      </div>
                    )}

                    {/* Success message */}
                    {certificateDeleteSuccessMessage && (
                      <div className="mb-4 p-3 rounded-lg border border-green-700 dark:border-green-800 bg-green-50 dark:bg-green-950/30">
                        <p className="font-sans text-sm font-semibold text-green-800 dark:text-green-200">
                          {certificateDeleteSuccessMessage}
                        </p>
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex gap-3">
                      <button
                        onClick={handleCancelCertificateDelete}
                        disabled={certificateDeleteSuccessMessage !== null}
                        className="flex-1 px-4 py-3 bg-surface-primary hover:bg-[#151515]/5 dark:hover:bg-white/5 text-primary font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Cancel
                      </button>
                      <motion.button
                        onClick={handleConfirmCertificateDelete}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        disabled={certificateDeleteSuccessMessage !== null}
                        className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 disabled:opacity-75 text-white font-sans font-bold rounded-xl border-2 border-red-800 shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:cursor-not-allowed"
                      >
                        Delete permanently
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* ACHIEVEMENTS MANAGEMENT SECTION */}
        {activeTab === 'achievements' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="w-full"
          >
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-primary mb-2">
                  Achievements Management
                </h2>
                <p className="font-sans text-sm text-secondary">
                  Manage the achievements displayed on the public portfolio.
                </p>
                {!isAchievementsLoading && !achievementsError && (
                  <p className="font-sans text-xs text-muted mt-1">
                    Total achievements: {achievements.length}
                  </p>
                )}
              </div>
              <button
                onClick={() => {
                  setShowAddAchievementForm(true);
                  setAchievementFormError(null);
                  setAchievementSuccessMessage(null);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#3b82f6] hover:bg-blue-600 text-white font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add Achievement</span>
              </button>
            </div>

            {/* Loading state */}
            {isAchievementsLoading && (
              <div className="mt-6 flex items-center justify-center py-12">
                <div className="flex flex-col items-center gap-3">
                  <RefreshCw className="w-8 h-8 text-[#3b82f6] animate-spin" />
                  <p className="font-sans text-sm text-muted">Loading achievements...</p>
                </div>
              </div>
            )}

            {/* Error state */}
            {achievementsError && (
              <div className="mt-6 p-4 rounded-xl border-2 border-red-700 dark:border-red-800 bg-red-50 dark:bg-red-950/30">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-700 dark:text-red-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-sans text-sm font-semibold text-red-800 dark:text-red-200">
                      {achievementsError}
                    </p>
                    <button
                      onClick={fetchAchievements}
                      className="mt-2 font-sans text-xs font-bold text-red-700 dark:text-red-300 underline cursor-pointer"
                    >
                      Retry
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Achievement list */}
            {!isAchievementsLoading && !achievementsError && (
              <div className="mt-6 space-y-3">
                {achievements.length === 0 ? (
                  <div className="p-8 rounded-xl border-2 border-dashed border-[#151515]/20 dark:border-[#2D2D35]/20 bg-surface-primary">
                    <p className="font-sans text-sm text-muted text-center">
                      No achievements added yet. Click "Add Achievement" to create your first achievement.
                    </p>
                  </div>
                ) : (
                  achievements.map((achievement) => (
                    <div
                      key={achievement._id}
                      className="p-4 rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35]"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-[10px] font-bold text-muted uppercase tracking-wider">
                              {achievement.category}
                            </span>
                            {!achievement.isVisible && (
                              <span className="px-2 py-0.5 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-[10px] font-sans font-bold uppercase">
                                Hidden
                              </span>
                            )}
                          </div>
                          <h3 className="font-sans font-bold text-base text-primary mb-1 truncate">
                            {achievement.title}
                          </h3>
                          {achievement.metric && (
                            <p className="font-mono text-lg font-bold text-[#3b82f6] mb-1">
                              {achievement.metric}
                            </p>
                          )}
                          <p className="font-sans text-sm text-secondary line-clamp-2">
                            {achievement.description}
                          </p>
                          <div className="flex items-center gap-4 mt-2">
                            {achievement.date && (
                              <span className="font-mono text-xs text-muted">
                                {achievement.date}
                              </span>
                            )}
                            {achievement.link && (
                              <a
                                href={achievement.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-sans text-xs text-[#3b82f6] hover:underline flex items-center gap-1"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>View</span>
                              </a>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-row items-center gap-2">
                          <button
                            onClick={() => handleAchievementVisibilityToggle(achievement)}
                            disabled={achievementVisibilityLoading === achievement._id}
                            className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer disabled:opacity-50"
                            title={achievement.isVisible ? 'Hide achievement' : 'Show achievement'}
                          >
                            {achievementVisibilityLoading === achievement._id ? (
                              <RefreshCw className="w-4 h-4 text-muted animate-spin" />
                            ) : achievement.isVisible ? (
                              <Eye className="w-4 h-4 text-muted" />
                            ) : (
                              <EyeOff className="w-4 h-4 text-muted" />
                            )}
                          </button>
                          <button
                            onClick={() => handleEditAchievementClick(achievement)}
                            className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                            title="Edit achievement"
                          >
                            <Pencil className="w-4 h-4 text-muted" />
                          </button>
                          <button
                            onClick={() => handleAchievementDeleteClick(achievement)}
                            className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-red-700 dark:hover:border-red-800 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
                            title="Delete achievement"
                          >
                            <Trash2 className="w-4 h-4 text-muted hover:text-red-700 dark:hover:text-red-400" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Visibility success message */}
            {achievementVisibilitySuccessMessage && (
              <div className="mt-4 p-3 rounded-lg border border-green-700 dark:border-green-800 bg-green-50 dark:bg-green-950/30">
                <p className="font-sans text-sm font-semibold text-green-800 dark:text-green-200">
                  {achievementVisibilitySuccessMessage}
                </p>
              </div>
            )}

            {/* Visibility error message */}
            {achievementVisibilityError && (
              <div className="mt-4 p-3 rounded-lg border border-red-700 dark:border-red-800 bg-red-50 dark:bg-red-950/30">
                <p className="font-sans text-sm font-semibold text-red-800 dark:text-red-200">
                  {achievementVisibilityError}
                </p>
              </div>
            )}
          </motion.div>
        )}

        {/* Add Achievement Form Modal */}
        <AnimatePresence>
          {showAddAchievementForm && (
            <>
              {/* Full-screen Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
                onClick={(event) => {
                  if (event.target === event.currentTarget) {
                    setShowAddAchievementForm(false);
                    setAchievementFormError(null);
                    setAchievementSuccessMessage(null);
                  }
                }}
              />
              {/* Modal Positioning Container */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
              >
                <div className="w-full max-w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]">
                  {/* Modal Header */}
                  <div className="sticky top-0 bg-surface-primary border-b-2 border-[#151515]/10 dark:border-slate-800/60 p-4 flex items-center justify-between z-10">
                    <h3 className="font-display text-xl font-bold text-primary">Add Achievement</h3>
                    <button
                      onClick={() => {
                        setShowAddAchievementForm(false);
                        setAchievementFormError(null);
                        setAchievementSuccessMessage(null);
                        setAchievementFormData({
                          title: '',
                          description: '',
                          category: 'Coding',
                          metric: '',
                          date: '',
                          link: '',
                          order: 0,
                          isVisible: true
                        });
                      }}
                      className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5 text-muted" />
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div className="p-4">
                    <form onSubmit={handleAddAchievement} className="space-y-4">
                      {/* Title */}
                      <div>
                        <label className="block font-sans font-bold text-xs text-primary uppercase tracking-wider mb-1.5">
                          Title *
                        </label>
                        <input
                          type="text"
                          value={achievementFormData.title}
                          onChange={(e) => setAchievementFormData({ ...achievementFormData, title: e.target.value })}
                          placeholder="e.g., 130+ LeetCode Problems Solved"
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary placeholder-muted transition-all"
                          required
                        />
                      </div>

                      {/* Description */}
                      <div>
                        <label className="block font-sans font-bold text-xs text-primary uppercase tracking-wider mb-1.5">
                          Description *
                        </label>
                        <textarea
                          value={achievementFormData.description}
                          onChange={(e) => setAchievementFormData({ ...achievementFormData, description: e.target.value })}
                          placeholder="Brief description of the achievement..."
                          rows={3}
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary placeholder-muted transition-all resize-none"
                          required
                        />
                      </div>

                      {/* Category */}
                      <div>
                        <label className="block font-sans font-bold text-xs text-primary uppercase tracking-wider mb-1.5">
                          Category *
                        </label>
                        <select
                          value={achievementFormData.category}
                          onChange={(e) => setAchievementFormData({ ...achievementFormData, category: e.target.value as any })}
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary transition-all"
                          required
                        >
                          <option value="Coding">Coding</option>
                          <option value="Competition">Competition</option>
                          <option value="Academic">Academic</option>
                          <option value="Development">Development</option>
                          <option value="Recognition">Recognition</option>
                          <option value="Certification">Certification</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      {/* Metric */}
                      <div>
                        <label className="block font-sans font-bold text-xs text-primary uppercase tracking-wider mb-1.5">
                          Metric (optional)
                        </label>
                        <input
                          type="text"
                          value={achievementFormData.metric}
                          onChange={(e) => setAchievementFormData({ ...achievementFormData, metric: e.target.value })}
                          placeholder="e.g., 130+, 1st Place, Gold"
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary placeholder-muted transition-all"
                        />
                      </div>

                      {/* Date */}
                      <div>
                        <label className="block font-sans font-bold text-xs text-primary uppercase tracking-wider mb-1.5">
                          Date/Year (optional)
                        </label>
                        <input
                          type="text"
                          value={achievementFormData.date}
                          onChange={(e) => setAchievementFormData({ ...achievementFormData, date: e.target.value })}
                          placeholder="e.g., 2026, January 2026"
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary placeholder-muted transition-all"
                        />
                      </div>

                      {/* External Link */}
                      <div>
                        <label className="block font-sans font-bold text-xs text-primary uppercase tracking-wider mb-1.5">
                          External Link (optional)
                        </label>
                        <input
                          type="url"
                          value={achievementFormData.link}
                          onChange={(e) => setAchievementFormData({ ...achievementFormData, link: e.target.value })}
                          placeholder="https://example.com"
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary placeholder-muted transition-all"
                        />
                      </div>

                      {/* Order */}
                      <div>
                        <label className="block font-sans font-bold text-xs text-primary uppercase tracking-wider mb-1.5">
                          Display Order
                        </label>
                        <input
                          type="number"
                          value={achievementFormData.order}
                          onChange={(e) => setAchievementFormData({ ...achievementFormData, order: parseInt(e.target.value) || 0 })}
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary transition-all"
                        />
                      </div>

                      {/* Is Visible */}
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="achievement-visible"
                          checked={achievementFormData.isVisible}
                          onChange={(e) => setAchievementFormData({ ...achievementFormData, isVisible: e.target.checked })}
                          className="w-4 h-4 rounded border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 cursor-pointer"
                        />
                        <label htmlFor="achievement-visible" className="font-sans text-sm text-primary cursor-pointer">
                          Visible on public portfolio
                        </label>
                      </div>

                      {/* Error message */}
                      {achievementFormError && (
                        <div className="p-3 rounded-lg border border-red-700 dark:border-red-800 bg-red-50 dark:bg-red-950/30">
                          <p className="font-sans text-sm font-semibold text-red-800 dark:text-red-200">
                            {achievementFormError}
                          </p>
                        </div>
                      )}

                      {/* Success message */}
                      {achievementSuccessMessage && (
                        <div className="p-3 rounded-lg border border-green-700 dark:border-green-800 bg-green-50 dark:bg-green-950/30">
                          <p className="font-sans text-sm font-semibold text-green-800 dark:text-green-200">
                            {achievementSuccessMessage}
                          </p>
                        </div>
                      )}

                      {/* Action buttons */}
                      <div className="flex gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddAchievementForm(false);
                            setAchievementFormData({
                              title: '',
                              description: '',
                              category: 'Coding',
                              metric: '',
                              date: '',
                              link: '',
                              order: 0,
                              isVisible: true
                            });
                            setAchievementFormError(null);
                            setAchievementSuccessMessage(null);
                          }}
                          disabled={isAchievementSubmitting}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-surface-primary hover:bg-[#151515]/5 dark:hover:bg-white/5 text-primary font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <span>Cancel</span>
                        </button>
                        <motion.button
                          type="submit"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          disabled={isAchievementSubmitting}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-75 text-white font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:cursor-not-allowed"
                        >
                          {isAchievementSubmitting ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Adding...</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4" />
                              <span>Add Achievement</span>
                            </>
                          )}
                        </motion.button>
                      </div>
                    </form>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Edit Achievement Form Modal */}
        <AnimatePresence>
          {editingAchievementId && (
            <>
              {/* Full-screen Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
                onClick={(event) => {
                  if (event.target === event.currentTarget) {
                    handleCancelEditAchievement();
                  }
                }}
              />
              {/* Modal Positioning Container */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
              >
                <div className="w-full max-w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]">
                  {/* Modal Header */}
                  <div className="sticky top-0 bg-surface-primary border-b-2 border-[#151515]/10 dark:border-slate-800/60 p-4 flex items-center justify-between z-10">
                    <h3 className="font-display text-xl font-bold text-primary">Edit Achievement</h3>
                    <button
                      onClick={handleCancelEditAchievement}
                      className="p-2 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 hover:border-[#151515] dark:hover:border-[#2D2D35] transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5 text-muted" />
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div className="p-4">
                    <form onSubmit={handleEditAchievementSubmit} className="space-y-4">
                      {/* Title */}
                      <div>
                        <label className="block font-sans font-bold text-xs text-primary uppercase tracking-wider mb-1.5">
                          Title *
                        </label>
                        <input
                          type="text"
                          value={editAchievementFormData.title}
                          onChange={(e) => setEditAchievementFormData({ ...editAchievementFormData, title: e.target.value })}
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary transition-all"
                          required
                        />
                      </div>

                      {/* Description */}
                      <div>
                        <label className="block font-sans font-bold text-xs text-primary uppercase tracking-wider mb-1.5">
                          Description *
                        </label>
                        <textarea
                          value={editAchievementFormData.description}
                          onChange={(e) => setEditAchievementFormData({ ...editAchievementFormData, description: e.target.value })}
                          rows={3}
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary transition-all resize-none"
                          required
                        />
                      </div>

                      {/* Category */}
                      <div>
                        <label className="block font-sans font-bold text-xs text-primary uppercase tracking-wider mb-1.5">
                          Category *
                        </label>
                        <select
                          value={editAchievementFormData.category}
                          onChange={(e) => setEditAchievementFormData({ ...editAchievementFormData, category: e.target.value as any })}
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary transition-all"
                          required
                        >
                          <option value="Coding">Coding</option>
                          <option value="Competition">Competition</option>
                          <option value="Academic">Academic</option>
                          <option value="Development">Development</option>
                          <option value="Recognition">Recognition</option>
                          <option value="Certification">Certification</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      {/* Metric */}
                      <div>
                        <label className="block font-sans font-bold text-xs text-primary uppercase tracking-wider mb-1.5">
                          Metric (optional)
                        </label>
                        <input
                          type="text"
                          value={editAchievementFormData.metric}
                          onChange={(e) => setEditAchievementFormData({ ...editAchievementFormData, metric: e.target.value })}
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary transition-all"
                        />
                      </div>

                      {/* Date */}
                      <div>
                        <label className="block font-sans font-bold text-xs text-primary uppercase tracking-wider mb-1.5">
                          Date/Year (optional)
                        </label>
                        <input
                          type="text"
                          value={editAchievementFormData.date}
                          onChange={(e) => setEditAchievementFormData({ ...editAchievementFormData, date: e.target.value })}
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary transition-all"
                        />
                      </div>

                      {/* External Link */}
                      <div>
                        <label className="block font-sans font-bold text-xs text-primary uppercase tracking-wider mb-1.5">
                          External Link (optional)
                        </label>
                        <input
                          type="url"
                          value={editAchievementFormData.link}
                          onChange={(e) => setEditAchievementFormData({ ...editAchievementFormData, link: e.target.value })}
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary transition-all"
                        />
                      </div>

                      {/* Order */}
                      <div>
                        <label className="block font-sans font-bold text-xs text-primary uppercase tracking-wider mb-1.5">
                          Display Order
                        </label>
                        <input
                          type="number"
                          value={editAchievementFormData.order}
                          onChange={(e) => setEditAchievementFormData({ ...editAchievementFormData, order: parseInt(e.target.value) || 0 })}
                          className="w-full px-4 py-2.5 bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 text-sm font-sans text-primary transition-all"
                        />
                      </div>

                      {/* Is Visible */}
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="edit-achievement-visible"
                          checked={editAchievementFormData.isVisible}
                          onChange={(e) => setEditAchievementFormData({ ...editAchievementFormData, isVisible: e.target.checked })}
                          className="w-4 h-4 rounded border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary focus:outline-none focus:border-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 cursor-pointer"
                        />
                        <label htmlFor="edit-achievement-visible" className="font-sans text-sm text-primary cursor-pointer">
                          Visible on public portfolio
                        </label>
                      </div>

                      {/* Error message */}
                      {editAchievementFormError && (
                        <div className="p-3 rounded-lg border border-red-700 dark:border-red-800 bg-red-50 dark:bg-red-950/30">
                          <p className="font-sans text-sm font-semibold text-red-800 dark:text-red-200">
                            {editAchievementFormError}
                          </p>
                        </div>
                      )}

                      {/* Success message */}
                      {editAchievementSuccessMessage && (
                        <div className="p-3 rounded-lg border border-green-700 dark:border-green-800 bg-green-50 dark:bg-green-950/30">
                          <p className="font-sans text-sm font-semibold text-green-800 dark:text-green-200">
                            {editAchievementSuccessMessage}
                          </p>
                        </div>
                      )}

                      {/* Action buttons */}
                      <div className="flex gap-3 pt-2">
                        <button
                          type="button"
                          onClick={handleCancelEditAchievement}
                          disabled={isEditAchievementSubmitting}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-surface-primary hover:bg-[#151515]/5 dark:hover:bg-white/5 text-primary font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <span>Cancel</span>
                        </button>
                        <motion.button
                          type="submit"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          disabled={isEditAchievementSubmitting}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-75 text-white font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[3px_3px_0px_0px_#151515] dark:shadow-[3px_3px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:cursor-not-allowed"
                        >
                          {isEditAchievementSubmitting ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Updating...</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-4 h-4" />
                              <span>Update Achievement</span>
                            </>
                          )}
                        </motion.button>
                      </div>
                    </form>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Delete Achievement Confirmation Modal */}
        <AnimatePresence>
          {deletingAchievementId && (
            <>
              {/* Full-screen Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998]"
                onClick={(event) => {
                  if (event.target === event.currentTarget) {
                    handleCancelAchievementDelete();
                  }
                }}
              />
              {/* Modal Positioning Container */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
              >
                <div className="w-full max-w-full sm:max-w-lg bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]">
                  <div className="p-6">
                    <h3 className="font-display text-xl font-bold text-primary mb-4">
                      Delete Achievement
                    </h3>

                    {/* Confirmation message */}
                    {(() => {
                      const achievement = achievements.find(a => a._id === deletingAchievementId);
                      return achievement ? (
                        <>
                          <p className="font-sans text-sm text-secondary mb-4">
                            Are you sure you want to delete the achievement:
                          </p>
                          <div className="p-3 rounded-lg border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 bg-surface-primary mb-4">
                            <p className="font-sans font-bold text-sm text-primary">
                              {achievement.title}
                            </p>
                            {achievement.metric && (
                              <p className="font-mono text-sm text-[#3b82f6]">
                                {achievement.metric}
                              </p>
                            )}
                          </div>
                          <p className="font-sans text-xs text-muted">
                            This action cannot be undone. This achievement entry will be permanently removed.
                          </p>
                        </>
                      ) : null;
                    })()}

                    {/* Error message */}
                    {achievementDeleteError && (
                      <div className="mb-4 p-3 rounded-lg border border-red-700 dark:border-red-800 bg-red-50 dark:bg-red-950/30">
                        <p className="font-sans text-sm font-semibold text-red-800 dark:text-red-200">
                          {achievementDeleteError}
                        </p>
                      </div>
                    )}

                    {/* Success message */}
                    {achievementDeleteSuccessMessage && (
                      <div className="mb-4 p-3 rounded-lg border border-green-700 dark:border-green-800 bg-green-50 dark:bg-green-950/30">
                        <p className="font-sans text-sm font-semibold text-green-800 dark:text-green-200">
                          {achievementDeleteSuccessMessage}
                        </p>
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex gap-3">
                      <button
                        onClick={handleCancelAchievementDelete}
                        disabled={achievementDeleteSuccessMessage !== null}
                        className="flex-1 px-4 py-3 bg-surface-primary hover:bg-[#151515]/5 dark:hover:bg-white/5 text-primary font-sans font-bold rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Cancel
                      </button>
                      <motion.button
                        onClick={handleConfirmAchievementDelete}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        disabled={achievementDeleteSuccessMessage !== null}
                        className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 disabled:opacity-75 text-white font-sans font-bold rounded-xl border-2 border-red-800 shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer text-sm disabled:cursor-not-allowed"
                      >
                        Delete permanently
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* SECTION DIVIDERS MANAGEMENT SECTION */}
        {activeTab === 'sectionDividers' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="w-full"
          >
            {/* Success/Error Messages */}
            <AnimatePresence>
              {profileSuccessMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-6 p-4 bg-green-500/10 border-2 border-green-500/40 rounded-xl font-sans text-sm text-green-600 dark:text-green-400"
                >
                  <p className="font-semibold">{profileSuccessMessage}</p>
                </motion.div>
              )}
              {profileSaveError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-6 p-4 bg-red-500/10 border-2 border-red-500/40 rounded-xl font-sans text-sm text-red-600 dark:text-red-400"
                >
                  <p className="font-semibold">{profileSaveError}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Section Header */}
            <div className="mb-8">
              <h2 className="font-display text-3xl font-extrabold text-primary tracking-tight mb-2">
                Section Dividers
              </h2>
              <p className="font-sans text-base text-secondary">
                Edit the footer content for each portfolio section
              </p>
            </div>

            {/* Section Dividers Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {Object.entries(sectionDividersFormData).map(([key, divider]) => (
                <div
                  key={key}
                  className="bg-surface-primary border-2 border-[#151515] dark:border-[#2D2D35] rounded-xl p-6 shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35]"
                >
                  <h3 className="font-display text-lg font-bold text-primary mb-4 flex items-center gap-2">
                    <span className="text-[#3b82f6]">{divider.sectionNumber}</span>
                    <span>•</span>
                    <span>{key.charAt(0).toUpperCase() + key.slice(1)}</span>
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block font-mono text-xs font-bold text-muted uppercase tracking-wider mb-2">
                        Section Number
                      </label>
                      <input
                        type="text"
                        value={divider.sectionNumber}
                        onChange={(e) => {
                          setSectionDividersFormData(prev => ({
                            ...prev,
                            [key]: { ...prev[key as keyof SectionDividers], sectionNumber: e.target.value }
                          }));
                        }}
                        className="w-full px-4 py-3 bg-surface-primary border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 rounded-lg font-sans text-sm text-primary focus:border-[#3b82f6] focus:outline-none transition-colors"
                      />
                    </div>
                    
                    <div>
                      <label className="block font-mono text-xs font-bold text-muted uppercase tracking-wider mb-2">
                        Section Name
                      </label>
                      <input
                        type="text"
                        value={divider.sectionName}
                        onChange={(e) => {
                          setSectionDividersFormData(prev => ({
                            ...prev,
                            [key]: { ...prev[key as keyof SectionDividers], sectionName: e.target.value }
                          }));
                        }}
                        className="w-full px-4 py-3 bg-surface-primary border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 rounded-lg font-sans text-sm text-primary focus:border-[#3b82f6] focus:outline-none transition-colors"
                      />
                    </div>
                    
                    <div>
                      <label className="block font-mono text-xs font-bold text-muted uppercase tracking-wider mb-2">
                        Center Text
                      </label>
                      <input
                        type="text"
                        value={divider.centerText}
                        onChange={(e) => {
                          setSectionDividersFormData(prev => ({
                            ...prev,
                            [key]: { ...prev[key as keyof SectionDividers], centerText: e.target.value }
                          }));
                        }}
                        className="w-full px-4 py-3 bg-surface-primary border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 rounded-lg font-sans text-sm text-primary focus:border-[#3b82f6] focus:outline-none transition-colors"
                      />
                    </div>
                    
                    <div>
                      <label className="block font-mono text-xs font-bold text-muted uppercase tracking-wider mb-2">
                        Right Text
                      </label>
                      <input
                        type="text"
                        value={divider.rightText}
                        onChange={(e) => {
                          setSectionDividersFormData(prev => ({
                            ...prev,
                            [key]: { ...prev[key as keyof SectionDividers], rightText: e.target.value }
                          }));
                        }}
                        className="w-full px-4 py-3 bg-surface-primary border-2 border-[#151515]/20 dark:border-[#2D2D35]/20 rounded-lg font-sans text-sm text-primary focus:border-[#3b82f6] focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
              <button
                onClick={handleSaveSectionDividers}
                disabled={isSavingProfile}
                className="px-8 py-4 bg-[#3b82f6] hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-sans font-bold text-sm rounded-xl transition-colors cursor-pointer shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] hover:-translate-y-0.5"
              >
                {isSavingProfile ? 'Saving...' : 'Save All Section Dividers'}
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </section>
    
    <GlobalFooter 
      sectionNumber="ADMIN"
      sectionName="DASHBOARD"
      centerText="MANAGE CONTENT"
      rightText="PORTFOLIO"
    />
    </>
  );
}
