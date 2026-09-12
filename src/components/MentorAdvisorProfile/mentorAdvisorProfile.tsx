// @/components/MentorAdvisorProfile/mentorAdvisorProfile.tsx
import React, { useState, useEffect, useRef } from "react";
import {
  Save,
  MapPin,
  Camera,
  Trash2,
  GraduationCap,
  Briefcase,
  RotateCcw,
  Mail,
  Phone,
  Globe,
  Linkedin,
  BookOpen,
  Award,
  Clock,
  Lock,
  Building,
  Building2,
  Layers,
  User,
  Edit3
} from "lucide-react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { getMyMentorProfile, updateMyMentorProfile } from "@/services/auth.service";
import { StudentProfileService } from "@/services/studentProfile.service";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "react-hot-toast";
import { ProfilePageSkeleton } from "@/components/skeleton";
import { SingleTagSelect } from "@/components/common/SingleTagSelect";
import { MultiTagSelect } from "@/components/common/MultiTagSelect";
import { UnsavedChangesModal } from "@/components/common/UnsavedChangesModal";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import {
  PRIMARY_DISCIPLINES,
  DEPARTMENTS_BY_DISCIPLINE,
  SKILLS_BY_DISCIPLINE,
  INDUSTRY_SECTORS,
  GENDER_OPTIONS,
  FACULTY_DESIGNATIONS,
  HIGHEST_QUALIFICATIONS,
  MENTORSHIP_AREAS_SUGGESTIONS,
  COUNTRY_CODES,
} from "@/constants/profileVocabulary";

const MAX_IMAGE_SIZE = 500 * 1024; // 500 KB limit

export const MentorAdvisorProfile: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isFirstTime, setIsFirstTime] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mentor type selection: Faculty vs Industry Mentor
  const [mentorType, setMentorType] = useState<"faculty" | "industry">("industry");
  // Permanent lock state: once set in DB, role cannot be changed later while editing
  const [isMentorTypeLocked, setIsMentorTypeLocked] = useState<boolean>(false);
  const [primaryDiscipline, setPrimaryDiscipline] = useState<string>("");

  // Phone number split states
  const [countryCode, setCountryCode] = useState<string>("+91");
  const [phoneNumber, setPhoneNumber] = useState<string>("");

  // Initial server baseline snapshot for unsaved changes detection
  const initialServerData = useRef<{
    formData: any;
    mentorType: "faculty" | "industry";
    primaryDiscipline: string;
    countryCode: string;
    phoneNumber: string;
  } | null>(null);

  // Form initialized strictly EMPTY (no prefilled dummy values)
  const [formData, setFormData] = useState({
    Firstname: "",
    middlename: "",
    lastname: "",
    email: user?.email || "",
    gender: "",
    contact_number: "",
    country: "",
    state: "",
    city: "",
    pincode: "",
    about: "",
    years_of_experience: "",
    areas_of_expertise: [] as string[],
    mentorship_areas: [] as string[],
    links: {
      linkedin: "",
      portfolio: "",
      googleScholar: "",
      twitter: "",
    },
    profilePhoto: "",

    // Faculty Mentor specific
    institution: "",
    department: "",
    designation: "",
    highest_qualification: "",
    emp_id: "",
    publications: "",

    // Industry Mentor specific
    organization: "",
    industry_sector: "",
    company_location: "",
    entrpreneurhsip_exp: "",
    key_achievements: "",
  });

  const [imagePreview, setImagePreview] = useState<string>("");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Helper to split contact_number into countryCode and phoneNumber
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
        "mentor_profile_draft",
        JSON.stringify({
          formData,
          mentorType,
          primaryDiscipline,
          countryCode,
          phoneNumber,
        })
      );
    } catch (e) {
      console.warn("Failed to persist mentor draft to sessionStorage:", e);
    }
  }, [formData, mentorType, primaryDiscipline, countryCode, phoneNumber, loading]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const [iamData, eventData] = await Promise.all([
        getMyMentorProfile().catch(() => null),
        StudentProfileService.getProfile().catch(() => null),
      ]);

      const data = iamData || eventData || {};

      if (data) {
        let resolvedMentorType: "faculty" | "industry" = "industry";
        let isLocked = false;

        // Determine if mentor_type has already been set and locked in the database
        if (data.mentor_type === "faculty" || data.mentor_type === "industry") {
          resolvedMentorType = data.mentor_type;
          isLocked = true;
        } else if (data.institution && !data.organization) {
          resolvedMentorType = "faculty";
          isLocked = true;
        } else if (data.organization && !data.institution) {
          resolvedMentorType = "industry";
          isLocked = true;
        } else {
          isLocked = false;
        }

        setMentorType(resolvedMentorType);
        setIsMentorTypeLocked(isLocked);

        const disciplineVal = data.primary_discipline || "";
        if (disciplineVal) {
          setPrimaryDiscipline(disciplineVal);
        }

        const areasExpertise = Array.isArray(data.areas_of_expertise)
          ? data.areas_of_expertise
          : Array.isArray(data.skills)
          ? data.skills
          : typeof data.area_of_expertise === "string" && data.area_of_expertise
          ? data.area_of_expertise.split(",").map((s: string) => s.trim())
          : [];

        const mentorshipAreas = Array.isArray(data.mentorship_areas) ? data.mentorship_areas : [];
        const userEmail = data.email || user?.email || "";
        const rawPhone = data.contact_number || "";
        const parsedPhone = splitPhone(rawPhone);

        const serverFormData = {
          Firstname: data.Firstname || data.firstName || (data.display_name ? data.display_name.split(" ")[0] : ""),
          middlename: data.middlename || "",
          lastname: data.lastname || data.lastName || (data.display_name ? data.display_name.split(" ").slice(1).join(" ") : ""),
          email: userEmail,
          gender: data.gender || "",
          contact_number: rawPhone,
          country: data.country || "",
          state: data.state || "",
          city: data.city || "",
          pincode: data.pincode || "",
          about: data.about || data.bio || "",
          years_of_experience: data.years_of_experience ? String(data.years_of_experience) : data.yearsofexperience ? String(data.yearsofexperience) : "",
          areas_of_expertise: areasExpertise,
          mentorship_areas: mentorshipAreas,
          links: {
            linkedin: data.links?.linkedin || data.linkedin_url || "",
            portfolio: data.links?.portfolio || "",
            googleScholar: data.links?.googleScholar || "",
            twitter: data.links?.twitter || "",
          },
          profilePhoto: data.profilePhoto || data.avatar_url || "",

          // Faculty
          institution: data.institution || data.college_institution || "",
          department: data.department || "",
          designation: data.designation || "",
          highest_qualification: data.highest_qualification || "",
          emp_id: data.emp_id || "",
          publications: typeof data.publications === "string" ? data.publications : Array.isArray(data.publications) ? data.publications.join("\n") : "",

          // Industry
          organization: data.organization || data.company_name || "",
          industry_sector: data.industry_sector || "",
          company_location: data.company_location || "",
          entrpreneurhsip_exp: data.entrpreneurhsip_exp || "",
          key_achievements: typeof data.key_achievements === "string" ? data.key_achievements : Array.isArray(data.key_achievements) ? data.key_achievements.join("\n") : "",
        };

        // Save server baseline for unsaved changes detection
        initialServerData.current = {
          formData: serverFormData,
          mentorType: resolvedMentorType,
          primaryDiscipline: disciplineVal,
          countryCode: parsedPhone.countryCode,
          phoneNumber: parsedPhone.number,
        };

        // Determine whether profile is complete or if this is first-time onboarding
        const isComplete = Boolean(
          data.is_profile_complete ||
          (data.Firstname && data.lastname && (data.contact_number || data.phone) && data.about && (data.institution || data.organization))
        );
        const forceNeedProfile = searchParams.get("needProfile") === "true";
        const firstTime = !isComplete || forceNeedProfile;
        setIsFirstTime(firstTime);
        setIsEditing(firstTime); // First-time users start in edit mode; existing saved users start in view mode!

        // Check if there is an unsaved draft in sessionStorage from a page reload
        const savedDraft = sessionStorage.getItem("mentor_profile_draft");
        if (savedDraft) {
          try {
            const parsedDraft = JSON.parse(savedDraft);
            if (parsedDraft && parsedDraft.formData) {
              setFormData(parsedDraft.formData);
              if (parsedDraft.mentorType && !isLocked) setMentorType(parsedDraft.mentorType);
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
        setFormData(serverFormData);
        setCountryCode(parsedPhone.countryCode);
        setPhoneNumber(parsedPhone.number);

        if (data.profilePhoto || data.avatar_url) {
          setImagePreview(data.profilePhoto || data.avatar_url);
        }
      }
    } catch (err) {
      console.error("Failed to load mentor profile:", err);
      toast.error("Could not load mentor profile details.");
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
      mentorType !== initialServerData.current.mentorType ||
      primaryDiscipline !== initialServerData.current.primaryDiscipline ||
      countryCode !== initialServerData.current.countryCode ||
      phoneNumber !== initialServerData.current.phoneNumber)
  );

  // Hook handles beforeunload (browser refresh/close), link clicks, and browser back/forward
  const { showModal, confirmLeave, cancelLeave } = useUnsavedChanges(isDirty, () => {
    sessionStorage.removeItem("mentor_profile_draft");
  });

  const handleDiscard = () => {
    sessionStorage.removeItem("mentor_profile_draft");
    if (initialServerData.current) {
      setFormData(initialServerData.current.formData);
      setMentorType(initialServerData.current.mentorType);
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

  // Client validation for all mandatory fields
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
    if (!formData.about.trim()) newErrors.about = "Executive bio / mentorship background is mandatory.";
    if (formData.about.length > 5000) newErrors.about = "Executive bio cannot exceed 5,000 characters.";
    if (formData.publications && formData.publications.length > 3000) {
      newErrors.publications = "Publications cannot exceed 3,000 characters.";
    }
    if (formData.key_achievements && formData.key_achievements.length > 3000) {
      newErrors.key_achievements = "Key achievements cannot exceed 3,000 characters.";
    }
    if (!formData.years_of_experience) newErrors.years_of_experience = "Total experience is mandatory.";
    if (!formData.areas_of_expertise || formData.areas_of_expertise.length === 0) {
      newErrors.areas_of_expertise = "Please add at least one area of expertise.";
    }

    if (mentorType === "faculty") {
      if (!formData.institution.trim()) newErrors.institution = "Academic institution name is mandatory.";
      if (!formData.department.trim()) newErrors.department = "Department is mandatory.";
      if (!formData.designation.trim()) newErrors.designation = "Academic designation is mandatory.";
      if (!formData.highest_qualification.trim()) newErrors.highest_qualification = "Highest qualification is mandatory.";
    } else {
      if (!formData.organization.trim()) newErrors.organization = "Company / Organization name is mandatory.";
      if (!formData.industry_sector.trim()) newErrors.industry_sector = "Industry sector is mandatory.";
      if (!formData.designation.trim()) newErrors.designation = "Corporate designation is mandatory.";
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
        mentor_type: mentorType,
        primary_discipline: primaryDiscipline,
        profilePhoto: photoBase64,
        avatar_url: photoBase64,
        display_name: fullName,
        role: mentorType === "faculty" ? "faculty" : "industry_expert",
        mentor_role: mentorType,
        is_profile_complete: true,
      };

      // 1. Save to IAM Mentor endpoint
      await updateMyMentorProfile(payload).catch((err) => {
        console.warn("IAM mentor save notice:", err);
      });

      // 2. Sync to Event Management backend
      await StudentProfileService.updateProfile(payload).catch((err) => {
        console.warn("Event management mentor sync notice:", err);
      });

      // Lock mentor track permanently after successful initial save
      setIsMentorTypeLocked(true);

      // Clear draft on successful save & update baseline
      sessionStorage.removeItem("mentor_profile_draft");
      initialServerData.current = {
        formData: { ...formData, contact_number: combinedPhone, profilePhoto: photoBase64 },
        mentorType,
        primaryDiscipline,
        countryCode,
        phoneNumber,
      };

      const returnTo = searchParams.get("returnTo");
      if (isFirstTime) {
        toast.success(
          mentorType === "faculty"
            ? "Faculty Mentor profile saved! Redirecting to dashboard..."
            : "Industry Mentor profile saved! Redirecting to dashboard..."
        );
        setIsFirstTime(false);
        setIsEditing(false);
        setTimeout(() => {
          navigate(returnTo ? decodeURIComponent(returnTo) : "/mentor-dashboard", { replace: true });
        }, 800);
        return;
      }

      setIsEditing(false);
      toast.success(
        mentorType === "faculty"
          ? "Faculty Mentor profile updated successfully!"
          : "Industry Mentor profile updated successfully!"
      );
    } catch (err) {
      console.error("Save mentor profile error:", err);
      toast.error("Failed to save mentor profile. Please verify your details.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <ProfilePageSkeleton />;
  }

  // Active suggestions filtered by chosen discipline
  const activeDepartments = primaryDiscipline && DEPARTMENTS_BY_DISCIPLINE[primaryDiscipline]
    ? DEPARTMENTS_BY_DISCIPLINE[primaryDiscipline]
    : Object.values(DEPARTMENTS_BY_DISCIPLINE).flat();

  const activeExpertise = primaryDiscipline && SKILLS_BY_DISCIPLINE[primaryDiscipline]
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
        message="You have unsaved changes on your mentor profile. If you leave without saving, your edits will be discarded. Do you want to proceed?"
        confirmText="Discard & Leave"
        cancelText="Stay on Page"
      />

      {/* TIGHT, FULL-VIEWPORT CONTAINER REDUCING UNNECESSARY GAPS */}
      <div className="w-full px-2.5 sm:px-4 lg:px-5 py-2.5 space-y-3.5">

        {/* HEADER BAR & PERMANENT MENTOR ROLE CONTROLS */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[#EAF4EE] border border-[#A4C3B2] text-[#2D6A4F]">
                <Briefcase className="w-4 h-4" />
              </span>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#1B4332]">
                Mentor / Evaluator Profile
              </h1>
            </div>
            <p className="text-xs text-[#475569] mt-0.5">
              Manage your academic credentials or corporate background to mentor student innovators and evaluate project deliverables.
            </p>
          </div>

          {/* MENTOR ROLE CONTROLS (PERMANENTLY LOCKED ONCE SET) */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {isMentorTypeLocked ? (
              /* PERMANENT LOCKED ROLE BADGE */
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#EAF4EE] border border-[#A4C3B2] shadow-2xs">
                <Lock className="w-3.5 h-3.5 text-[#2D6A4F]" />
                <span className="text-xs font-bold text-[#1B4332]">
                  {mentorType === "faculty" ? "Faculty Mentor (Academic)" : "Industry Mentor (Corporate)"}
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#2D6A4F] bg-white border border-[#A4C3B2] px-1.5 py-0.5 rounded shadow-2xs">
                  Role Locked
                </span>
              </div>
            ) : (
              /* INITIAL ONBOARDING TOGGLE (BEFORE FIRST SAVE) */
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <div className="inline-flex p-1 bg-white border border-[#CBD5E1] rounded-xl shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setMentorType("faculty")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      mentorType === "faculty"
                        ? "bg-[#2D6A4F] text-white shadow-xs"
                        : "text-[#475569] hover:text-[#1B4332]"
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Faculty Mentor</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMentorType("industry")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      mentorType === "industry"
                        ? "bg-[#2D6A4F] text-white shadow-xs"
                        : "text-[#475569] hover:text-[#1B4332]"
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Industry Mentor</span>
                  </button>
                </div>
                <span className="text-[11px] text-[#2D6A4F] font-medium flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  Locked permanently upon saving
                </span>
              </div>
            )}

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
                  className="h-[38px] px-5 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold tracking-wider uppercase shadow-xs hover:shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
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
                      <Briefcase className="w-9 h-9 mb-1 opacity-80" />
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
                <p className="text-xs font-semibold text-[#2D6A4F] truncate">
                  {mentorType === "faculty"
                    ? formData.designation || "Faculty Mentor"
                    : formData.designation || "Industry Mentor"}
                </p>
                <p className="text-xs text-[#475569] truncate">
                  {mentorType === "faculty" ? formData.institution : formData.organization}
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

            {/* CONTACT & LOCATION DETAILS */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-2xs space-y-3.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#1B4332] pb-2 border-b border-slate-100 flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#2D6A4F]" />
                <span>Contact & Location</span>
              </h4>

              {/* EMAIL FIELD: AUTO-FETCHED AND LOCKED DIRECTLY ABOVE PHONE */}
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
                  {errors.state && <p className="text-[10px] text-red-500 font-medium">{errors.state}</p>}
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
                  {errors.city && <p className="text-[10px] text-red-500 font-medium">{errors.city}</p>}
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
                {errors.pincode && <p className="text-[11px] text-red-500 font-medium">{errors.pincode}</p>}
              </div>
            </div>

            {/* PROFESSIONAL & SOCIAL LINKS */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-2xs space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#1B4332] pb-2 border-b border-slate-100 flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-[#2D6A4F]" />
                <span>Professional Links</span>
              </h4>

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

              {mentorType === "faculty" && (
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-[#475569] uppercase">Google Scholar</label>
                  <div className="relative flex items-center">
                    <BookOpen className="w-3.5 h-3.5 absolute left-3 text-slate-400 pointer-events-none" />
                    <input
                      type="url"
                      name="links.googleScholar"
                      value={formData.links.googleScholar}
                      onChange={handleInputChange}
                      placeholder="Please enter your Google Scholar profile URL"
                      className="h-[36px] w-full pl-8 pr-3 text-xs text-[#1B4332] border border-[#E2E8F0] rounded-lg outline-none focus:border-[#2D6A4F]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ================================================================ */}
          {/* RIGHT COLUMN (lg:col-span-8 xl:col-span-9): Professional Form  */}
          {/* ================================================================ */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-4">

            {/* SECTION 1: PERSONAL IDENTITY */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-2xs space-y-3.5">
              <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                <span className="p-1.5 rounded-lg bg-[#EAF4EE] border border-[#A4C3B2] text-[#2D6A4F]">
                  <User className="w-4 h-4" />
                </span>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#1B4332]">
                  Mentor Identity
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
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  {errors.gender && <p className="text-[11px] text-red-500 font-medium">{errors.gender}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                    Total Professional Experience (Years)
                    <span className="text-red-500 font-black">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <Clock className="w-4 h-4 absolute left-3.5 text-slate-400 pointer-events-none" />
                    <input
                      type="number"
                      name="years_of_experience"
                      value={formData.years_of_experience}
                      onChange={handleInputChange}
                      placeholder="e.g. 10"
                      min={0}
                      max={60}
                      className={`h-[38px] w-full pl-10 pr-3 text-xs font-medium text-[#1B4332] bg-white border rounded-xl outline-none transition-all ${
                        errors.years_of_experience
                          ? "border-red-400 ring-1 ring-red-400"
                          : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                      }`}
                    />
                  </div>
                  {errors.years_of_experience && (
                    <p className="text-[11px] text-red-500 font-medium">{errors.years_of_experience}</p>
                  )}
                </div>
              </div>

              {/* EXECUTIVE BIO (MANDATORY) WITH 5000 CHAR LIMIT & COUNTER */}
              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                    Executive Bio & Mentorship Philosophy
                    <span className="text-red-500 font-black">*</span>
                  </label>
                  <span className="text-[10px] text-slate-400">{formData.about.length} / 500 characters</span>
                </div>
                <textarea
                  name="about"
                  rows={3}
                  value={formData.about}
                  onChange={handleInputChange}
                  maxLength={5000}
                  placeholder="Please enter your executive bio and mentorship philosophy..."
                  className={`w-full p-2.5 text-xs font-medium text-[#1B4332] bg-white border rounded-xl outline-none transition-all ${
                    errors.about
                      ? "border-red-400 ring-1 ring-red-400"
                      : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                  }`}
                />
                {errors.about && <p className="text-[11px] text-red-500 font-medium">{errors.about}</p>}
              </div>
            </div>

            {/* SECTION 2: TRACK-BASED CREDENTIALS (FACULTY VS INDUSTRY) */}
            {mentorType === "faculty" ? (
              /* ============================================================ */
              /* FACULTY MENTOR CREDENTIALS CARD                              */
              /* ============================================================ */
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-2xs space-y-4">
                <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                  <span className="p-1.5 rounded-lg bg-[#EAF4EE] border border-[#A4C3B2] text-[#2D6A4F]">
                    <GraduationCap className="w-4 h-4" />
                  </span>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#1B4332]">
                    Academic Affiliation & Credentials
                  </h3>
                </div>

                {/* ACADEMIC INSTITUTION FIELD */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                      Academic Institution / University
                      <span className="text-red-500 font-black">*</span>
                    </label>
                    <span className="text-[10px] text-slate-400">Direct input</span>
                  </div>
                  <div className="relative flex items-center">
                    <Building className="w-4 h-4 absolute left-3.5 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      name="institution"
                      value={formData.institution}
                      onChange={handleInputChange}
                      placeholder="Please enter your academic institution or university name"
                      className={`h-[38px] w-full pl-10 pr-3 text-xs font-medium text-[#1B4332] bg-white border rounded-xl outline-none transition-all ${
                        errors.institution
                          ? "border-red-400 ring-1 ring-red-400"
                          : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                      }`}
                    />
                  </div>
                  {errors.institution && (
                    <p className="text-[11px] text-red-500 font-medium">{errors.institution}</p>
                  )}
                </div>

                {/* PRIMARY DISCIPLINE BROUGHT DOWN INTO FIELDS WITH CUSTOM TAG ENTRY */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <SingleTagSelect
                    id="primaryDiscipline"
                    label="Primary Discipline / Field"
                    value={primaryDiscipline}
                    onChange={(val) => setPrimaryDiscipline(val)}
                    suggestions={PRIMARY_DISCIPLINES}
                    placeholder="Select or type custom & press Enter..."
                    icon={BookOpen}
                    required
                    disabled={!isEditing}
                  />

                  <SingleTagSelect
                    id="department"
                    label="Academic Department"
                    value={formData.department}
                    onChange={(val) => setFormData((prev) => ({ ...prev, department: val }))}
                    suggestions={activeDepartments}
                    placeholder="Select or type custom & press Enter..."
                    icon={Layers}
                    required
                    disabled={!isEditing}
                    error={errors.department}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <SingleTagSelect
                    id="designation"
                    label="Academic Designation"
                    value={formData.designation}
                    onChange={(val) => setFormData((prev) => ({ ...prev, designation: val }))}
                    suggestions={FACULTY_DESIGNATIONS}
                    placeholder="e.g. Professor, Dean, HOD"
                    icon={Award}
                    required
                    disabled={!isEditing}
                    error={errors.designation}
                  />

                  <SingleTagSelect
                    id="highest_qualification"
                    label="Highest Qualification"
                    value={formData.highest_qualification}
                    onChange={(val) => setFormData((prev) => ({ ...prev, highest_qualification: val }))}
                    suggestions={HIGHEST_QUALIFICATIONS}
                    placeholder="e.g. Ph.D. / Doctorate, Master's"
                    icon={GraduationCap}
                    required
                    disabled={!isEditing}
                    error={errors.highest_qualification}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase">
                    Faculty / Employee ID
                  </label>
                  <input
                    type="text"
                    name="emp_id"
                    value={formData.emp_id}
                    onChange={handleInputChange}
                    maxLength={30}
                    placeholder="Please enter your faculty or employee ID"
                    className="h-[38px] w-full px-3 text-xs font-medium text-[#1B4332] bg-white border border-[#E2E8F0] rounded-xl outline-none focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20 transition-all"
                  />
                </div>

                {/* PUBLICATIONS WITH 3000 CHAR LIMIT & COUNTER */}
                <div className="space-y-1 pt-0.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase">
                      Notable Publications / Patents / Grants
                    </label>
                    <span className="text-[10px] text-slate-400">{formData.publications.length} / 300 characters</span>
                  </div>
                  <textarea
                    name="publications"
                    rows={3}
                    value={formData.publications}
                    onChange={handleInputChange}
                    maxLength={3000}
                    placeholder="Please list peer-reviewed publications, authored textbooks, journal articles, or patents..."
                    className="w-full p-2.5 text-xs font-medium text-[#1B4332] bg-white border border-[#E2E8F0] rounded-xl outline-none focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20 transition-all"
                  />
                  {errors.publications && (
                    <p className="text-[11px] text-red-500 font-medium">{errors.publications}</p>
                  )}
                </div>
              </div>
            ) : (
              /* ============================================================ */
              /* INDUSTRY MENTOR CREDENTIALS CARD                             */
              /* ============================================================ */
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-2xs space-y-4">
                <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                  <span className="p-1.5 rounded-lg bg-[#EAF4EE] border border-[#A4C3B2] text-[#2D6A4F]">
                    <Briefcase className="w-4 h-4" />
                  </span>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#1B4332]">
                    Industry & Corporate Experience
                  </h3>
                </div>

                {/* COMPANY / ORGANIZATION FIELD */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                      Company / Organization / Firm
                      <span className="text-red-500 font-black">*</span>
                    </label>
                    <span className="text-[10px] text-slate-400">Direct input</span>
                  </div>
                  <div className="relative flex items-center">
                    <Building2 className="w-4 h-4 absolute left-3.5 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      name="organization"
                      value={formData.organization}
                      onChange={handleInputChange}
                      placeholder="Please enter your company or organization name"
                      className={`h-[38px] w-full pl-10 pr-3 text-xs font-medium text-[#1B4332] bg-white border rounded-xl outline-none transition-all ${
                        errors.organization
                          ? "border-red-400 ring-1 ring-red-400"
                          : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                      }`}
                    />
                  </div>
                  {errors.organization && (
                    <p className="text-[11px] text-red-500 font-medium">{errors.organization}</p>
                  )}
                </div>

                {/* INDUSTRY DOMAIN BROUGHT DOWN INTO FIELDS WITH CUSTOM TAG SUPPORT */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <SingleTagSelect
                    id="primaryDiscipline"
                    label="Industry Domain"
                    value={primaryDiscipline}
                    onChange={(val) => setPrimaryDiscipline(val)}
                    suggestions={PRIMARY_DISCIPLINES}
                    placeholder="Select domain or type custom & press Enter..."
                    icon={Globe}
                    required
                    disabled={!isEditing}
                  />

                  <SingleTagSelect
                    id="industry_sector"
                    label="Industry Sector"
                    value={formData.industry_sector}
                    onChange={(val) => setFormData((prev) => ({ ...prev, industry_sector: val }))}
                    suggestions={INDUSTRY_SECTORS}
                    placeholder="Select sector or type custom & press Enter..."
                    icon={Layers}
                    required
                    disabled={!isEditing}
                    error={errors.industry_sector}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase flex items-center gap-1">
                      Corporate Designation
                      <span className="text-red-500 font-black">*</span>
                    </label>
                    <input
                      type="text"
                      name="designation"
                      value={formData.designation}
                      onChange={handleInputChange}
                      placeholder="Please enter your corporate designation"
                      className={`h-[38px] w-full px-3 text-xs font-medium text-[#1B4332] bg-white border rounded-xl outline-none transition-all ${
                        errors.designation
                          ? "border-red-400 ring-1 ring-red-400"
                          : "border-[#E2E8F0] focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20"
                      }`}
                    />
                    {errors.designation && (
                      <p className="text-[11px] text-red-500 font-medium">{errors.designation}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase">
                      Company Location / Base
                    </label>
                    <input
                      type="text"
                      name="company_location"
                      value={formData.company_location}
                      onChange={handleInputChange}
                      placeholder="Please enter company location or base"
                      className="h-[38px] w-full px-3 text-xs font-medium text-[#1B4332] bg-white border border-[#E2E8F0] rounded-xl outline-none focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase">
                    Entrepreneurship / Startup Background
                  </label>
                  <select
                    name="entrpreneurhsip_exp"
                    value={formData.entrpreneurhsip_exp}
                    onChange={handleInputChange}
                    className="h-[38px] w-full px-3 text-xs font-medium text-[#1B4332] bg-white border border-[#E2E8F0] rounded-xl outline-none cursor-pointer focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20 transition-all"
                  >
                    <option value="">Select Experience</option>
                    <option value="Self-Startup Founder">Self-Startup Founder</option>
                    <option value="Early-Stage Core Employee">Early-Stage Core Employee</option>
                    <option value="Angel Investor / Advisor">Angel Investor / Advisor</option>
                    <option value="Corporate Intrapreneur">Corporate Intrapreneur</option>
                    <option value="None">None</option>
                  </select>
                </div>

                {/* KEY ACHIEVEMENTS WITH 3000 CHAR LIMIT & COUNTER */}
                <div className="space-y-1 pt-0.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold tracking-wider text-[#334155] uppercase">
                      Key Achievements & Career Milestones
                    </label>
                    <span className="text-[10px] text-slate-400">{formData.key_achievements.length} / 300 characters</span>
                  </div>
                  <textarea
                    name="key_achievements"
                    rows={3}
                    value={formData.key_achievements}
                    onChange={handleInputChange}
                    maxLength={3000}
                    placeholder="Please highlight major corporate turnarounds, product launches, patents, scaling milestones, or speaking engagements..."
                    className="w-full p-2.5 text-xs font-medium text-[#1B4332] bg-white border border-[#E2E8F0] rounded-xl outline-none focus:border-[#2D6A4F] focus:ring-1 focus:ring-[#2D6A4F]/20 transition-all"
                  />
                  {errors.key_achievements && (
                    <p className="text-[11px] text-red-500 font-medium">{errors.key_achievements}</p>
                  )}
                </div>
              </div>
            )}

            {/* SECTION 3: EXPERTISE & MENTORSHIP AREAS */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-2xs space-y-4">
              <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                <span className="p-1.5 rounded-lg bg-[#EAF4EE] border border-[#A4C3B2] text-[#2D6A4F]">
                  <Award className="w-4 h-4" />
                </span>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#1B4332]">
                  Advisory & Mentorship Domains
                </h3>
              </div>

              <MultiTagSelect
                id="areas_of_expertise"
                label="Core Areas of Expertise"
                values={formData.areas_of_expertise}
                onChange={(vals) => setFormData((prev) => ({ ...prev, areas_of_expertise: vals }))}
                suggestions={activeExpertise}
                placeholder="Type custom expertise & press Enter..."
                required
                disabled={!isEditing}
                error={errors.areas_of_expertise}
              />

              <MultiTagSelect
                id="mentorship_areas"
                label="Mentorship Focus & Guidance Topics"
                values={formData.mentorship_areas}
                onChange={(vals) => setFormData((prev) => ({ ...prev, mentorship_areas: vals }))}
                suggestions={MENTORSHIP_AREAS_SUGGESTIONS}
                placeholder="e.g. Architecture Review, Pitch Deck, Go-To-Market..."
                disabled={!isEditing}
              />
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

export default MentorAdvisorProfile;
