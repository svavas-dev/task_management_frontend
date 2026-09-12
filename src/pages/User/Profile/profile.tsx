// @/pages/User/Profile/profile.tsx
import React, { useState, useEffect, useRef } from "react";
import {
  GraduationCap,
  Globe,
  Linkedin,
  Github,
  Mail,
  Camera,
  Trash2,
  Save,
  Phone,
  Building,
  RotateCcw,
  Lock,
  MapPin,
  Calendar,
  Layers,
  Award,
  User,
  BookOpen,
  Edit3
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { getMyProfile, updateMyProfile } from "@/services/auth.service";
import { StudentProfileService } from "@/services/studentProfile.service";
import { ProfilePageSkeleton } from "@/components/skeleton";
import { SingleTagSelect } from "@/components/common/SingleTagSelect";
import { MultiTagSelect } from "@/components/common/MultiTagSelect";
import MentorAdvisorProfile from "@/components/MentorAdvisorProfile/mentorAdvisorProfile";
import { UnsavedChangesModal } from "@/components/common/UnsavedChangesModal";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import {
  PRIMARY_DISCIPLINES,
  DEGREES_BY_DISCIPLINE,
  DEPARTMENTS_BY_DISCIPLINE,
  SKILLS_BY_DISCIPLINE,
  ACADEMIC_YEARS,
  GENDER_OPTIONS,
  COMMON_LANGUAGES,
  COUNTRY_CODES,
} from "@/constants/profileVocabulary";

const MAX_IMAGE_SIZE = 500 * 1024; // 500 KB limit

export const Profile: React.FC = () => {
  const { user, isMentorOrAdvisor, activeView } = useAuth();
  const [searchParams] = useSearchParams();

  // Strict role check: ONLY users invited or designated as mentor see the Mentor Profile
  const queryRole = (searchParams.get("role") || "").toLowerCase();
  const userRole = (user?.role || "").toLowerCase();
  const isMentorUser = Boolean(
    isMentorOrAdvisor ||
    activeView === "mentor" ||
    userRole === "mentor" ||
    userRole === "faculty" ||
    userRole === "industry_expert" ||
    userRole === "industry-mentor" ||
    userRole === "technical-mentor" ||
    userRole.includes("mentor") ||
    userRole.includes("advisor") ||
    queryRole.includes("mentor") ||
    queryRole.includes("faculty")
  );

  // If the user is a mentor, directly render MentorAdvisorProfile without any arbitrary switch tabs
  if (isMentorUser) {
    return <MentorAdvisorProfile />;
  }

  return <StudentUserProfile />;
};

// ============================================================================
// STUDENT / GENERAL USER PROFILE (Sthitih Forest Green & Sage Theme)
// ============================================================================
const StudentUserProfile: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isFirstTime, setIsFirstTime] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Discipline state (initialized empty, populated only from DB)
  const [primaryDiscipline, setPrimaryDiscipline] = useState<string>("");

  // Phone number split states
  const [countryCode, setCountryCode] = useState<string>("+91");
  const [phoneNumber, setPhoneNumber] = useState<string>("");

  // Initial server baseline snapshot for unsaved changes detection
  const initialServerData = useRef<{
    formData: any;
    primaryDiscipline: string;
    countryCode: string;
    phoneNumber: string;
  } | null>(null);

  // Form data initialized strictly EMPTY (no dummy prefilled data)
  const [formData, setFormData] = useState({
    Firstname: "",
    middlename: "",
    lastname: "",
    username: "",
    email: user?.email || "",
    gender: "",
    contact_number: "",
    country: "",
    state: "",
    city: "",
    pincode: "",
    about: "",
    profilePhoto: "",

    // Academic details
    institute: "",
    course: "",
    department: "",
    academic_year: "",
    yearofpassing: "",

    // Competencies
    skills: [] as string[],
    domain_expertise: [] as string[],
    languages: [] as string[],

    // Experience & Socials
    project_experience: "",
    links: {
      portfolio: "",
      linkedin: "",
      github: "",
      resume: "",
    },
  });

  const [imagePreview, setImagePreview] = useState<string>("");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Parse any existing full phone string into countryCode and phoneNumber
  const splitPhone = (fullPhone: string) => {
    if (!fullPhone) return { countryCode: "+91", number: "" };
    const trimmed = fullPhone.trim();
    for (const item of COUNTRY_CODES) {
      if (trimmed.startsWith(item.code)) {
        return {
          countryCode: item.code,
          number: trimmed.slice(item.code.length).trim(),
        };
      }
    }
    if (trimmed.startsWith("+")) {
      const parts = trimmed.split(" ");
      if (parts.length > 1) {
        return { countryCode: parts[0], number: parts.slice(1).join(" ").trim() };
      }
    }
    return { countryCode: "+91", number: trimmed };
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Persist draft to sessionStorage across page reloads (cleared only on explicit discard, save, or tab close)
  useEffect(() => {
    if (loading) return;
    try {
      sessionStorage.setItem(
        "student_profile_draft",
        JSON.stringify({
          formData,
          primaryDiscipline,
          countryCode,
          phoneNumber,
        })
      );
    } catch (e) {
      console.warn("Failed to persist profile draft to sessionStorage:", e);
    }
  }, [formData, primaryDiscipline, countryCode, phoneNumber, loading]);

  const fetchProfile = async () => {
    try {
      setLoading(true);

      // Fetch from both IAM Team Profile and Event Management Profile
      const [iamData, eventData] = await Promise.all([
        getMyProfile().catch(() => null),
        StudentProfileService.getProfile().catch(() => null),
      ]);

      const data = iamData || eventData || {};

      if (data) {
        const disciplineVal = data.primary_discipline || "";

        const resolvedSkills = Array.isArray(data.skills)
          ? data.skills
          : typeof data.skills === "string" && data.skills
          ? data.skills.split(",").map((s: string) => s.trim())
          : [];

        const resolvedDomains = Array.isArray(data.domain_expertise)
          ? data.domain_expertise
          : Array.isArray(data.interests)
          ? data.interests
          : [];

        const resolvedLanguages = Array.isArray(data.languages)
          ? data.languages
          : [];

        const userEmail = data.email || user?.email || "";
        const rawPhone = data.contact_number || data.phone || "";
        const parsedPhone = splitPhone(rawPhone);

        const serverFormData = {
          Firstname: data.Firstname || data.firstName || (data.display_name ? data.display_name.split(" ")[0] : ""),
          middlename: data.middlename || "",
          lastname: data.lastname || data.lastName || (data.display_name ? data.display_name.split(" ").slice(1).join(" ") : ""),
          username: data.username || "",
          email: userEmail,
          gender: data.gender || "",
          contact_number: rawPhone,
          country: data.country || "",
          state: data.state || "",
          city: data.city || "",
          pincode: data.pincode || "",
          about: data.about || data.bio || "",
          profilePhoto: data.profilePhoto || data.avatar_url || "",

          // Academic
          institute: data.institute || data.college_institution || "",
          course: data.course || data.degree || "",
          department: data.department || "",
          academic_year: data.academic_year || (data.year ? String(data.year) : ""),
          yearofpassing: data.yearofpassing ? String(data.yearofpassing) : "",

          // Skills
          skills: resolvedSkills,
          domain_expertise: resolvedDomains,
          languages: resolvedLanguages,

          // Socials
          project_experience: data.project_experience || "",
          links: {
            portfolio: data.links?.portfolio || data.portfolio_url || "",
            linkedin: data.links?.linkedin || data.linkedin_url || "",
            github: data.links?.github || data.github_url || "",
            resume: data.links?.resume || data.resume_url || "",
          },
        };

        // Save server baseline for unsaved changes detection
        initialServerData.current = {
          formData: serverFormData,
          primaryDiscipline: disciplineVal,
          countryCode: parsedPhone.countryCode,
          phoneNumber: parsedPhone.number,
        };

        // Determine whether profile is complete or if this is first-time onboarding
        const isComplete = Boolean(
          data.is_profile_complete ||
          (data.Firstname && data.lastname && (data.contact_number || data.phone) && (data.institute || data.college_institution) && data.gender)
        );
        const forceNeedProfile = searchParams.get("needProfile") === "true";
        const firstTime = !isComplete || forceNeedProfile;
        setIsFirstTime(firstTime);
        setIsEditing(firstTime); // First-time users start in edit mode; existing saved users start in view mode!

        // Check if there is an unsaved draft in sessionStorage from a page reload
        const savedDraft = sessionStorage.getItem("student_profile_draft");
        if (savedDraft) {
          try {
            const parsedDraft = JSON.parse(savedDraft);
            if (parsedDraft && parsedDraft.formData) {
              setFormData(parsedDraft.formData);
              if (parsedDraft.primaryDiscipline !== undefined) setPrimaryDiscipline(parsedDraft.primaryDiscipline);
              if (parsedDraft.countryCode) setCountryCode(parsedDraft.countryCode);
              if (parsedDraft.phoneNumber !== undefined) setPhoneNumber(parsedDraft.phoneNumber);
              if (parsedDraft.formData.profilePhoto) {
                setImagePreview(parsedDraft.formData.profilePhoto);
              } else if (data.profilePhoto || data.avatar_url) {
                setImagePreview(data.profilePhoto || data.avatar_url);
              }
              setIsEditing(true);
              return;
            }
          } catch (e) {
            console.warn("Could not parse saved draft from sessionStorage:", e);
          }
        }

        // Otherwise populate with fresh server data
        setPrimaryDiscipline(disciplineVal);
        setFormData(serverFormData);
        setCountryCode(parsedPhone.countryCode);
        setPhoneNumber(parsedPhone.number);

        if (data.profilePhoto || data.avatar_url) {
          setImagePreview(data.profilePhoto || data.avatar_url);
        }
      }
    } catch (err) {
      console.error("Failed to load user profile:", err);
      toast.error("Could not load user profile details.");
    } finally {
      setLoading(false);
    }
  };

  // Determine if there are unsaved changes (only tracked when actively editing)
  const isDirty = Boolean(
    isEditing &&
    !loading &&
    initialServerData.current &&
    (JSON.stringify(formData) !== JSON.stringify(initialServerData.current.formData) ||
      primaryDiscipline !== initialServerData.current.primaryDiscipline ||
      countryCode !== initialServerData.current.countryCode ||
      phoneNumber !== initialServerData.current.phoneNumber)
  );

  // Hook handles beforeunload (browser refresh/close), link clicks, and browser back/forward
  const { showModal, confirmLeave, cancelLeave } = useUnsavedChanges(isDirty, () => {
    sessionStorage.removeItem("student_profile_draft");
  });

  const handleDiscard = () => {
    sessionStorage.removeItem("student_profile_draft");
    if (initialServerData.current) {
      setFormData(initialServerData.current.formData);
      setPrimaryDiscipline(initialServerData.current.primaryDiscipline);
      setCountryCode(initialServerData.current.countryCode);
      setPhoneNumber(initialServerData.current.phoneNumber);
      setImagePreview(initialServerData.current.formData.profilePhoto || "");
      setProfileImage(null);
      setErrors({});
      if (!isFirstTime) {
        setIsEditing(false);
      }
      toast.success("All unsaved changes discarded.");
    } else {
      fetchProfile();
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (name.startsWith("links.")) {
      const linkKey = name.split(".")[1] as keyof typeof formData.links;
      setFormData((prev) => ({
        ...prev,
        links: {
          ...prev.links,
          [linkKey]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_IMAGE_SIZE) {
      const sizeKb = (file.size / 1024).toFixed(1);
      toast.error(`Image size is ${sizeKb} KB. Maximum allowed size is 500 KB.`);
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Please upload a valid image file (JPEG, PNG, or WebP).");
      return;
    }

    setProfileImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    setProfileImage(null);
    setImagePreview("");
    setFormData((prev) => ({ ...prev, profilePhoto: "" }));
  };

  // Mandatory Client Validations
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.Firstname.trim()) newErrors.Firstname = "First name is mandatory.";
    if (!formData.lastname.trim()) newErrors.lastname = "Last name is mandatory.";
    if (!phoneNumber.trim()) newErrors.contact_number = "Phone number is mandatory.";
    if (!formData.country.trim()) newErrors.country = "Country is mandatory.";
    if (!formData.state.trim()) newErrors.state = "State is mandatory.";
    if (!formData.city.trim()) newErrors.city = "City is mandatory.";
    if (!formData.pincode.trim()) newErrors.pincode = "Pincode is mandatory.";
    if (!formData.gender) newErrors.gender = "Gender selection is mandatory.";
    if (!formData.about.trim()) newErrors.about = "About / Bio summary is mandatory.";
    if (formData.about.length > 5000) newErrors.about = "About / Bio cannot exceed 5,000 characters.";
    if (formData.project_experience.length > 3000) newErrors.project_experience = "Project experience cannot exceed 3,000 characters.";
    if (!formData.institute.trim()) newErrors.institute = "College / University name is mandatory.";
    if (!formData.course.trim()) newErrors.course = "Degree / Program is mandatory.";
    if (!formData.department.trim()) newErrors.department = "Department is mandatory.";
    if (!formData.academic_year) newErrors.academic_year = "Academic year is mandatory.";
    if (!formData.yearofpassing) newErrors.yearofpassing = "Passing year is mandatory.";
    if (!formData.skills || formData.skills.length === 0) {
      newErrors.skills = "Please add at least one core skill.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      const firstError = Object.values(newErrors)[0];
      toast.error(firstError);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setSaving(true);

      let photoBase64 = formData.profilePhoto;
      if (profileImage) {
        photoBase64 = await convertToBase64(profileImage);
      }

      const fullName = `${formData.Firstname.trim()} ${formData.lastname.trim()}`.trim();
      const combinedPhone = phoneNumber.trim() ? `${countryCode} ${phoneNumber.trim()}`.trim() : "";

      const payload = {
        ...formData,
        contact_number: combinedPhone,
        primary_discipline: primaryDiscipline,
        display_name: fullName,
        college_institution: formData.institute,
        profilePhoto: photoBase64,
        avatar_url: photoBase64,
        role: "participant",
        is_profile_complete: true,
      };

      // 1. Save to IAM Team Profile endpoint
      await updateMyProfile(payload).catch((err) => {
        console.warn("IAM user profile save notice:", err);
      });

      // 2. Sync to Event Management backend
      await StudentProfileService.updateProfile(payload).catch((err) => {
        console.warn("Event management participant sync notice:", err);
      });

      // Clear draft on successful save & update baseline
      sessionStorage.removeItem("student_profile_draft");
      initialServerData.current = {
        formData: { ...formData, contact_number: combinedPhone, profilePhoto: photoBase64 },
        primaryDiscipline,
        countryCode,
        phoneNumber,
      };

      const returnTo = searchParams.get("returnTo");
      if (isFirstTime) {
        toast.success("Profile saved successfully! Redirecting to your dashboard...");
        setIsFirstTime(false);
        setIsEditing(false);
        setTimeout(() => {
          navigate(returnTo ? decodeURIComponent(returnTo) : "/user-dashboard", { replace: true });
        }, 800);
        return;
      }

      setIsEditing(false);
      toast.success("Profile saved successfully!");
    } catch (err) {
      console.error("Save user profile error:", err);
      toast.error("Failed to save profile. Please check all fields.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <ProfilePageSkeleton />;
  }

  // Suggestion vocabulary filtered by chosen discipline
  const activeDegrees = primaryDiscipline && DEGREES_BY_DISCIPLINE[primaryDiscipline]
    ? DEGREES_BY_DISCIPLINE[primaryDiscipline]
    : Object.values(DEGREES_BY_DISCIPLINE).flat();

  const activeDepartments = primaryDiscipline && DEPARTMENTS_BY_DISCIPLINE[primaryDiscipline]
    ? DEPARTMENTS_BY_DISCIPLINE[primaryDiscipline]
    : Object.values(DEPARTMENTS_BY_DISCIPLINE).flat();

  const activeSkills = primaryDiscipline && SKILLS_BY_DISCIPLINE[primaryDiscipline]
    ? SKILLS_BY_DISCIPLINE[primaryDiscipline]
    : Object.values(SKILLS_BY_DISCIPLINE).flat();

  return (
    <div className="w-full min-h-screen bg-[#FBF9F5] text-[#1B4332] pb-12 font-sans">
      {/* UNSAVED CHANGES MODAL */}
      <UnsavedChangesModal
        isOpen={showModal}
        onConfirm={confirmLeave}
        onCancel={cancelLeave}
        title="Unsaved Changes"
        message="You have unsaved changes on your profile. If you leave without saving, your edits will be discarded. Do you want to proceed?"
        confirmText="Discard & Leave"
        cancelText="Stay on Page"
      />

      {/* TIGHT, FULL-VIEWPORT CONTAINER REDUCING UNNECESSARY GAPS */}
      <div className="w-full px-2.5 sm:px-4 lg:px-5 py-2.5 space-y-3.5">
        
        {/* HEADER BAR */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[#EAF4EE] border border-[#A4C3B2] text-[#2D6A4F]">
                <GraduationCap className="w-4 h-4" />
              </span>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#1B4332]">
                User Profile
              </h1>
            </div>
            <p className="text-xs text-[#475569] mt-0.5">
              Manage your personal identity, institution affiliation, and core competencies.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="h-[38px] px-6 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold tracking-wider uppercase shadow-xs hover:shadow-sm transition-all flex items-center gap-2 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <>
                {!isFirstTime && (
                  <button
                    type="button"
                    onClick={handleDiscard}
                    disabled={loading || saving}
                    className="h-[38px] px-4 rounded-xl border border-[#CBD5E1] bg-white text-xs font-semibold text-[#334155] hover:bg-slate-50 hover:text-[#1B4332] transition-all flex items-center gap-2 shadow-2xs cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Cancel</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={saving}
                  className="h-[38px] px-6 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold tracking-wider uppercase shadow-xs hover:shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? "Saving..." : isFirstTime ? "Save Profile" : "Save Changes"}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* 12-COLUMN RESPONSIVE LAYOUT WITH COMPACT GAPS */}
        <form onSubmit={handleSubmit} className="relative">
          <fieldset disabled={!isEditing} className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start disabled:opacity-95">
          
          {/* ================================================================ */}
          {/* LEFT COLUMN (lg:col-span-4 xl:col-span-3): Identity & Contacts */}
          {/* ================================================================ */}
          <div className="lg:col-span-4 xl:col-span-3 space-y-4">
            
            {/* AVATAR CARD */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-2xs text-center">
              <div className="relative inline-block mx-auto mb-3">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-[#A4C3B2] bg-[#EAF4EE] mx-auto shadow-inner flex items-center justify-center">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Profile preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-[#2D6A4F]">
                      <GraduationCap className="w-9 h-9 mb-1 opacity-80" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">No Photo</span>
                    </div>
                  )}
                </div>

                {isEditing && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 p-2 rounded-full bg-[#2D6A4F] hover:bg-[#1B4332] text-white shadow-md transition-all cursor-pointer"
                    title="Upload profile picture"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="hidden"
              />

              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-[#1B4332] truncate">
                  {formData.Firstname || formData.lastname
                    ? `${formData.Firstname} ${formData.lastname}`.trim()
                    : "Your Name"}
                </h3>
                <p className="text-xs text-[#475569] truncate">
                  {formData.username ? `@${formData.username}` : "Student Innovator"}
                </p>
                <p className="text-xs font-semibold text-[#2D6A4F] truncate">
                  {formData.institute || "Affiliated Institution"}
                </p>
              </div>

              <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#64748B]">
                <span>Photo limit: <strong className="text-[#1B4332]">500 KB</strong></span>
                {isEditing && imagePreview && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="text-red-500 hover:text-red-700 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>

            {/* CONTACT & LOCATION CARD */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-2xs space-y-3.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#1B4332] pb-2 border-b border-slate-100 flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#2D6A4F]" />
                <span>Contact & Location</span>
              </h4>

              {/* EMAIL FIELD: AUTO-FETCHED AND LOCKED DIRECTLY ABOVE PHONE NUMBER */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                    Email Address
                    <span className="text-red-500 font-black">*</span>
                  </label>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                    <Lock className="w-2.5 h-2.5" />
                    <span>Locked</span>
                  </span>
                </div>
                <div className="relative flex items-center">
                  <div className="absolute left-3 text-slate-400 pointer-events-none">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    value={formData.email}
                    disabled
                    readOnly
                    placeholder="Please enter your email"
                    className="h-[38px] w-full pl-9 pr-8 text-xs font-semibold text-slate-600 bg-slate-100/80 border border-slate-200 rounded-xl cursor-not-allowed select-none outline-none"
                  />
                  <div className="absolute right-3 text-slate-400 pointer-events-none" title="Email is locked to your account">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                </div>
                <p className="text-[10px] text-slate-400">Linked to authentication account.</p>
              </div>

              {/* PHONE NUMBER (MANDATORY) - TWO FIELDS: COUNTRY CODE + NUMBER */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                  Phone Number
                  <span className="text-red-500 font-black">*</span>
                </label>
                <div className="flex gap-2">
                  <select
                    value={countryCode}
                    onChange={(e) => {
                      setCountryCode(e.target.value);
                      const combined = e.target.value + " " + phoneNumber;
                      setFormData((prev) => ({ ...prev, contact_number: combined.trim() }));
                    }}
                    className="h-[38px] w-28 px-2 text-xs font-semibold text-[#1B4332] bg-white border border-[#E2E8F0] rounded-xl outline-none focus:border-[#2D6A4F] cursor-pointer shrink-0"
                  >
                    {COUNTRY_CODES.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                  <div className="relative flex-1 flex items-center">
                    <div className="absolute left-3 text-slate-400 pointer-events-none">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={phoneNumber}
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^\d\s-]/g, "");
                        setPhoneNumber(val);
                        setFormData((prev) => ({
                          ...prev,
                          contact_number: val ? `${countryCode} ${val}`.trim() : "",
                        }));
                        if (errors.contact_number) {
                          setErrors((prev) => {
                            const next = { ...prev };
                            delete next.contact_number;
                            return next;
                          });
                        }
                      }}
                      maxLength={15}
                      placeholder="Enter phone number"
                      className={`h-[38px] w-full pl-9 pr-3 text-xs font-medium text-[#1B4332] bg-white border rounded-xl outline-none transition-all ${
                        errors.contact_number
                          ? "border-red-400 focus:ring-1 focus:ring-red-400"
                          : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                      }`}
                    />
                  </div>
                </div>
                {errors.contact_number && (
                  <p className="text-[11px] text-red-500 font-medium">{errors.contact_number}</p>
                )}
              </div>

              {/* ADDRESS: COUNTRY (MANDATORY) */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                  Country
                  <span className="text-red-500 font-black">*</span>
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3 text-slate-400 pointer-events-none">
                    <Globe className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    placeholder="Please enter your country"
                    className={`h-[38px] w-full pl-9 pr-3 text-xs font-medium text-[#1B4332] bg-white border rounded-xl outline-none transition-all ${
                      errors.country
                        ? "border-red-400 focus:ring-1 focus:ring-red-400"
                        : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                    }`}
                  />
                </div>
                {errors.country && (
                  <p className="text-[11px] text-red-500 font-medium">{errors.country}</p>
                )}
              </div>

              {/* ADDRESS: STATE & CITY (MANDATORY) */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                    State
                    <span className="text-red-500 font-black">*</span>
                  </label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    placeholder="Please enter your state"
                    className={`h-[38px] w-full px-3 text-xs font-medium text-[#1B4332] bg-white border rounded-xl outline-none transition-all ${
                      errors.state
                        ? "border-red-400 focus:ring-1 focus:ring-red-400"
                        : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                    }`}
                  />
                  {errors.state && (
                    <p className="text-[10px] text-red-500 font-medium">{errors.state}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                    City
                    <span className="text-red-500 font-black">*</span>
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    placeholder="Please enter your city"
                    className={`h-[38px] w-full px-3 text-xs font-medium text-[#1B4332] bg-white border rounded-xl outline-none transition-all ${
                      errors.city
                        ? "border-red-400 focus:ring-1 focus:ring-red-400"
                        : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                    }`}
                  />
                  {errors.city && (
                    <p className="text-[10px] text-red-500 font-medium">{errors.city}</p>
                  )}
                </div>
              </div>

              {/* ADDRESS: PINCODE (MANDATORY) */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                  Pincode / Postal Code
                  <span className="text-red-500 font-black">*</span>
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3 text-slate-400 pointer-events-none">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleInputChange}
                    maxLength={10}
                    placeholder="Please enter your pincode"
                    className={`h-[38px] w-full pl-9 pr-3 text-xs font-medium text-[#1B4332] bg-white border rounded-xl outline-none transition-all ${
                      errors.pincode
                        ? "border-red-400 focus:ring-1 focus:ring-red-400"
                        : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                    }`}
                  />
                </div>
                {errors.pincode && (
                  <p className="text-[11px] text-red-500 font-medium">{errors.pincode}</p>
                )}
              </div>
            </div>

            {/* SOCIALS & PORTFOLIO */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-2xs space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#1B4332] pb-2 border-b border-slate-100 flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-[#2D6A4F]" />
                <span>Links & Portfolios</span>
              </h4>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-[#475569] uppercase">Portfolio / Website</label>
                <div className="relative flex items-center">
                  <Globe className="w-3.5 h-3.5 absolute left-3 text-slate-400 pointer-events-none" />
                  <input
                    type="url"
                    name="links.portfolio"
                    value={formData.links.portfolio}
                    onChange={handleInputChange}
                    placeholder="Please enter your portfolio URL"
                    className="h-[36px] w-full pl-8 pr-3 text-xs text-[#1B4332] border border-[#E2E8F0] rounded-lg outline-none focus:border-[#2D6A4F]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-[#475569] uppercase">LinkedIn</label>
                <div className="relative flex items-center">
                  <Linkedin className="w-3.5 h-3.5 absolute left-3 text-slate-400 pointer-events-none" />
                  <input
                    type="url"
                    name="links.linkedin"
                    value={formData.links.linkedin}
                    onChange={handleInputChange}
                    placeholder="Please enter your LinkedIn profile URL"
                    className="h-[36px] w-full pl-8 pr-3 text-xs text-[#1B4332] border border-[#E2E8F0] rounded-lg outline-none focus:border-[#2D6A4F]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-[#475569] uppercase">GitHub</label>
                <div className="relative flex items-center">
                  <Github className="w-3.5 h-3.5 absolute left-3 text-slate-400 pointer-events-none" />
                  <input
                    type="url"
                    name="links.github"
                    value={formData.links.github}
                    onChange={handleInputChange}
                    placeholder="Please enter your GitHub profile URL"
                    className="h-[36px] w-full pl-8 pr-3 text-xs text-[#1B4332] border border-[#E2E8F0] rounded-lg outline-none focus:border-[#2D6A4F]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ================================================================ */}
          {/* RIGHT COLUMN (lg:col-span-8 xl:col-span-9): Academic & Skills */}
          {/* ================================================================ */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-4">
            
            {/* SECTION 1: PERSONAL IDENTITY */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-2xs space-y-3.5">
              <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                <span className="p-1.5 rounded-lg bg-[#EAF4EE] border border-[#A4C3B2] text-[#2D6A4F]">
                  <User className="w-4 h-4" />
                </span>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#1B4332]">
                  Personal Identity
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                    First Name
                    <span className="text-red-500 font-black">*</span>
                  </label>
                  <input
                    type="text"
                    name="Firstname"
                    value={formData.Firstname}
                    onChange={handleInputChange}
                    maxLength={50}
                    placeholder="Please enter your first name"
                    className={`h-[38px] w-full px-3 text-xs font-medium text-[#1B4332] bg-white border rounded-xl outline-none transition-all ${
                      errors.Firstname
                        ? "border-red-400 ring-1 ring-red-400"
                        : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                    }`}
                  />
                  {errors.Firstname && <p className="text-[11px] text-red-500 font-medium">{errors.Firstname}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase">
                    Middle Name
                  </label>
                  <input
                    type="text"
                    name="middlename"
                    value={formData.middlename}
                    onChange={handleInputChange}
                    maxLength={50}
                    placeholder="Please enter your middle name (optional)"
                    className="h-[38px] w-full px-3 text-xs font-medium text-[#1B4332] bg-white border border-[#E2E8F0] rounded-xl outline-none focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20 transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                    Last Name
                    <span className="text-red-500 font-black">*</span>
                  </label>
                  <input
                    type="text"
                    name="lastname"
                    value={formData.lastname}
                    onChange={handleInputChange}
                    maxLength={50}
                    placeholder="Please enter your last name"
                    className={`h-[38px] w-full px-3 text-xs font-medium text-[#1B4332] bg-white border rounded-xl outline-none transition-all ${
                      errors.lastname
                        ? "border-red-400 ring-1 ring-red-400"
                        : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                    }`}
                  />
                  {errors.lastname && <p className="text-[11px] text-red-500 font-medium">{errors.lastname}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase">
                    Username
                  </label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    maxLength={50}
                    placeholder="Please enter your username"
                    className="h-[38px] w-full px-3 text-xs font-medium text-[#1B4332] bg-white border border-[#E2E8F0] rounded-xl outline-none focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20 transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                    Gender
                    <span className="text-red-500 font-black">*</span>
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className={`h-[38px] w-full px-3 text-xs font-medium text-[#1B4332] bg-white border rounded-xl outline-none transition-all cursor-pointer ${
                      errors.gender
                        ? "border-red-400 ring-1 ring-red-400"
                        : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                    }`}
                  >
                    <option value="">Select Gender</option>
                    {GENDER_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  {errors.gender && <p className="text-[11px] text-red-500 font-medium">{errors.gender}</p>}
                </div>
              </div>

              {/* BIO / ABOUT (MANDATORY) WITH 500 CHARACTER LIMIT & COUNTER */}
              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                    About / Bio
                    <span className="text-red-500 font-black">*</span>
                  </label>
                  <span className="text-[10px] text-slate-400">{formData.about.length} / 500 characters</span>
                </div>
                <textarea
                  name="about"
                  rows={3}
                  value={formData.about}
                  onChange={handleInputChange}
                  maxLength={500}
                  placeholder="Please write a concise background summary, your academic focus, or professional goals..."
                  className={`w-full p-2.5 text-xs font-medium text-[#1B4332] bg-white border rounded-xl outline-none transition-all ${
                    errors.about
                      ? "border-red-400 ring-1 ring-red-400"
                      : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                  }`}
                />
                {errors.about && <p className="text-[11px] text-red-500 font-medium">{errors.about}</p>}
              </div>
            </div>

            {/* SECTION 2: ACADEMIC DETAILS & INSTITUTION */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-2xs space-y-4">
              <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                <span className="p-1.5 rounded-lg bg-[#EAF4EE] border border-[#A4C3B2] text-[#2D6A4F]">
                  <GraduationCap className="w-4 h-4" />
                </span>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#1B4332]">
                  Academic Affiliation
                </h3>
              </div>

              {/* UNIVERSITY / INSTITUTION FIELD */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                    College / University / Institution
                    <span className="text-red-500 font-black">*</span>
                  </label>
                  <span className="text-[10px] text-slate-400">Direct input</span>
                </div>
                <div className="relative flex items-center">
                  <Building className="w-4 h-4 absolute left-3.5 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    name="institute"
                    value={formData.institute}
                    onChange={handleInputChange}
                    placeholder="Please enter your college or university name"
                    className={`h-[38px] w-full pl-10 pr-3 text-xs font-medium text-[#1B4332] bg-white border rounded-xl outline-none transition-all ${
                      errors.institute
                        ? "border-red-400 ring-1 ring-red-400"
                        : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                    }`}
                  />
                </div>
                {errors.institute && (
                  <p className="text-[11px] text-red-500 font-medium">{errors.institute}</p>
                )}
              </div>

              {/* FIELD OF STUDY BROUGHT DOWN INTO FIELDS WITH CUSTOM TAG SUPPORT */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <SingleTagSelect
                  id="primaryDiscipline"
                  label="Field of Study / Discipline"
                  value={primaryDiscipline}
                  onChange={(val) => setPrimaryDiscipline(val)}
                  suggestions={PRIMARY_DISCIPLINES}
                  placeholder="Select or type custom & press Enter..."
                  icon={BookOpen}
                  required
                  disabled={!isEditing}
                />

                <SingleTagSelect
                  id="course"
                  label="Degree / Program"
                  value={formData.course}
                  onChange={(val) => setFormData((prev) => ({ ...prev, course: val }))}
                  suggestions={activeDegrees}
                  placeholder="e.g. B.Tech, B.Com, MBBS, B.A."
                  icon={GraduationCap}
                  required
                  disabled={!isEditing}
                  error={errors.course}
                />
              </div>

              {/* DEPARTMENT & ACADEMIC YEAR */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <SingleTagSelect
                  id="department"
                  label="Department / Specialization"
                  value={formData.department}
                  onChange={(val) => setFormData((prev) => ({ ...prev, department: val }))}
                  suggestions={activeDepartments}
                  placeholder="Select or type custom & press Enter..."
                  icon={Layers}
                  required
                  disabled={!isEditing}
                  error={errors.department}
                />

                <div className="space-y-1">
                  <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                    Current Academic Year
                    <span className="text-red-500 font-black">*</span>
                  </label>
                  <select
                    name="academic_year"
                    value={formData.academic_year}
                    onChange={handleInputChange}
                    className={`h-[38px] w-full px-3 text-xs font-medium text-[#1B4332] bg-white border rounded-xl outline-none transition-all cursor-pointer ${
                      errors.academic_year
                        ? "border-red-400 ring-1 ring-red-400"
                        : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                    }`}
                  >
                    <option value="">Select Academic Year</option>
                    {ACADEMIC_YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                  {errors.academic_year && (
                    <p className="text-[11px] text-red-500 font-medium">{errors.academic_year}</p>
                  )}
                </div>
              </div>

              {/* PASSING YEAR */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                  Expected / Year of Passing
                  <span className="text-red-500 font-black">*</span>
                </label>
                <div className="relative flex items-center">
                  <Calendar className="w-4 h-4 absolute left-3.5 text-slate-400 pointer-events-none" />
                  <input
                    type="number"
                    name="yearofpassing"
                    value={formData.yearofpassing}
                    onChange={handleInputChange}
                    placeholder="e.g. 2026"
                    min={2000}
                    max={2035}
                    className={`h-[38px] w-full pl-10 pr-3 text-xs font-medium text-[#1B4332] bg-white border rounded-xl outline-none transition-all ${
                      errors.yearofpassing
                        ? "border-red-400 ring-1 ring-red-400"
                        : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                    }`}
                  />
                </div>
                {errors.yearofpassing && (
                  <p className="text-[11px] text-red-500 font-medium">{errors.yearofpassing}</p>
                )}
              </div>
            </div>

            {/* SECTION 3: SKILLS & COMPETENCIES */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-2xs space-y-4">
              <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                <span className="p-1.5 rounded-lg bg-[#EAF4EE] border border-[#A4C3B2] text-[#2D6A4F]">
                  <Award className="w-4 h-4" />
                </span>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#1B4332]">
                  Competencies & Skills
                </h3>
              </div>

              {/* CORE SKILLS TAG SELECTOR */}
              <MultiTagSelect
                id="skills"
                label="Core Technical & Domain Skills"
                values={formData.skills}
                onChange={(vals) => setFormData((prev) => ({ ...prev, skills: vals }))}
                suggestions={activeSkills}
                placeholder="Type custom skill & press Enter..."
                required
                disabled={!isEditing}
                error={errors.skills}
                helperText="Select discipline-aligned recommendations or enter custom technical competencies."
              />

              {/* LANGUAGES SPOKEN */}
              <MultiTagSelect
                id="languages"
                label="Languages Spoken & Written"
                values={formData.languages}
                onChange={(vals) => setFormData((prev) => ({ ...prev, languages: vals }))}
                suggestions={COMMON_LANGUAGES}
                placeholder="Add languages & press Enter..."
                disabled={!isEditing}
              />

              {/* PROJECT EXPERIENCE SUMMARY WITH 300 CHARACTER LIMIT & COUNTER */}
              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase">
                    Notable Project Experience / Hackathons
                  </label>
                  <span className="text-[10px] text-slate-400">{formData.project_experience.length} / 300 characters</span>
                </div>
                <textarea
                  name="project_experience"
                  rows={3}
                  value={formData.project_experience}
                  onChange={handleInputChange}
                  maxLength={3000}
                  placeholder="Please describe your notable projects, hackathons won, open source contributions, or internships..."
                  className="w-full p-2.5 text-xs font-medium text-[#1B4332] bg-white border border-[#E2E8F0] rounded-xl outline-none focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20 transition-all disabled:bg-slate-50 disabled:text-slate-600 disabled:border-slate-200"
                />
              </div>
            </div>

            {/* BOTTOM ACTION BAR */}
            <div className="flex items-center justify-end gap-2.5 pt-1">
              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="h-[38px] px-6 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold tracking-wider uppercase shadow-xs hover:shadow-sm transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              ) : (
                <>
                  {!isFirstTime && (
                    <button
                      type="button"
                      onClick={handleDiscard}
                      disabled={loading || saving}
                      className="h-[38px] px-4 rounded-xl border border-[#CBD5E1] bg-white text-xs font-semibold text-[#334155] hover:bg-slate-50 hover:text-[#1B4332] transition-all flex items-center gap-2 shadow-2xs cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={saving}
                    className="h-[38px] px-6 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold tracking-wider uppercase shadow-xs hover:shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{saving ? "Saving..." : isFirstTime ? "Save Profile" : "Save Changes"}</span>
                  </button>
                </>
              )}
            </div>
          </div>
          </fieldset>
        </form>
      </div>
    </div>
  );
};

export default Profile;