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
  GraduationCap
} from "lucide-react";
import { getSkillIconMeta, hexToRgba } from "../utils/skillIcons";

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
  const [activeTab, setActiveTab] = useState<'skills' | 'education'>('skills');
  const [skills, setSkills] = useState<BackendSkill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Education state
  const [education, setEducation] = useState<BackendEducation[]>([]);
  const [isEducationLoading, setIsEducationLoading] = useState(true);
  const [educationError, setEducationError] = useState<string | null>(null);
  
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
    setDeletingSkillId(null); // Close delete confirmation if open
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
  };

  const handleCancelEdit = () => {
    setEditingSkillId(null);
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

  useEffect(() => {
    if (activeTab === 'education') {
      fetchEducation();
    }
  }, [activeTab]);

  // Scroll lock for modals
  useEffect(() => {
    const isAnyModalOpen = showAddForm || showAddEducationForm || editingSkillId || editingEducationId || deletingSkillId || deletingEducationId;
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
  }, [showAddForm, showAddEducationForm, editingSkillId, editingEducationId, deletingSkillId, deletingEducationId]);

  // Escape key handler for modals
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showAddForm) setShowAddForm(false);
        if (showAddEducationForm) setShowAddEducationForm(false);
        if (editingSkillId) handleCancelEdit();
        if (editingEducationId) handleCancelEditEducation();
        if (deletingSkillId) handleCancelDelete();
        if (deletingEducationId) handleCancelEducationDelete();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [showAddForm, showAddEducationForm, editingSkillId, editingEducationId, deletingSkillId, deletingEducationId]);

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
          className="fixed left-0 right-0 top-[120px] z-[9999] flex items-start justify-center px-4 pb-4"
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
    <section className="scroll-mt-24 sm:scroll-mt-28 py-16 sm:py-24 md:py-28 relative overflow-hidden bg-transparent text-[var(--text-main)] w-full" style={{ isolation: "isolate" }}>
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
          </nav>
        </motion.div>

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
                    className="w-full max-w-2xl max-h-[calc(100dvh-136px)] rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] flex flex-col overflow-hidden"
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
                          className="p-2 rounded-lg hover:bg-[#151515]/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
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
                              <button
                                type="button"
                                onClick={() => handleEditClick(skill)}
                                aria-label="Edit skill"
                                title="Edit skill"
                                className="inline-flex items-center justify-center w-10 h-10 rounded-md hover:bg-[#151515]/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                              >
                                <Pencil className="w-5 h-5 text-muted" />
                              </button>
                              {/* Visibility toggle button */}
                              <motion.button
                                type="button"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleVisibilityToggle(skill)}
                                disabled={togglingSkillId === skill._id}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-75 text-white font-sans font-bold text-xs rounded-lg border-2 border-[#151515] dark:border-[#2D2D35] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer disabled:cursor-not-allowed"
                              >
                                {togglingSkillId === skill._id ? (
                                  <>
                                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                    <span>UPDATING...</span>
                                  </>
                                ) : (
                                  <>
                                    {skill.isVisible ? (
                                      <EyeOff className="w-3.5 h-3.5" />
                                    ) : (
                                      <Eye className="w-3.5 h-3.5" />
                                    )}
                                    <span>{skill.isVisible ? 'Hide' : 'Show'}</span>
                                  </>
                                )}
                              </motion.button>
                              {/* Delete button */}
                              <motion.button
                                type="button"
                                whileHover={{ y: -1 }}
                                whileTap={{ y: 0 }}
                                onClick={() => handleDeleteClick(skill)}
                                aria-label="Delete skill"
                                title="Delete skill"
                                className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-red-500 hover:bg-red-600 text-white border-2 border-[#151515] dark:border-[#2D2D35] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] transition-all duration-300 cursor-pointer"
                              >
                                <Trash2 className="w-5 h-5" />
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

                    {/* Edit Form */}
                    <AnimatePresence>
                      {editingSkillId === skill._id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="mt-4 pt-4 border-t-2 border-[#151515]/10 dark:border-slate-800/60"
                        >
                          {/* Success message */}
                          {editSuccessMessage && (
                            <motion.div
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 text-sm font-medium"
                            >
                              {editSuccessMessage}
                            </motion.div>
                          )}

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

                          <form onSubmit={handleUpdateSkill} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {/* Name */}
                              <div>
                                <label htmlFor={`edit-name-${skill._id}`} className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                  Name *
                                </label>
                                <input
                                  type="text"
                                  id={`edit-name-${skill._id}`}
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
                                <label htmlFor={`edit-category-${skill._id}`} className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                  Category *
                                </label>
                                <select
                                  id={`edit-category-${skill._id}`}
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
                              <label htmlFor={`edit-description-${skill._id}`} className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                Description *
                              </label>
                              <textarea
                                id={`edit-description-${skill._id}`}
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
                                <label htmlFor={`edit-icon-${skill._id}`} className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                  Icon *
                                </label>
                                <input
                                  type="text"
                                  id={`edit-icon-${skill._id}`}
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
                                <label htmlFor={`edit-order-${skill._id}`} className="block font-sans font-extrabold text-xs text-primary uppercase tracking-wider mb-2">
                                  Order *
                                </label>
                                <input
                                  type="number"
                                  id={`edit-order-${skill._id}`}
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
                                id={`edit-isVisible-${skill._id}`}
                                name="isVisible"
                                checked={editFormData.isVisible}
                                onChange={handleEditFormChange}
                                disabled={isEditing}
                                className="w-5 h-5 rounded border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary text-[#3b82f6] focus:ring-4 focus:ring-[#3b82f6]/20 focus:border-[#3b82f6] cursor-pointer disabled:opacity-50"
                              />
                              <label htmlFor={`edit-isVisible-${skill._id}`} className="font-sans text-sm text-secondary cursor-pointer">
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
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
        )}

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
                      className="w-full max-w-2xl max-h-[calc(100dvh-136px)] rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] flex flex-col overflow-hidden"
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
                            className="p-2 rounded-lg hover:bg-[#151515]/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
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
                      className="w-full max-w-2xl max-h-[calc(100dvh-136px)] rounded-xl border-2 border-[#151515] dark:border-[#2D2D35] bg-surface-primary shadow-[4px_4px_0px_0px_#151515] dark:shadow-[4px_4px_0px_0px_#2D2D35] flex flex-col overflow-hidden"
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
                            className="p-2 rounded-lg hover:bg-[#151515]/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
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
                            <button
                              onClick={() => handleEditEducationClick(edu)}
                              aria-label="Edit education"
                              title="Edit education"
                              className="inline-flex items-center justify-center w-10 h-10 rounded-md hover:bg-[#151515]/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-5 h-5 text-muted" />
                            </button>
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleEducationVisibilityToggle(edu)}
                              disabled={togglingEducationId === edu._id}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-75 text-white font-sans font-bold text-xs rounded-lg border-2 border-[#151515] dark:border-[#2D2D35] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer disabled:cursor-not-allowed"
                            >
                              {togglingEducationId === edu._id ? (
                                <>
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                  <span>Updating...</span>
                                </>
                              ) : (
                                <>
                                  {edu.isVisible ? (
                                    <EyeOff className="w-3.5 h-3.5" />
                                  ) : (
                                    <Eye className="w-3.5 h-3.5" />
                                  )}
                                  <span>{edu.isVisible ? 'Hide' : 'Show'}</span>
                                </>
                              )}
                            </motion.button>
                            <motion.button
                              type="button"
                              whileHover={{ y: -1 }}
                              whileTap={{ y: 0 }}
                              onClick={() => handleEducationDeleteClick(edu)}
                              aria-label="Delete education"
                              title="Delete education"
                              className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-red-500 hover:bg-red-600 text-white border-2 border-[#151515] dark:border-[#2D2D35] shadow-[2px_2px_0px_0px_#151515] dark:shadow-[2px_2px_0px_0px_#2D2D35] transition-all duration-300 cursor-pointer"
                            >
                              <Trash2 className="w-5 h-5" />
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
      </div>
    </section>
  );
}
