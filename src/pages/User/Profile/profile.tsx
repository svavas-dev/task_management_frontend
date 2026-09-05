import React, { useState, useEffect, useRef } from "react";
import {
  GraduationCap,
  Briefcase,
  Link as LinkIcon,
  Globe,
  Linkedin,
  Github,
  Mail,
  Check,
  Upload,
  Camera,
  Trash2,
  Plus,
  ArrowRight,
  Phone,
  X,
  AlertTriangle,
  RotateCcw,
  Building,
  Building2,
  AlertCircle,
  BookOpen,
  Code2,
  Palette,
  Lightbulb,
  ShieldCheck
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast, Toaster } from "react-hot-toast";
import { getMyProfile, updateMyProfile } from "@/services/auth.service";
import { StudentProfileService } from "@/services/studentProfile.service";
import { ProfilePageSkeleton } from "@/components/skeleton";

// Common pre-suggested options
const POPULAR_SKILLS = [
  "React", "TypeScript", "Node.js", "Python", "Next.js", "Machine Learning",
  "UI/UX Design", "Docker", "TailwindCSS", "PostgreSQL", "FastAPI", "Flutter",
  "Solidity / Web3", "IoT / Hardware", "Kubernetes", "GraphQL"
];

const COMMON_DEPARTMENTS = [
  "Computer Science & Engineering",
  "Information Technology",
  "Artificial Intelligence & Data Science",
  "Electronics & Communication Engineering",
  "Electrical & Electronics Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Biotechnology & HealthTech",
  "Management / MBA",
  "Other Specialization"
];

const ACADEMIC_YEARS = [
  "1st Year (Freshman)",
  "2nd Year (Sophomore)",
  "3rd Year (Junior)",
  "4th Year (Senior)",
  "Post-Graduate / Masters",
  "PhD / Research Scholar"
];

const DOMAIN_TRACKS = [
  "Software Engineering (Full-Stack / Web)",
  "Frontend Engineering & UI Systems",
  "Backend Architecture & Distributed Systems",
  "AI / Machine Learning & Deep Learning",
  "Data Science & Big Data Analytics",
  "Mobile App Development (Flutter / React Native / iOS / Android)",
  "Cloud Computing & DevOps / SRE",
  "Cybersecurity, Network Security & Forensics",
  "Blockchain, Smart Contracts & Web3",
  "UI/UX Product Design & User Research",
  "IoT, Robotics & Embedded Systems",
  "Game Development & AR / VR / XR",
  "BioInformatics & HealthTech",
  "FinTech & Algorithmic Systems",
  "Natural Language Processing & LLMs",
  "Computer Vision & Autonomous Systems",
  "Open Source Tools & Developer Infrastructure"
];

const PROGRAMMING_LANGUAGES_LIST = [
  "TypeScript", "Python", "JavaScript", "C++", "Java", "Go", "Rust", "C#", "C", "Kotlin", "Swift", "Dart", "SQL", "Solidity"
];

const DESIGN_CAPABILITIES_LIST = [
  "UI/UX Design", "Figma", "Design Systems", "Wireframing & Flowcharts", "Rapid Prototyping", "User Research", "3D Modeling (Blender)", "Graphic Design & Branding"
];

const HARDWARE_SKILLS_LIST = [
  "IoT Sensors & Actuators", "Arduino", "ESP32 / NodeMCU", "Raspberry Pi", "Embedded C / C++", "Robotics & Mechatronics", "PCB Design (Eagle/KiCad)", "FPGA / Verilog"
];

const RESEARCH_INTERESTS_LIST = [
  "Autonomous AI Agents", "Natural Language Processing", "Computer Vision", "Edge & Distributed Computing", "Zero-Knowledge Cryptography", "Quantum Information", "Sustainable Computing"
];

const INNOVATION_INTERESTS_LIST = [
  "Generative AI & LLMs", "Sustainable CleanTech & EV", "Decentralized Finance (DeFi)", "Smart Healthcare & MedTech", "Smart Cities & Autonomous Mobility", "GovTech & Public Goods", "Cyber Defense"
];

const AVAILABILITY_OPTIONS = [
  "Actively Seeking Team",
  "Full-time Active (Hackathon Sprint)",
  "Part-time Contributor",
  "Available for Leadership & Guidance",
  "Weekends & Evenings Only",
  "10+ hrs/week Advisory",
  "Flexible Advisory Hours"
];

const COMMON_LANGUAGES = [
  "English", "Hindi", "Marathi", "Tamil", "Telugu", "Kannada", "Bengali", "Gujarati", "Malayalam", "French", "German", "Spanish", "Japanese"
];

const FACULTY_EXPERTISE_SUGGESTIONS = [
  "Distributed Systems", "Cloud Computing", "AI/ML Algorithms", "Compiler Design", "Network Security", "Data Mining", "VLSI Design", "Embedded Systems", "Computer Vision"
];

const FACULTY_MENTORSHIP_AREAS = [
  "Problem Statement Validation", "System Architecture Review", "Algorithmic Optimization", "Research Paper Guidance", "Proof-of-Concept Verification", "Academic Ethics & Rigor"
];

const INDUSTRY_EXPERTISE_SUGGESTIONS = [
  "High-Scale Distributed Systems", "Cloud Infrastructure (AWS/GCP/Azure)", "Microservices & Kubernetes", "Product Management & Strategy", "Zero-to-One Product Development", "Engineering Leadership", "FinTech & Payment Gateways", "Enterprise SaaS"
];

const INDUSTRY_MENTORSHIP_AREAS = [
  "Production Readiness & Scalability", "Pitch Deck & Business Viability", "Investor & Judging Preparation", "Architecture & Code Review", "UI/UX & Product Market Fit", "Career & Industry Transition"
];

const INDUSTRY_SECTORS = [
  "Cloud & Enterprise SaaS",
  "FinTech & Payments",
  "Artificial Intelligence & Machine Learning",
  "Cybersecurity & Zero Trust",
  "HealthTech & BioInformatics",
  "CleanTech & Renewable Energy",
  "E-Commerce & Retail Tech",
  "Logistics & Supply Chain",
  "EdTech & Learning Platforms",
  "Gaming, AR / VR & Metaverse",
  "Automotive & Autonomous Systems",
  "Telecommunications & 5G"
];

export default function ProfilePage() {
  const { user, isMentorOrAdvisor, activeView } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get("returnTo");
  const needProfile = searchParams.get("needProfile") === "true";
  const queryRole = searchParams.get("role");

  // Multi-layered mentor check to prevent any accidental participant view or hard-refresh requirement
  const storedActiveView = (() => {
    try {
      return localStorage.getItem("activeView");
    } catch (_) {
      return null;
    }
  })();

  const userRole = (user?.role || "").toLowerCase();
  const isMentorRoleMatch = Boolean(
    userRole === 'mentor' ||
    userRole === 'faculty' ||
    userRole === 'faculty_coordinator' ||
    userRole === 'industry_expert' ||
    userRole === 'event_manager' ||
    userRole === 'event_chair' ||
    userRole === 'event_convenor' ||
    userRole === 'convenor' ||
    userRole.includes('mentor') ||
    userRole.includes('advisor')
  );

  const [backendRoleIsMentor, setBackendRoleIsMentor] = useState(false);

  const isMentor = Boolean(
    isMentorRoleMatch ||
    isMentorOrAdvisor ||
    activeView === 'mentor' ||
    storedActiveView === 'mentor' ||
    backendRoleIsMentor ||
    queryRole === 'mentor' ||
    queryRole === 'faculty' ||
    (queryRole && queryRole.toLowerCase().includes('mentor'))
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Profile Type is determined strictly by the user's role (No manual student/mentor switch)
  const profileMode: 'student' | 'mentor' = isMentor ? 'mentor' : 'student';

  // Mentor Type Switch: 'faculty' vs 'industry' (For Mentors)
  const [mentorType, setMentorType] = useState<'faculty' | 'industry'>('faculty');
  const [isRoleSaved, setIsRoleSaved] = useState<boolean>(false);

  // Input states for tag chips
  const [tagInputs, setTagInputs] = useState<{
    skills: string;
    programming_languages: string;
    design_capabilities: string;
    hardware_skills: string;
    research_interests: string;
    innovation_interests: string;
    areas_of_expertise: string;
    mentorship_areas: string;
    languages: string;
  }>({
    skills: "",
    programming_languages: "",
    design_capabilities: "",
    hardware_skills: "",
    research_interests: "",
    innovation_interests: "",
    areas_of_expertise: "",
    mentorship_areas: "",
    languages: "",
  });

  // Comprehensive Profile Form State
  const [formData, setFormData] = useState({
    // Common Identity
    Firstname: "",
    lastname: "",
    display_name: "",
    email: user?.email || "",
    gender: ((user as any)?.gender as any) || "",
    contact_number: "",
    about: "",
    profilePhoto: "",
    verification_status: "VERIFIED",
    availability_status: "Full-time Active (Hackathon Sprint)",
    languages: ["English", "Hindi"] as string[],

    // Links & Socials
    links: {
      portfolio: "",
      linkedin: "",
      github: "",
      twitter: "",
      resume: "",
    },

    // Student Specific
    institute: "",
    course: "",
    academic_year: "",
    skills: [] as string[],
    technical_skills: [] as string[],
    domain_expertise: [] as string[],
    programming_languages: [] as string[],
    design_capabilities: [] as string[],
    hardware_skills: [] as string[],
    research_interests: [] as string[],
    innovation_interests: [] as string[],

    // Mentor Common
    designation: "",
    highest_qualification: "",
    years_of_experience: "",
    areas_of_expertise: [] as string[],
    mentorship_areas: [] as string[],

    // Faculty Mentor Specific
    department: "",
    institution: "",
    institution_location: "",
    publications: "",

    // Industry Mentor Specific
    company_name: "",
    industry_sector: "",
    company_location: "",
    professional_background: "",
    projects_worked_on: "",
    key_achievements: "",
  });

  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeName, setResumeName] = useState<string>("");

  // Validation state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);
  const resumeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const [authProf, studentProf] = await Promise.all([
        getMyProfile().catch(() => null),
        StudentProfileService.getProfile().catch(() => null),
      ]);

      const merged = { ...(authProf || {}), ...(studentProf || {}) };

      const extractArray = (field: any): string[] => {
        if (Array.isArray(field)) return field;
        if (typeof field === "string" && field.trim()) {
          return field.split(",").map((s: string) => s.trim()).filter(Boolean);
        }
        return [];
      };

      const existingSkills = extractArray(merged.skills || merged.technical_skills);
      const progLanguages = extractArray(merged.programming_languages);
      const designCaps = extractArray(merged.design_capabilities);
      const hwSkills = extractArray(merged.hardware_skills);
      const resInterests = extractArray(merged.research_interests);
      const innovInterests = extractArray(merged.innovation_interests);
      const areasExpertise = extractArray(merged.areas_of_expertise);
      const mentorAreas = extractArray(merged.mentorship_areas);
      const userLangs = extractArray(merged.languages);
      const domainExp = extractArray(merged.domain_expertise);

      const firstName = merged.Firstname || (merged.display_name ? merged.display_name.split(" ")[0] : "") || user?.name || "";
      const lastName = merged.lastname || (merged.display_name ? merged.display_name.split(" ").slice(1).join(" ") : "") || "";

      // Determine mentor type & lock status from saved database profile
      if (merged.mentor_type) {
        setMentorType(merged.mentor_type === 'industry' ? 'industry' : 'faculty');
        setIsRoleSaved(true);
        setBackendRoleIsMentor(true);
      } else if (merged.company_name || merged.industry_sector) {
        setMentorType('industry');
        setIsRoleSaved(true);
        setBackendRoleIsMentor(true);
      } else if (merged.highest_qualification) {
        setMentorType('faculty');
        setIsRoleSaved(true);
        setBackendRoleIsMentor(true);
      }

      setFormData({
        Firstname: firstName,
        lastname: lastName,
        display_name: merged.display_name || `${firstName} ${lastName}`.trim() || user?.name || "",
        email: merged.email || user?.email || "",
        gender: (merged.gender as any) || "",
        contact_number: merged.contact_number || "",
        about: merged.about || merged.bio || "",
        profilePhoto: merged.profilePhoto || "",
        verification_status: merged.verification_status || "VERIFIED",
        availability_status: merged.availability_status || "Full-time Active (Hackathon Sprint)",
        languages: userLangs.length > 0 ? userLangs : ["English", "Hindi"],

        links: {
          portfolio: merged.links?.portfolio || "",
          linkedin: merged.links?.linkedin || merged.linkedin_url || merged.linkedin_github_url || "",
          github: merged.links?.github || "",
          twitter: merged.links?.twitter || "",
          resume: merged.links?.resume || "",
        },

        institute: merged.institute || merged.college_institution || "",
        course: merged.course || merged.department || "",
        academic_year: merged.academic_year || "",
        skills: existingSkills.length > 0 ? existingSkills : ["React", "TypeScript"],
        technical_skills: existingSkills.length > 0 ? existingSkills : ["React", "TypeScript"],
        domain_expertise: domainExp.length > 0 ? domainExp : ["Software Engineering (Full-Stack / Web)"],
        programming_languages: progLanguages.length > 0 ? progLanguages : ["TypeScript", "Python"],
        design_capabilities: designCaps.length > 0 ? designCaps : ["UI/UX Design", "Figma"],
        hardware_skills: hwSkills,
        research_interests: resInterests,
        innovation_interests: innovInterests,

        designation: merged.designation || (isMentor ? "Senior Faculty Advisor" : ""),
        highest_qualification: merged.highest_qualification || "",
        years_of_experience: merged.years_of_experience || "",
        areas_of_expertise: areasExpertise.length > 0 ? areasExpertise : ["Distributed Systems", "Cloud Computing", "AI/ML"],
        mentorship_areas: mentorAreas.length > 0 ? mentorAreas : ["System Architecture Review", "Problem Statement Validation"],

        department: merged.department || merged.course || "Computer Science & Engineering",
        institution: merged.institution || merged.college_institution || merged.institute || "",
        institution_location: merged.institution_location || "",
        publications: typeof merged.publications === 'string' ? merged.publications : Array.isArray(merged.publications) ? merged.publications.join('\n') : "",

        company_name: merged.company_name || "",
        industry_sector: merged.industry_sector || "Cloud & Enterprise SaaS",
        company_location: merged.company_location || "",
        professional_background: merged.professional_background || "",
        projects_worked_on: typeof merged.projects_worked_on === 'string' ? merged.projects_worked_on : Array.isArray(merged.projects_worked_on) ? merged.projects_worked_on.join('\n') : "",
        key_achievements: typeof merged.key_achievements === 'string' ? merged.key_achievements : Array.isArray(merged.key_achievements) ? merged.key_achievements.join('\n') : "",
      });

      if (merged.profilePhoto) {
        setImagePreview(merged.profilePhoto);
      }
      if (merged.links?.resume) {
        setResumeName(merged.links.resume.split("/").pop() || "Resume.pdf");
      }
    } catch (err) {
      console.error("Failed to load profile details:", err);
      toast.error("Failed to load existing profile");
    } finally {
      setLoading(false);
    }
  };

  const validateFields = () => {
    const errors: Record<string, string> = {};

    if (!formData.display_name.trim()) {
      errors.name = "Full display name is required.";
    }

    if (profileMode === 'student') {
      if (!formData.institute.trim()) {
        errors.institute = "College / Institution name is required.";
      }
      if (!formData.course.trim()) {
        errors.course = "Department / Academic branch is required.";
      }
      if (!formData.academic_year.trim()) {
        errors.academic_year = "Academic year is required.";
      }
      if (!formData.gender) {
        errors.gender = "Gender selection is required.";
      }
      if (!formData.skills || formData.skills.length === 0) {
        errors.skills = "At least one technical skill is required.";
      }
    } else if (profileMode === 'mentor') {
      if (!formData.designation.trim()) {
        errors.designation = "Professional designation is required.";
      }

      if (mentorType === 'faculty') {
        if (!formData.institution.trim()) {
          errors.institution = "Academic Institution name is required.";
        }
        if (!formData.department.trim()) {
          errors.department = "Department is required.";
        }
        if (!formData.highest_qualification.trim()) {
          errors.highest_qualification = "Highest Qualification is required.";
        }
      } else {
        // Industry Mentor
        if (!formData.company_name.trim()) {
          errors.company_name = "Company name is required.";
        }
        if (!formData.industry_sector.trim()) {
          errors.industry_sector = "Industry / Sector is required.";
        }
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image file (PNG, JPG, WebP)");
      return;
    }

    setProfileImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Resume file size must be less than 10MB");
      return;
    }
    if (file.type !== "application/pdf") {
      toast.error("Please upload a valid PDF document");
      return;
    }

    setResumeFile(file);
    setResumeName(file.name);
    toast.success(`Attached ${file.name}`);
  };

  // Helper to add/remove tags
  const handleAddTag = (field: keyof typeof tagInputs, listKey: keyof typeof formData, valueToAdd?: string) => {
    const val = (valueToAdd || tagInputs[field]).trim();
    if (!val) return;
    const currentList = (formData[listKey] as string[]) || [];
    if (currentList.includes(val)) {
      setTagInputs((prev) => ({ ...prev, [field]: "" }));
      return;
    }
    setFormData((prev) => ({
      ...prev,
      [listKey]: [...currentList, val],
    }));
    setTagInputs((prev) => ({ ...prev, [field]: "" }));
  };

  const handleRemoveTag = (listKey: keyof typeof formData, itemToRemove: string) => {
    const currentList = (formData[listKey] as string[]) || [];
    setFormData((prev) => ({
      ...prev,
      [listKey]: currentList.filter((item) => item !== itemToRemove),
    }));
  };

  const handleFormSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const isValid = validateFields();
    if (!isValid) {
      toast.error("Please complete all mandatory fields marked with * before proceeding.");
      return;
    }

    try {
      setSaving(true);

      let photoBase64 = formData.profilePhoto;
      if (profileImage) {
        photoBase64 = await convertToBase64(profileImage);
      }

      let resumeBase64 = formData.links.resume;
      if (resumeFile) {
        resumeBase64 = await convertToBase64(resumeFile);
      }

      const fullName = formData.display_name.trim() || `${formData.Firstname} ${formData.lastname}`.trim();

      // Comprehensive Event Management / Participant / Mentor Profile Payload
      const profilePayload = {
        display_name: fullName,
        name: fullName,
        email: formData.email,
        gender: formData.gender,
        contact_number: formData.contact_number,
        about: formData.about,
        bio: formData.about,
        profilePhoto: photoBase64,
        verification_status: formData.verification_status,
        availability_status: formData.availability_status,
        languages: formData.languages,
        linkedin_url: formData.links.linkedin,
        linkedin_github_url: formData.links.linkedin || formData.links.github,
        resume_url: resumeBase64,
        links: {
          ...formData.links,
          resume: resumeBase64,
        },
        is_profile_complete: true,

        // Student Profile Fields
        college_institution: formData.institute || formData.institution,
        department: profileMode === 'mentor' && mentorType === 'faculty' ? formData.department : formData.course,
        academic_year: formData.academic_year,
        skills: formData.skills,
        technical_skills: formData.skills,
        domain_expertise: formData.domain_expertise,
        programming_languages: formData.programming_languages,
        design_capabilities: formData.design_capabilities,
        hardware_skills: formData.hardware_skills,
        research_interests: profileMode === 'mentor' ? formData.research_interests : formData.research_interests,
        innovation_interests: formData.innovation_interests,

        // Mentor Profile Fields
        mentor_type: profileMode === 'mentor' ? mentorType : null,
        designation: formData.designation,
        institution_location: formData.institution_location,
        company_name: formData.company_name,
        company_location: formData.company_location,
        industry_sector: formData.industry_sector,
        highest_qualification: formData.highest_qualification,
        years_of_experience: formData.years_of_experience,
        areas_of_expertise: formData.areas_of_expertise,
        publications: formData.publications,
        mentorship_areas: formData.mentorship_areas,
        professional_background: formData.professional_background,
        projects_worked_on: formData.projects_worked_on,
        key_achievements: formData.key_achievements,
      };

      // 1. Save profile in Event Management backend
      await StudentProfileService.updateProfile(profilePayload);
      // 2. Also sync to IAM Auth backend
      await updateMyProfile(profilePayload).catch(() => null);

      setIsRoleSaved(true);

      toast.success(
        profileMode === 'mentor'
          ? `${mentorType === 'faculty' ? 'Faculty Mentor' : 'Industry Mentor'} Profile saved successfully!`
          : "Student Participant Profile saved successfully!"
      );

      setTimeout(() => {
        if (returnTo) {
          const destination = decodeURIComponent(returnTo);
          navigate(destination, { replace: true });
        } else if (profileMode === 'mentor') {
          navigate('/mentor-dashboard', { replace: true });
        } else {
          navigate('/user-dashboard', { replace: true });
        }
      }, 500);
    } catch (err: any) {
      console.error("Error saving profile:", err);
      toast.error(err?.message || "Failed to save profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <ProfilePageSkeleton />;
  }

  return (
    <div className="w-full min-h-screen bg-[#FAF7F2] text-[#1A1D1B] pb-16 font-sans">
      <Toaster position="top-right" />

      {/* FULL-WIDTH CONTAINER FILLING ENTIRE PAGE REAL ESTATE */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-5 space-y-5">
        
        {/* ACTION REQUIRED NOTICE BAR */}
        {needProfile && (
          <div className="w-full bg-amber-50 border border-amber-300/80 rounded-2xl p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-amber-950 shadow-2xs">
            <div className="flex items-center gap-2.5 text-xs font-bold">
              <span className="p-1 rounded-lg bg-amber-200 text-amber-900 shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </span>
              <span>
                Action Required: Please complete your mandatory profile credentials (
                <span className="text-amber-700 font-extrabold">*</span>) to access the Event Governance Dashboard.
              </span>
            </div>
            {returnTo && (
              <span className="px-3 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-xl text-[10px] font-black uppercase tracking-wider shrink-0">
                Auto-Returns on Save
              </span>
            )}
          </div>
        )}

        {/* TOP BAR / PAGE HEADER WITH OBSERVABLE PROFILE & MENTOR SWITCH */}
        <div className="w-full bg-white rounded-3xl p-5 sm:p-6 border border-[#E4D8C8] shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-black text-[#1B4332] tracking-tight">
                {profileMode === 'mentor'
                  ? mentorType === 'faculty'
                    ? "Faculty Mentor Profile"
                    : "Industry Mentor Profile"
                  : "Student Participant Profile"}
              </h1>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                profileMode === 'mentor'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}>
                {profileMode === 'mentor' ? 'Verified Mentor' : 'Event Participant'}
              </span>
            </div>
            <p className="text-xs text-[#5C615E] font-medium">
              {profileMode === 'mentor'
                ? "Configure your mentorship domains, academic credentials, industry track record, and advisory availability."
                : "Manage your institutional affiliation, technical skill stack, design/hardware capabilities, and team availability."}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start lg:self-center">
            {/* Quick Submit Button */}
            <button
              type="button"
              onClick={handleFormSubmit}
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-xs hover:shadow-sm cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : returnTo ? (
                <>
                  <span>Save & Return to Event</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Profile</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* ═════════ OBSERVABLE MENTOR TYPE SWITCH (STRICT SINGLE-ROLE ENFORCEMENT) ═════════ */}
        {profileMode === 'mentor' && (
          <div className="w-full bg-white rounded-3xl p-5 sm:p-6 border-2 border-[#1B4332]/20 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E4D8C8] pb-3">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-[#C66B3D] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Mentor Classification — Strict Single Role
                </span>
                <h3 className="text-base font-black text-[#1B4332] mt-0.5">
                  {isRoleSaved
                    ? `Active Role: ${mentorType === 'faculty' ? 'Faculty Mentor' : 'Industry Mentor'} (Locked)`
                    : 'Choose Your Mentorship Type'}
                </h3>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-500 font-medium hidden sm:inline">
                  {isRoleSaved
                    ? "Only one mentor classification is active per account."
                    : "Selecting one will disable the other upon saving."}
                </span>
                {isRoleSaved && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Switching your role from ${mentorType === 'faculty' ? 'Faculty Mentor' : 'Industry Mentor'} to ${mentorType === 'faculty' ? 'Industry Mentor' : 'Faculty Mentor'} will change your active profile fields. Proceed?`)) {
                        setMentorType(mentorType === 'faculty' ? 'industry' : 'faculty');
                      }
                    }}
                    className="text-xs text-[#C66B3D] hover:text-[#A8582E] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer underline transition-all"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Switch Role</span>
                  </button>
                )}
              </div>
            </div>

            {/* Observable Switch Buttons with Mutually Exclusive Disabling */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Option 1: Faculty Mentor */}
              <button
                type="button"
                disabled={isRoleSaved && mentorType === 'industry'}
                onClick={() => setMentorType('faculty')}
                className={`p-4 rounded-2xl border-2 text-left transition-all flex items-start gap-4 ${
                  mentorType === 'faculty'
                    ? 'border-[#1B4332] bg-[#FAF8F5] shadow-xs ring-2 ring-[#1B4332]/10 cursor-default'
                    : isRoleSaved && mentorType === 'industry'
                    ? 'border-stone-200 bg-stone-100/60 opacity-40 cursor-not-allowed'
                    : 'border-[#E4D8C8] bg-white hover:border-[#D8CFBC] hover:bg-[#FAF7F2] cursor-pointer'
                }`}
              >
                <div className={`p-3 rounded-xl shrink-0 ${
                  mentorType === 'faculty' ? 'bg-[#1B4332] text-white' : 'bg-stone-100 text-stone-600'
                }`}>
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className={`text-sm font-black ${mentorType === 'faculty' ? 'text-[#1B4332]' : 'text-stone-700'}`}>
                      Faculty Mentor
                    </h4>
                    {mentorType === 'faculty' ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        {isRoleSaved ? 'Active (Saved Role)' : 'Active Selection'}
                      </span>
                    ) : isRoleSaved && (
                      <span className="px-2 py-0.5 rounded-full bg-stone-200 text-stone-600 text-[10px] font-bold">
                        Disabled
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#5C615E] leading-relaxed">
                    For University Professors, Assistant Professors, Deans, HODs, and Academic Research Heads providing academic & technical validation.
                  </p>
                </div>
              </button>

              {/* Option 2: Industry Mentor */}
              <button
                type="button"
                disabled={isRoleSaved && mentorType === 'faculty'}
                onClick={() => setMentorType('industry')}
                className={`p-4 rounded-2xl border-2 text-left transition-all flex items-start gap-4 ${
                  mentorType === 'industry'
                    ? 'border-[#1B4332] bg-[#FAF8F5] shadow-xs ring-2 ring-[#1B4332]/10 cursor-default'
                    : isRoleSaved && mentorType === 'faculty'
                    ? 'border-stone-200 bg-stone-100/60 opacity-40 cursor-not-allowed'
                    : 'border-[#E4D8C8] bg-white hover:border-[#D8CFBC] hover:bg-[#FAF7F2] cursor-pointer'
                }`}
              >
                <div className={`p-3 rounded-xl shrink-0 ${
                  mentorType === 'industry' ? 'bg-[#1B4332] text-white' : 'bg-stone-100 text-stone-600'
                }`}>
                  <Briefcase className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className={`text-sm font-black ${mentorType === 'industry' ? 'text-[#1B4332]' : 'text-stone-700'}`}>
                      Industry Mentor
                    </h4>
                    {mentorType === 'industry' ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        {isRoleSaved ? 'Active (Saved Role)' : 'Active Selection'}
                      </span>
                    ) : isRoleSaved && (
                      <span className="px-2 py-0.5 rounded-full bg-stone-200 text-stone-600 text-[10px] font-bold">
                        Disabled
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#5C615E] leading-relaxed">
                    For Staff Engineers, Product Directors, VPs of Eng, CTOs, Founders, and Corporate Tech Leaders providing product & architecture review.
                  </p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* ═════════ FORM CONTAINER (2-COLUMN GRID) ═════════ */}
        <form onSubmit={handleFormSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          
          {/* ═════════ LEFT COLUMN: IDENTITY, CONTACT & CREDENTIALS (col-span-4) ═════════ */}
          <div className="lg:col-span-4 space-y-5">
            
            {/* Profile Photo & Primary Identity Card */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E4D8C8] shadow-2xs space-y-5">
              <div className="flex items-center gap-4 border-b border-[#E4D8C8] pb-4">
                {/* Avatar with upload trigger */}
                <div className="relative group shrink-0">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-[#D8CFBC] bg-[#FAF7F2] flex items-center justify-center relative shadow-inner">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#1B4332] text-white font-black text-2xl uppercase tracking-wider">
                        {formData.display_name ? formData.display_name.slice(0, 2) : "ST"}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 bg-black/50 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-[10px] font-bold"
                    >
                      <Camera className="w-5 h-5 mb-0.5" />
                      <span>Change</span>
                    </button>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />

                  {imagePreview && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileImage(null);
                        setImagePreview("");
                        setFormData((prev) => ({ ...prev, profilePhoto: "" }));
                      }}
                      className="absolute -bottom-1 -right-1 p-1 bg-rose-50 border border-rose-200 text-rose-600 rounded-lg hover:bg-rose-100 transition-all cursor-pointer shadow-xs"
                      title="Remove photo"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="text-base font-black text-[#1B4332] truncate">
                    {formData.display_name || "New Profile"}
                  </h3>
                  <p className="text-xs text-[#5C615E] truncate flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#C66B3D] shrink-0" />
                    <span className="truncate">{formData.email}</span>
                  </p>
                  
                  {/* Verification Status Badge */}
                  <div className="pt-1">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[10px] font-extrabold text-emerald-800 uppercase tracking-wider">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>
                        {profileMode === 'mentor'
                          ? mentorType === 'faculty'
                            ? "Verified Faculty"
                            : "Verified Industry"
                          : "Verified Candidate"}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Personal & Contact Details */}
              <div className="space-y-4">
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.display_name}
                    onChange={(e) => {
                      const val = e.target.value;
                      const parts = val.split(" ");
                      setFormData((prev) => ({
                        ...prev,
                        display_name: val,
                        Firstname: parts[0] || "",
                        lastname: parts.slice(1).join(" ") || "",
                      }));
                      if (validationErrors.name) {
                        setValidationErrors((prev) => {
                          const next = { ...prev };
                          delete next.name;
                          return next;
                        });
                      }
                    }}
                    placeholder="e.g. Dr. Hitansh Oswal"
                    className={`w-full p-2.5 rounded-xl border ${
                      validationErrors.name ? "border-rose-400 ring-2 ring-rose-200" : "border-[#D8CFBC]"
                    } bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all`}
                  />
                  {validationErrors.name && (
                    <p className="text-[10px] text-rose-600 font-bold flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {validationErrors.name}
                    </p>
                  )}
                </div>

                {/* Email Address (Read-only verified) */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    disabled
                    value={formData.email}
                    className="w-full p-2.5 rounded-xl border border-[#D8CFBC] bg-[#F5EFE6] text-xs font-semibold text-gray-600 cursor-not-allowed"
                  />
                </div>

                {/* Contact / WhatsApp Number */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                    Contact Number
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      value={formData.contact_number}
                      onChange={(e) => setFormData({ ...formData, contact_number: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all"
                    />
                  </div>
                </div>

                {/* LinkedIn Profile */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                    LinkedIn Profile
                  </label>
                  <div className="relative">
                    <Linkedin className="w-3.5 h-3.5 text-[#0A66C2] absolute left-3 top-3" />
                    <input
                      type="url"
                      value={formData.links.linkedin}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          links: { ...formData.links, linkedin: e.target.value },
                        })
                      }
                      placeholder="https://linkedin.com/in/username"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Availability Selector */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                    Availability & Advisory Bandwidth
                  </label>
                  <select
                    value={formData.availability_status}
                    onChange={(e) => setFormData({ ...formData, availability_status: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all"
                  >
                    {AVAILABILITY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Languages Spoken (Tag Selector) */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                    Languages Spoken
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {formData.languages.map((lang) => (
                      <span
                        key={lang}
                        className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#D8CFBC] text-xs font-bold text-[#1B4332] flex items-center gap-1.5"
                      >
                        <span>{lang}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTag('languages', lang)}
                          className="text-stone-400 hover:text-rose-600 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={tagInputs.languages}
                      onChange={(e) => setTagInputs({ ...tagInputs, languages: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === ",") {
                          e.preventDefault();
                          handleAddTag('languages', 'languages');
                        }
                      }}
                      placeholder="Add language (e.g. English, Hindi)"
                      className="flex-1 p-2 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-semibold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddTag('languages', 'languages')}
                      className="px-3 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-black"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Common Language Suggestions */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {COMMON_LANGUAGES.filter(l => !formData.languages.includes(l)).slice(0, 5).map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => handleAddTag('languages', 'languages', l)}
                        className="px-2 py-0.5 rounded-md bg-stone-100 hover:bg-stone-200 text-[10px] font-bold text-stone-700 transition-colors"
                      >
                        + {l}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Gender (Student only) */}
                {profileMode === 'student' && (
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                      Gender <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formData.gender}
                      onChange={(e) => {
                        setFormData({ ...formData, gender: e.target.value as any });
                        if (validationErrors.gender) {
                          setValidationErrors((prev) => {
                            const next = { ...prev };
                            delete next.gender;
                            return next;
                          });
                        }
                      }}
                      className={`w-full p-2.5 rounded-xl border ${
                        validationErrors.gender ? "border-rose-400 ring-2 ring-rose-200" : "border-[#D8CFBC]"
                      } bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all`}
                    >
                      <option value="">-- Select Gender --</option>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other / Prefer not to say</option>
                    </select>
                    {validationErrors.gender && (
                      <p className="text-[10px] text-rose-600 font-bold flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {validationErrors.gender}
                      </p>
                    )}
                  </div>
                )}

                {/* Short Bio / Overview */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                    {profileMode === 'mentor' ? "Advisory Bio / Executive Summary" : "Short Bio"}
                  </label>
                  <textarea
                    rows={3}
                    value={formData.about}
                    onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                    placeholder={
                      profileMode === 'mentor'
                        ? "Brief summary of your academic background or engineering expertise..."
                        : "Brief intro, technical passions, or hackathon aspirations..."
                    }
                    className="w-full p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-medium text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Social & Portfolio Links (GitHub, Portfolio, Resume) */}
            {profileMode === 'student' && (
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E4D8C8] shadow-2xs space-y-4">
                <div className="border-b border-[#E4D8C8] pb-2.5">
                  <h4 className="text-xs font-black text-[#1B4332] uppercase tracking-wider flex items-center gap-1.5">
                    <LinkIcon className="w-3.5 h-3.5 text-[#1B4332]" />
                    Portfolio & Profiles
                  </h4>
                </div>

                <div className="space-y-3">
                  {/* GitHub */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase tracking-wider text-gray-600">
                      GitHub URL
                    </label>
                    <div className="relative">
                      <Github className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
                      <input
                        type="url"
                        value={formData.links.github}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            links: { ...formData.links, github: e.target.value },
                          })
                        }
                        placeholder="https://github.com/username"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Portfolio */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black uppercase tracking-wider text-gray-600">
                      Personal Website / Demo
                    </label>
                    <div className="relative">
                      <Globe className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
                      <input
                        type="url"
                        value={formData.links.portfolio}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            links: { ...formData.links, portfolio: e.target.value },
                          })
                        }
                        placeholder="https://portfolio.dev"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Resume Upload */}
                  <div className="space-y-1 pt-1">
                    <label className="block text-[10px] font-black uppercase tracking-wider text-gray-600">
                      Resume / CV (PDF)
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => resumeInputRef.current?.click()}
                        className="flex-1 py-2 px-3 bg-[#FAF7F2] border border-[#D8CFBC] hover:bg-[#FAF5EE] rounded-xl text-xs font-bold text-[#1B4332] flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#C66B3D]" />
                        <span>{resumeName ? "Replace PDF" : "Upload PDF"}</span>
                      </button>
                      {resumeName && (
                        <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-2 py-1.5 rounded-lg border border-emerald-200 truncate max-w-[120px]">
                          {resumeName}
                        </span>
                      )}
                      <input
                        ref={resumeInputRef}
                        type="file"
                        accept="application/pdf"
                        onChange={handleResumeUpload}
                        className="hidden"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ═════════ RIGHT COLUMN: MAIN FORM SECTIONS (col-span-8) ═════════ */}
          <div className="lg:col-span-8 space-y-5">
            
            {/* ═══════════════════════════════════════════════════════════════════ */}
            {/* MODE 1: FACULTY MENTOR PROFILE                                     */}
            {/* ═══════════════════════════════════════════════════════════════════ */}
            {profileMode === 'mentor' && mentorType === 'faculty' && (
              <div className="space-y-5">
                
                {/* 1. Academic & Institutional Affiliation */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E4D8C8] shadow-2xs space-y-4">
                  <div className="border-b border-[#E4D8C8] pb-3">
                    <h3 className="text-sm font-black text-[#1B4332] uppercase tracking-wide flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-[#1B4332]" />
                      Academic & Institutional Affiliation
                    </h3>
                    <p className="text-[11px] text-[#5C615E] font-medium mt-0.5">
                      Academic department, university leadership credentials, and institutional standing.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Designation */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                        Designation <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.designation}
                        onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                        placeholder="e.g. Professor & Research Head"
                        className={`w-full p-2.5 rounded-xl border ${
                          validationErrors.designation ? "border-rose-400 ring-2 ring-rose-200" : "border-[#D8CFBC]"
                        } bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all`}
                      />
                    </div>

                    {/* Department */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                        Department <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                        placeholder="e.g. Computer Science & Engineering"
                        className={`w-full p-2.5 rounded-xl border ${
                          validationErrors.department ? "border-rose-400 ring-2 ring-rose-200" : "border-[#D8CFBC]"
                        } bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all`}
                      />
                    </div>

                    {/* Institution Name */}
                    <div className="space-y-1 sm:col-span-2">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                        Institution <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Building className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
                        <input
                          type="text"
                          required
                          value={formData.institution}
                          onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                          placeholder="e.g. National Institute of Technology & Engineering"
                          className={`w-full pl-9 pr-3 py-2.5 rounded-xl border ${
                            validationErrors.institution ? "border-rose-400 ring-2 ring-rose-200" : "border-[#D8CFBC]"
                          } bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all`}
                        />
                      </div>
                    </div>

                    {/* Institution Location */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                        Institution Location
                      </label>
                      <input
                        type="text"
                        value={formData.institution_location}
                        onChange={(e) => setFormData({ ...formData, institution_location: e.target.value })}
                        placeholder="e.g. Pune, Maharashtra, India"
                        className="w-full p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all"
                      />
                    </div>

                    {/* Highest Qualification */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                        Highest Qualification <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.highest_qualification}
                        onChange={(e) => setFormData({ ...formData, highest_qualification: e.target.value })}
                        placeholder="e.g. Ph.D. in Computer Science"
                        className={`w-full p-2.5 rounded-xl border ${
                          validationErrors.highest_qualification ? "border-rose-400 ring-2 ring-rose-200" : "border-[#D8CFBC]"
                        } bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all`}
                      />
                    </div>

                    {/* Years of Experience */}
                    <div className="space-y-1 sm:col-span-2">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                        Years of Experience
                      </label>
                      <input
                        type="text"
                        value={formData.years_of_experience}
                        onChange={(e) => setFormData({ ...formData, years_of_experience: e.target.value })}
                        placeholder="e.g. 14+ Years"
                        className="w-full p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Faculty Expertise & Research Interests */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E4D8C8] shadow-2xs space-y-5">
                  <div className="border-b border-[#E4D8C8] pb-3">
                    <h3 className="text-sm font-black text-[#1B4332] uppercase tracking-wide flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#1B4332]" />
                      Areas of Expertise & Research Interests
                    </h3>
                    <p className="text-[11px] text-[#5C615E] font-medium mt-0.5">
                      Highlight your technical specializations, research focus areas, and publications.
                    </p>
                  </div>

                  {/* Areas of Expertise (Chips) */}
                  <div className="space-y-2">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                      Areas of Expertise <span className="text-rose-500">*</span>
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {formData.areas_of_expertise.map((exp) => (
                        <span
                          key={exp}
                          className="px-3 py-1 rounded-xl bg-[#FAF7F2] border border-[#D8CFBC] text-xs font-bold text-[#1B4332] flex items-center gap-1.5"
                        >
                          <span>{exp}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag('areas_of_expertise', exp)}
                            className="text-stone-400 hover:text-rose-600 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={tagInputs.areas_of_expertise}
                        onChange={(e) => setTagInputs({ ...tagInputs, areas_of_expertise: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            handleAddTag('areas_of_expertise', 'areas_of_expertise');
                          }
                        }}
                        placeholder="Add expertise area (e.g. Distributed Cloud, ML Systems)..."
                        className="flex-1 p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-semibold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddTag('areas_of_expertise', 'areas_of_expertise')}
                        className="px-4 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-black"
                      >
                        Add
                      </button>
                    </div>

                    {/* Suggestions */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {FACULTY_EXPERTISE_SUGGESTIONS.filter(s => !formData.areas_of_expertise.includes(s)).slice(0, 6).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => handleAddTag('areas_of_expertise', 'areas_of_expertise', s)}
                          className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[11px] font-bold text-stone-700 transition-colors"
                        >
                          + {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Research Interests (Chips) */}
                  <div className="space-y-2 pt-2 border-t border-stone-100">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                      Research Interests
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {formData.research_interests.map((res) => (
                        <span
                          key={res}
                          className="px-3 py-1 rounded-xl bg-[#FAF7F2] border border-[#D8CFBC] text-xs font-bold text-[#1B4332] flex items-center gap-1.5"
                        >
                          <span>{res}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag('research_interests', res)}
                            className="text-stone-400 hover:text-rose-600 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={tagInputs.research_interests}
                        onChange={(e) => setTagInputs({ ...tagInputs, research_interests: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            handleAddTag('research_interests', 'research_interests');
                          }
                        }}
                        placeholder="Add research topic (e.g. Edge AI, LLM Fine-Tuning)..."
                        className="flex-1 p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-semibold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddTag('research_interests', 'research_interests')}
                        className="px-4 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-black"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {/* Publications / Research Work */}
                  <div className="space-y-1.5 pt-2 border-t border-stone-100">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                      Publications / Research Work
                    </label>
                    <textarea
                      rows={3}
                      value={formData.publications}
                      onChange={(e) => setFormData({ ...formData, publications: e.target.value })}
                      placeholder="List your key publications, conference papers (IEEE/ACM), DOI links, or patents..."
                      className="w-full p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-medium text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none"
                    />
                  </div>

                  {/* Mentorship Areas */}
                  <div className="space-y-2 pt-2 border-t border-stone-100">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                      Mentorship Areas
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {formData.mentorship_areas.map((m) => (
                        <span
                          key={m}
                          className="px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900 flex items-center gap-1.5"
                        >
                          <span>{m}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag('mentorship_areas', m)}
                            className="text-stone-400 hover:text-rose-600 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {FACULTY_MENTORSHIP_AREAS.filter(m => !formData.mentorship_areas.includes(m)).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => handleAddTag('mentorship_areas', 'mentorship_areas', m)}
                          className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[11px] font-bold text-stone-700 transition-colors"
                        >
                          + {m}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ═══════════════════════════════════════════════════════════════════ */}
            {/* MODE 2: INDUSTRY MENTOR PROFILE                                     */}
            {/* ═══════════════════════════════════════════════════════════════════ */}
            {profileMode === 'mentor' && mentorType === 'industry' && (
              <div className="space-y-5">
                
                {/* 1. Corporate Affiliation & Industry Track Record */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E4D8C8] shadow-2xs space-y-4">
                  <div className="border-b border-[#E4D8C8] pb-3">
                    <h3 className="text-sm font-black text-[#1B4332] uppercase tracking-wide flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#1B4332]" />
                      Corporate Affiliation & Industry Track Record
                    </h3>
                    <p className="text-[11px] text-[#5C615E] font-medium mt-0.5">
                      Company background, leadership title, sector focus, and corporate standing.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Designation */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                        Designation <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.designation}
                        onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                        placeholder="e.g. Principal Architect / VP of Engineering"
                        className={`w-full p-2.5 rounded-xl border ${
                          validationErrors.designation ? "border-rose-400 ring-2 ring-rose-200" : "border-[#D8CFBC]"
                        } bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all`}
                      />
                    </div>

                    {/* Company */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                        Company <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.company_name}
                        onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                        placeholder="e.g. Google / Microsoft / Tech Startup"
                        className={`w-full p-2.5 rounded-xl border ${
                          validationErrors.company_name ? "border-rose-400 ring-2 ring-rose-200" : "border-[#D8CFBC]"
                        } bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all`}
                      />
                    </div>

                    {/* Industry / Sector */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                        Industry / Sector <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={formData.industry_sector}
                        onChange={(e) => setFormData({ ...formData, industry_sector: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all"
                      >
                        {INDUSTRY_SECTORS.map((sec) => (
                          <option key={sec} value={sec}>
                            {sec}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Company Location */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                        Company Location
                      </label>
                      <input
                        type="text"
                        value={formData.company_location}
                        onChange={(e) => setFormData({ ...formData, company_location: e.target.value })}
                        placeholder="e.g. Bengaluru, India / San Francisco, CA"
                        className="w-full p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all"
                      />
                    </div>

                    {/* Years of Experience */}
                    <div className="space-y-1 sm:col-span-2">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                        Years of Experience
                      </label>
                      <input
                        type="text"
                        value={formData.years_of_experience}
                        onChange={(e) => setFormData({ ...formData, years_of_experience: e.target.value })}
                        placeholder="e.g. 12+ Years"
                        className="w-full p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Industry Expertise & Portfolio */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E4D8C8] shadow-2xs space-y-5">
                  <div className="border-b border-[#E4D8C8] pb-3">
                    <h3 className="text-sm font-black text-[#1B4332] uppercase tracking-wide flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-[#1B4332]" />
                      Industry Expertise, Products & Achievements
                    </h3>
                    <p className="text-[11px] text-[#5C615E] font-medium mt-0.5">
                      Detailed overview of your product track record, architecture background, and achievements.
                    </p>
                  </div>

                  {/* Areas of Expertise (Chips) */}
                  <div className="space-y-2">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                      Areas of Expertise <span className="text-rose-500">*</span>
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {formData.areas_of_expertise.map((exp) => (
                        <span
                          key={exp}
                          className="px-3 py-1 rounded-xl bg-[#FAF7F2] border border-[#D8CFBC] text-xs font-bold text-[#1B4332] flex items-center gap-1.5"
                        >
                          <span>{exp}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag('areas_of_expertise', exp)}
                            className="text-stone-400 hover:text-rose-600 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={tagInputs.areas_of_expertise}
                        onChange={(e) => setTagInputs({ ...tagInputs, areas_of_expertise: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            handleAddTag('areas_of_expertise', 'areas_of_expertise');
                          }
                        }}
                        placeholder="Add industry expertise (e.g. Distributed Scaling, Microservices)..."
                        className="flex-1 p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-semibold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddTag('areas_of_expertise', 'areas_of_expertise')}
                        className="px-4 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-black"
                      >
                        Add
                      </button>
                    </div>

                    {/* Suggestions */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {INDUSTRY_EXPERTISE_SUGGESTIONS.filter(s => !formData.areas_of_expertise.includes(s)).slice(0, 6).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => handleAddTag('areas_of_expertise', 'areas_of_expertise', s)}
                          className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[11px] font-bold text-stone-700 transition-colors"
                        >
                          + {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Professional Background */}
                  <div className="space-y-1.5 pt-2 border-t border-stone-100">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                      Professional Background
                    </label>
                    <textarea
                      rows={3}
                      value={formData.professional_background}
                      onChange={(e) => setFormData({ ...formData, professional_background: e.target.value })}
                      placeholder="Brief summary of your professional journey, engineering roles, and leadership experience..."
                      className="w-full p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-medium text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none"
                    />
                  </div>

                  {/* Products / Projects Worked On */}
                  <div className="space-y-1.5 pt-2 border-t border-stone-100">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                      Products / Projects Worked On
                    </label>
                    <textarea
                      rows={3}
                      value={formData.projects_worked_on}
                      onChange={(e) => setFormData({ ...formData, projects_worked_on: e.target.value })}
                      placeholder="List major products, enterprise systems, or high-scale architectures you have built or led..."
                      className="w-full p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-medium text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none"
                    />
                  </div>

                  {/* Key Achievements */}
                  <div className="space-y-1.5 pt-2 border-t border-stone-100">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                      Key Achievements
                    </label>
                    <textarea
                      rows={3}
                      value={formData.key_achievements}
                      onChange={(e) => setFormData({ ...formData, key_achievements: e.target.value })}
                      placeholder="List notable patents, company awards, zero-to-one launches, hackathon judging experiences..."
                      className="w-full p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-medium text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none"
                    />
                  </div>

                  {/* Mentorship Areas */}
                  <div className="space-y-2 pt-2 border-t border-stone-100">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                      Mentorship Areas
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {formData.mentorship_areas.map((m) => (
                        <span
                          key={m}
                          className="px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900 flex items-center gap-1.5"
                        >
                          <span>{m}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag('mentorship_areas', m)}
                            className="text-stone-400 hover:text-rose-600 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {INDUSTRY_MENTORSHIP_AREAS.filter(m => !formData.mentorship_areas.includes(m)).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => handleAddTag('mentorship_areas', 'mentorship_areas', m)}
                          className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[11px] font-bold text-stone-700 transition-colors"
                        >
                          + {m}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ═══════════════════════════════════════════════════════════════════ */}
            {/* MODE 3: STUDENT PARTICIPANT PROFILE                                */}
            {/* ═══════════════════════════════════════════════════════════════════ */}
            {profileMode === 'student' && (
              <div className="space-y-5">
                
                {/* 1. Academic & Institutional Affiliation */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E4D8C8] shadow-2xs space-y-4">
                  <div className="border-b border-[#E4D8C8] pb-3">
                    <h3 className="text-sm font-black text-[#1B4332] uppercase tracking-wide flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-[#1B4332]" />
                      Academic & Institutional Affiliation
                    </h3>
                    <p className="text-[11px] text-[#5C615E] font-medium mt-0.5">
                      Official verification details for event participation, team allocation, and certificates.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* College / Institution */}
                    <div className="space-y-1 sm:col-span-2">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                        College / University Institution <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Building className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
                        <input
                          type="text"
                          required
                          value={formData.institute}
                          onChange={(e) => {
                            setFormData({ ...formData, institute: e.target.value });
                            if (validationErrors.institute) {
                              setValidationErrors((prev) => {
                                const next = { ...prev };
                                delete next.institute;
                                return next;
                              });
                            }
                          }}
                          placeholder="e.g. National Institute of Technology"
                          className={`w-full pl-9 pr-3 py-2.5 rounded-xl border ${
                            validationErrors.institute ? "border-rose-400 ring-2 ring-rose-200" : "border-[#D8CFBC]"
                          } bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all`}
                        />
                      </div>
                      {validationErrors.institute && (
                        <p className="text-[10px] text-rose-600 font-bold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> {validationErrors.institute}
                        </p>
                      )}
                    </div>

                    {/* Department / Branch */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                        Department / Branch <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={formData.course}
                        onChange={(e) => {
                          setFormData({ ...formData, course: e.target.value });
                          if (validationErrors.course) {
                            setValidationErrors((prev) => {
                              const next = { ...prev };
                              delete next.course;
                              return next;
                            });
                          }
                        }}
                        className={`w-full p-2.5 rounded-xl border ${
                          validationErrors.course ? "border-rose-400 ring-2 ring-rose-200" : "border-[#D8CFBC]"
                        } bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all`}
                      >
                        <option value="">-- Select Department / Branch --</option>
                        {COMMON_DEPARTMENTS.map((dept) => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        ))}
                      </select>
                      {validationErrors.course && (
                        <p className="text-[10px] text-rose-600 font-bold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> {validationErrors.course}
                        </p>
                      )}
                    </div>

                    {/* Academic Year */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                        Academic Year / Standing <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={formData.academic_year}
                        onChange={(e) => {
                          setFormData({ ...formData, academic_year: e.target.value });
                          if (validationErrors.academic_year) {
                            setValidationErrors((prev) => {
                              const next = { ...prev };
                              delete next.academic_year;
                              return next;
                            });
                          }
                        }}
                        className={`w-full p-2.5 rounded-xl border ${
                          validationErrors.academic_year ? "border-rose-400 ring-2 ring-rose-200" : "border-[#D8CFBC]"
                        } bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all`}
                      >
                        <option value="">-- Select Academic Year / Standing --</option>
                        {ACADEMIC_YEARS.map((yr) => (
                          <option key={yr} value={yr}>
                            {yr}
                          </option>
                        ))}
                      </select>
                      {validationErrors.academic_year && (
                        <p className="text-[10px] text-rose-600 font-bold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> {validationErrors.academic_year}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. Technical Skills & Domain Specialization */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E4D8C8] shadow-2xs space-y-5">
                  <div className="border-b border-[#E4D8C8] pb-3">
                    <h3 className="text-sm font-black text-[#1B4332] uppercase tracking-wide flex items-center gap-2">
                      <Code2 className="w-4 h-4 text-[#1B4332]" />
                      Technical Skills & Domain Expertise
                    </h3>
                    <p className="text-[11px] text-[#5C615E] font-medium mt-0.5">
                      Used by matchmaking algorithms to recommend complementary team members.
                    </p>
                  </div>

                  {/* Primary Domain Track */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                      Primary Domain Track
                    </label>
                    <select
                      value={formData.domain_expertise[0] || ""}
                      onChange={(e) => setFormData({ ...formData, domain_expertise: [e.target.value] })}
                      className="w-full p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-bold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none transition-all"
                    >
                      <option value="">-- Select Primary Domain --</option>
                      {DOMAIN_TRACKS.map((track) => (
                        <option key={track} value={track}>
                          {track}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Technical Skills (Chips) */}
                  <div className="space-y-2">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                      Technical Skills <span className="text-rose-500">*</span>
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {formData.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 rounded-xl bg-[#FAF7F2] border border-[#D8CFBC] text-xs font-bold text-[#1B4332] flex items-center gap-1.5"
                        >
                          <span>{skill}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag('skills', skill)}
                            className="text-stone-400 hover:text-rose-600 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={tagInputs.skills}
                        onChange={(e) => setTagInputs({ ...tagInputs, skills: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            handleAddTag('skills', 'skills');
                          }
                        }}
                        placeholder="Type skill & press Enter (e.g. React, Docker, FastAPI)..."
                        className="flex-1 p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-semibold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddTag('skills', 'skills')}
                        className="px-4 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-black"
                      >
                        Add
                      </button>
                    </div>

                    {/* Quick Add Suggestions */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {POPULAR_SKILLS.filter(s => !formData.skills.includes(s)).slice(0, 8).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => handleAddTag('skills', 'skills', s)}
                          className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[11px] font-bold text-stone-700 transition-colors"
                        >
                          + {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Programming Languages (Chips) */}
                  <div className="space-y-2 pt-2 border-t border-stone-100">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                      Programming Languages
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {formData.programming_languages.map((lang) => (
                        <span
                          key={lang}
                          className="px-3 py-1 rounded-xl bg-[#FAF7F2] border border-[#D8CFBC] text-xs font-bold text-[#1B4332] flex items-center gap-1.5"
                        >
                          <span>{lang}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag('programming_languages', lang)}
                            className="text-stone-400 hover:text-rose-600 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={tagInputs.programming_languages}
                        onChange={(e) => setTagInputs({ ...tagInputs, programming_languages: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            handleAddTag('programming_languages', 'programming_languages');
                          }
                        }}
                        placeholder="Add programming language (e.g. Python, Rust, Go)..."
                        className="flex-1 p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-semibold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddTag('programming_languages', 'programming_languages')}
                        className="px-4 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-black"
                      >
                        Add
                      </button>
                    </div>

                    {/* Programming Languages Suggestions */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {PROGRAMMING_LANGUAGES_LIST.filter(l => !formData.programming_languages.includes(l)).slice(0, 7).map((l) => (
                        <button
                          key={l}
                          type="button"
                          onClick={() => handleAddTag('programming_languages', 'programming_languages', l)}
                          className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[11px] font-bold text-stone-700 transition-colors"
                        >
                          + {l}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 3. Design Capabilities & Hardware Skills */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E4D8C8] shadow-2xs space-y-5">
                  <div className="border-b border-[#E4D8C8] pb-3">
                    <h3 className="text-sm font-black text-[#1B4332] uppercase tracking-wide flex items-center gap-2">
                      <Palette className="w-4 h-4 text-[#1B4332]" />
                      Design Capabilities & Hardware Skills
                    </h3>
                    <p className="text-[11px] text-[#5C615E] font-medium mt-0.5">
                      Specialized cross-disciplinary skills for UI/UX prototypes, IoT devices, and physical computing.
                    </p>
                  </div>

                  {/* Design Capabilities */}
                  <div className="space-y-2">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                      Design Capabilities
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {formData.design_capabilities.map((des) => (
                        <span
                          key={des}
                          className="px-3 py-1 rounded-xl bg-purple-50 border border-purple-200 text-xs font-bold text-purple-900 flex items-center gap-1.5"
                        >
                          <span>{des}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag('design_capabilities', des)}
                            className="text-stone-400 hover:text-rose-600 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={tagInputs.design_capabilities}
                        onChange={(e) => setTagInputs({ ...tagInputs, design_capabilities: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            handleAddTag('design_capabilities', 'design_capabilities');
                          }
                        }}
                        placeholder="Add design skill (e.g. Figma, 3D Blender, Wireframing)..."
                        className="flex-1 p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-semibold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddTag('design_capabilities', 'design_capabilities')}
                        className="px-4 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-black"
                      >
                        Add
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {DESIGN_CAPABILITIES_LIST.filter(d => !formData.design_capabilities.includes(d)).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => handleAddTag('design_capabilities', 'design_capabilities', d)}
                          className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[11px] font-bold text-stone-700 transition-colors"
                        >
                          + {d}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Hardware Skills */}
                  <div className="space-y-2 pt-2 border-t border-stone-100">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                      Hardware & IoT Skills
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {formData.hardware_skills.map((hw) => (
                        <span
                          key={hw}
                          className="px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900 flex items-center gap-1.5"
                        >
                          <span>{hw}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag('hardware_skills', hw)}
                            className="text-stone-400 hover:text-rose-600 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={tagInputs.hardware_skills}
                        onChange={(e) => setTagInputs({ ...tagInputs, hardware_skills: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            handleAddTag('hardware_skills', 'hardware_skills');
                          }
                        }}
                        placeholder="Add hardware skill (e.g. Raspberry Pi, Arduino, PCB Design)..."
                        className="flex-1 p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-semibold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddTag('hardware_skills', 'hardware_skills')}
                        className="px-4 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-black"
                      >
                        Add
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {HARDWARE_SKILLS_LIST.filter(h => !formData.hardware_skills.includes(h)).map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => handleAddTag('hardware_skills', 'hardware_skills', h)}
                          className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[11px] font-bold text-stone-700 transition-colors"
                        >
                          + {h}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 4. Research & Innovation Interests */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E4D8C8] shadow-2xs space-y-5">
                  <div className="border-b border-[#E4D8C8] pb-3">
                    <h3 className="text-sm font-black text-[#1B4332] uppercase tracking-wide flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-[#1B4332]" />
                      Research & Innovation Interests
                    </h3>
                    <p className="text-[11px] text-[#5C615E] font-medium mt-0.5">
                      Explore emerging tech domains and themes for problem statement matchmaking.
                    </p>
                  </div>

                  {/* Research Interests */}
                  <div className="space-y-2">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                      Research Interests
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {formData.research_interests.map((res) => (
                        <span
                          key={res}
                          className="px-3 py-1 rounded-xl bg-blue-50 border border-blue-200 text-xs font-bold text-blue-900 flex items-center gap-1.5"
                        >
                          <span>{res}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag('research_interests', res)}
                            className="text-stone-400 hover:text-rose-600 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={tagInputs.research_interests}
                        onChange={(e) => setTagInputs({ ...tagInputs, research_interests: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            handleAddTag('research_interests', 'research_interests');
                          }
                        }}
                        placeholder="Add research topic (e.g. Natural Language Processing, Zero-Knowledge)..."
                        className="flex-1 p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-semibold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddTag('research_interests', 'research_interests')}
                        className="px-4 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-black"
                      >
                        Add
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {RESEARCH_INTERESTS_LIST.filter(r => !formData.research_interests.includes(r)).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => handleAddTag('research_interests', 'research_interests', r)}
                          className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[11px] font-bold text-stone-700 transition-colors"
                        >
                          + {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Innovation Interests */}
                  <div className="space-y-2 pt-2 border-t border-stone-100">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                      Innovation Interests
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {formData.innovation_interests.map((inv) => (
                        <span
                          key={inv}
                          className="px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900 flex items-center gap-1.5"
                        >
                          <span>{inv}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag('innovation_interests', inv)}
                            className="text-stone-400 hover:text-rose-600 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={tagInputs.innovation_interests}
                        onChange={(e) => setTagInputs({ ...tagInputs, innovation_interests: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            handleAddTag('innovation_interests', 'innovation_interests');
                          }
                        }}
                        placeholder="Add innovation track (e.g. Generative AI, Sustainable Tech)..."
                        className="flex-1 p-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF7F2] text-xs font-semibold text-[#1A1D1B] focus:bg-white focus:border-[#1B4332] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddTag('innovation_interests', 'innovation_interests')}
                        className="px-4 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-black"
                      >
                        Add
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {INNOVATION_INTERESTS_LIST.filter(i => !formData.innovation_interests.includes(i)).map((i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleAddTag('innovation_interests', 'innovation_interests', i)}
                          className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[11px] font-bold text-stone-700 transition-colors"
                        >
                          + {i}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Form Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={handleFormSubmit}
                disabled={saving}
                className="w-full sm:w-auto px-8 py-3 rounded-2xl bg-[#1B4332] hover:bg-[#123124] text-white text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-xs hover:shadow-sm cursor-pointer disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <RotateCcw className="w-4 h-4 animate-spin" />
                    <span>Saving Profile...</span>
                  </>
                ) : returnTo ? (
                  <>
                    <span>Save & Return to Event Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Save Profile Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}