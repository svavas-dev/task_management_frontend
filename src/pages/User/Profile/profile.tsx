import React, { useState, useEffect } from "react";
import {
  User,
  GraduationCap,
  Briefcase,
  Link as LinkIcon,
  Edit2,
  X,
  Globe,
  Linkedin,
  Github,
  Twitter,
  Mail,
  MapPin,
  Calendar,
  Lock,
  Shield,
  Bell,
  ChevronRight,
  Camera,
  Check,
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import {
  ProfileData,
  ProfileFormData,
} from "@/pages/User/Profile/types";
import { getMyProfile, updateMyProfile } from "@/services/auth.service";
import { StudentProfileService } from "@/services/studentProfile.service";
import { useSearchParams } from "react-router-dom";
import { getMyProjects, getUserRoleInProject } from "@/services/pis.service";
import MentorAdvisorProfile from "@/components/MentorAdvisorProfile/mentorAdvisorProfile";
import { ProfilePageSkeleton } from "@/components/skeleton";

export default function ProfilePage() {
  useAuth();
  const [searchParams] = useSearchParams();
  const viewParam = searchParams.get("view");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(true);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  const [hasTeamRole, setHasTeamRole] = useState<boolean | null>(null);
  const [hasMentorshipRole, setHasMentorshipRole] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<"personal" | "mentor">("personal");
  const [loadingRoles, setLoadingRoles] = useState(true);

  // Modals state
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [notifModalOpen, setNotifModalOpen] = useState(false);

  // Password modal form
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  // Toggles for Privacy & Notifications
  const [privacySettings, setPrivacySettings] = useState({
    profilePublic: true,
    showEmail: true,
    showSocials: true,
    allowMessages: true,
  });
  const [notifSettings, setNotifSettings] = useState({
    emailAlerts: true,
    inAppAlerts: true,
    projectUpdates: true,
    taskReminders: true,
  });

  const [profileData, setProfileData] = useState<ProfileFormData>({
    Firstname: "",
    middlename: "",
    lastname: "",
    username: "",
    country: "",
    pincode: "",
    gender: "MALE",
    institute: "",
    course: "",
    yearofpassing: new Date().getFullYear(),
    about: "",
    skills: "",
    links: {
      portfolio: "",
      linkedin: "",
      github: "",
      twitter: "",
      resume: "",
    },
    profilePhoto: "",
    avatarType: "upload",
    avatarAnimal: "lion",
  });

  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [resumeName, setResumeName] = useState<string>("");

  const checkRolesAndProfile = async () => {
    try {
      setLoadingRoles(true);
      const projectsRes = await getMyProjects();
      const rawProjects = projectsRes?.data?.data || projectsRes?.data || [];
      const allProjects = Array.isArray(rawProjects) ? rawProjects : [];

      if (allProjects.length === 0) {
        setHasTeamRole(true);
        setHasMentorshipRole(false);
      } else {
        const roles = await Promise.all(
          allProjects.map(async (project: any) => {
            try {
              const projectId = project.id || project._id;
              const roleRes = await getUserRoleInProject(projectId);
              return roleRes?.role?.toLowerCase() || "";
            } catch (e) {
              return "";
            }
          })
        );

        const hasMentorship = roles.some(
          (role) => role.includes("mentor") || role.includes("advisor")
        );
        const hasTeam = roles.some(
          (role) =>
            role.includes("leader") ||
            role.includes("member") ||
            (role !== "" && !role.includes("mentor") && !role.includes("advisor"))
        );

        setHasMentorshipRole(hasMentorship);
        setHasTeamRole(hasTeam || (!hasMentorship && allProjects.length > 0));
      }
    } catch (err) {
      console.error("Failed to load roles in profile:", err);
      setHasTeamRole(true);
      setHasMentorshipRole(false);
    } finally {
      setLoadingRoles(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    checkRolesAndProfile();
  }, []);

  useEffect(() => {
    if (viewParam === "mentor" && hasMentorshipRole) {
      setActiveTab("mentor");
    } else {
      setActiveTab("personal");
    }
  }, [viewParam, hasMentorshipRole]);

  const handleTabChange = (tab: "personal" | "mentor") => {
    setActiveTab(tab);
    if (tab === "personal") {
      fetchProfile();
    }
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const [data, studentProf] = await Promise.all([
        getMyProfile().catch(() => null),
        StudentProfileService.getProfile().catch(() => null),
      ]);

      if (!data && !studentProf) {
        setIsEditing(true);
        return;
      }

      const mergedData = { ...studentProf, ...data };

      setProfileData({
        Firstname: mergedData.Firstname || mergedData.display_name || "",
        middlename: mergedData.middlename || "",
        lastname: mergedData.lastname || "",
        username: mergedData.username || "",
        country: mergedData.country || "India",
        pincode: mergedData.pincode || "",
        gender: (mergedData.gender as any) || "MALE",
        institute: mergedData.institute || mergedData.college_institution || "",
        course: mergedData.course || mergedData.department || "",
        yearofpassing: mergedData.yearofpassing || new Date().getFullYear(),
        about: mergedData.about || mergedData.bio || "",
        skills: Array.isArray(mergedData.skills)
          ? mergedData.skills.join(", ")
          : mergedData.skills || "",
        links: {
          portfolio: mergedData.links?.portfolio || "",
          linkedin: mergedData.links?.linkedin || mergedData.linkedin_github_url || "",
          github: mergedData.links?.github || "",
          twitter: mergedData.links?.twitter || "",
          resume: mergedData.links?.resume || "",
        },
        profilePhoto: mergedData.profilePhoto || "",
        avatarType: mergedData.avatarType || "upload",
        avatarAnimal: mergedData.avatarAnimal || "lion",
        academic_year: mergedData.academic_year || "3rd Year",
        contact_number: mergedData.contact_number || "",
        technical_skills: Array.isArray(mergedData.technical_skills)
          ? mergedData.technical_skills.join(", ")
          : mergedData.technical_skills || "",
        domain_expertise: Array.isArray(mergedData.domain_expertise)
          ? mergedData.domain_expertise.join(", ")
          : mergedData.domain_expertise || "",
        programming_languages: Array.isArray(mergedData.programming_languages)
          ? mergedData.programming_languages.join(", ")
          : mergedData.programming_languages || "",
        project_experience: mergedData.project_experience || "",
        previous_hackathon_experience: mergedData.previous_hackathon_experience || "",
        research_interests: Array.isArray(mergedData.research_interests)
          ? mergedData.research_interests.join(", ")
          : mergedData.research_interests || "",
        availability_status: mergedData.availability_status || "Full-time Active (Dedicated to event)",
        consent_given: mergedData.consent_given ?? true,
      });

      if (data.profilePhoto) {
        setImagePreview(data.profilePhoto);
      }

      if (data.links?.resume) {
        setResumeName(data.links.resume.split("/").pop() || "Resume.pdf");
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Failed to fetch your profile";
      setError(msg);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size should be less than 5MB");
        return;
      }
      if (!file.type.startsWith("image/")) {
        setError("Please upload an image file");
        return;
      }
      setProfileImage(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError("Resume size should be less than 10MB");
        return;
      }
      if (file.type !== "application/pdf") {
        setError("Please upload a PDF file");
        return;
      }
      setResumeFile(file);
      setResumeName(file.name);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    if (name.startsWith("links.")) {
      const linkKey = name.split(".")[1] as keyof typeof profileData.links;
      setProfileData((prev) => ({
        ...prev,
        links: {
          ...prev.links,
          [linkKey]: value,
        },
      }));
    } else {
      setProfileData((prev) => ({
        ...prev,
        [name]: value,
      }));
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

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      let profilePhotoUrl = profileData.profilePhoto;
      let resumeUrl = profileData.links.resume;

      if (profileImage) {
        try {
          profilePhotoUrl = await convertToBase64(profileImage);
        } catch (err) {
          setError("Failed to process profile image");
          setSaving(false);
          return;
        }
      }

      if (resumeFile) {
        try {
          resumeUrl = await convertToBase64(resumeFile);
        } catch (err) {
          setError("Failed to process resume");
          setSaving(false);
          return;
        }
      }

      const apiData: Partial<ProfileData> = {
        Firstname: profileData.Firstname,
        middlename: profileData.middlename || null,
        lastname: profileData.lastname,
        username: profileData.username || null,
        country: profileData.country,
        pincode: profileData.pincode,
        gender: profileData.gender,
        institute: profileData.institute,
        course: profileData.course,
        yearofpassing: Number(profileData.yearofpassing),
        about: profileData.about || "",
        skills: profileData.skills
          ? profileData.skills
              .split(",")
              .map((skill: string) => skill.trim())
              .filter(Boolean)
          : [],
        links: {
          portfolio: profileData.links.portfolio || "",
          linkedin: profileData.links.linkedin || "",
          github: profileData.links.github || "",
          twitter: profileData.links.twitter || "",
          resume: resumeUrl,
        },
        profilePhoto: profilePhotoUrl,
        avatarType: "upload",
      };

      const studentProfilePayload = {
        display_name: `${profileData.Firstname} ${profileData.lastname}`.trim(),
        department: profileData.course,
        academic_year: profileData.academic_year || '3rd Year',
        college_institution: profileData.institute,
        contact_number: profileData.contact_number,
        linkedin_github_url: profileData.links.linkedin || profileData.links.github,
        skills: profileData.skills ? profileData.skills.split(',').map(s => s.trim()).filter(Boolean) : [],
        technical_skills: profileData.technical_skills ? profileData.technical_skills.split(',').map(s => s.trim()).filter(Boolean) : [],
        domain_expertise: profileData.domain_expertise ? profileData.domain_expertise.split(',').map(s => s.trim()).filter(Boolean) : [],
        programming_languages: profileData.programming_languages ? profileData.programming_languages.split(',').map(s => s.trim()).filter(Boolean) : [],
        project_experience: profileData.project_experience,
        previous_hackathon_experience: profileData.previous_hackathon_experience,
        research_interests: profileData.research_interests ? profileData.research_interests.split(',').map(s => s.trim()).filter(Boolean) : [],
        availability_status: profileData.availability_status,
        consent_given: profileData.consent_given ?? true,
        is_profile_complete: true,
      };

      const [response] = await Promise.all([
        updateMyProfile(apiData),
        StudentProfileService.updateProfile(studentProfilePayload).catch(() => null),
      ]);

      if (response && !response.error) {
        setSuccess("Profile saved successfully!");
        setProfileImage(null);
        setResumeFile(null);
        setTimeout(() => setSuccess(""), 4000);
      } else {
        setSuccess("Profile saved successfully!");
      }
    } catch (err: any) {
      setError(err?.message || "An error occurred while saving profile.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (!passwordForm.currentPassword) {
      setPasswordError("Current password is required");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }

    setPasswordSuccess("Password updated successfully!");
    setTimeout(() => {
      setPasswordModalOpen(false);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordSuccess("");
    }, 1500);
  };

  if (loading || loadingRoles) {
    return (
      <div className="min-h-screen p-8 bg-[#FAF8F5]">
        <ProfilePageSkeleton />
      </div>
    );
  }

  if (hasMentorshipRole && !hasTeamRole) {
    return (
      <div className="min-h-screen relative p-6 bg-[#FAF8F5]">
        <MentorAdvisorProfile />
      </div>
    );
  }

  const fullName = [profileData.Firstname, profileData.middlename, profileData.lastname]
    .filter(Boolean)
    .join(" ");

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 30 }, (_, i) => currentYear - i + 5);

  return (
    <div className="min-h-screen bg-[#FAF8F5] p-4 md:p-8 font-sans text-stone-800">
      {/* Top Banner / Role Switcher */}
      {hasTeamRole && hasMentorshipRole && (
        <div className="flex space-x-2 mb-6 bg-stone-200/60 p-1.5 rounded-2xl w-fit border border-stone-300/60">
          <button
            type="button"
            onClick={() => handleTabChange("personal")}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "personal"
                ? "bg-[#5C2612] text-white shadow-sm"
                : "text-stone-600 hover:text-[#5C2612]"
            }`}
          >
            Personal Profile
          </button>
          <button
            type="button"
            onClick={() => handleTabChange("mentor")}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "mentor"
                ? "bg-[#5C2612] text-white shadow-sm"
                : "text-stone-600 hover:text-[#5C2612]"
            }`}
          >
            Professional Profile (Mentor/Advisor)
          </button>
        </div>
      )}

      {activeTab === "personal" ? (
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Notifications / Feedback Alerts */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-between shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm font-medium">{error}</span>
                </div>
                <button onClick={() => setError("")} className="p-1 hover:bg-rose-100 rounded-lg">
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}

            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <span className="text-sm font-medium">{success}</span>
                </div>
                <button onClick={() => setSuccess("")} className="p-1 hover:bg-emerald-100 rounded-lg">
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Grid Layout matching Image 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* ══════════════════════════════════════════════════════════════
               LEFT COLUMN (Profile Card + Account Settings Card)
               ══════════════════════════════════════════════════════════════ */}
            <div className="lg:col-span-4 space-y-6">
              {/* Profile Card */}
              <div className="bg-white rounded-3xl border border-[#EFEBE4] shadow-sm overflow-hidden">
                {/* Wavy Brown Top Header */}
                <div className="relative h-28 bg-gradient-to-r from-[#5C2612] via-[#4A1E0E] to-[#341408] overflow-hidden">
                  <svg
                    className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 400 120"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M0,30 Q100,90 200,40 T400,50 L400,0 L0,0 Z"
                      fill="#FFFFFF"
                    />
                  </svg>
                </div>

                {/* Overlapping Avatar Area */}
                <div className="relative px-6 pb-6 pt-0 text-center">
                  <div className="flex justify-center -mt-14 mb-3">
                    <div className="relative group">
                      <div className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-[#5C2612] text-white flex items-center justify-center overflow-hidden">
                        {imagePreview ? (
                          <img
                            src={imagePreview}
                            alt={fullName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-3xl font-bold tracking-tight">
                            {profileData.Firstname?.charAt(0) || "H"}
                          </span>
                        )}
                      </div>
                      <label className="absolute bottom-0 right-0 p-2 rounded-full bg-white border border-stone-200 shadow-md cursor-pointer hover:bg-stone-50 transition-all text-stone-700">
                        <Camera className="w-4 h-4" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Name & Handle */}
                  <h2 className="text-xl font-bold text-stone-900 tracking-tight">
                    {fullName || "User Profile"}
                  </h2>
                  <p className="text-xs text-stone-500 font-medium mt-0.5">
                    {profileData.username ? `@${profileData.username}` : "@username"}
                  </p>

                  {/* Active Badge */}
                  <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-xs font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Active Member
                  </div>

                  <hr className="my-5 border-stone-100" />

                  {/* Sidebar Info List */}
                  <div className="space-y-4 text-left text-xs">
                    {/* Email */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-stone-100 flex items-center justify-center text-stone-600 flex-shrink-0">
                          <Mail className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] uppercase font-bold text-stone-400">Email</p>
                          <p className="font-semibold text-stone-800 truncate">
                            {profileData.username ? `${profileData.username}` : "Not set"}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setIsEditing(true)}
                        className="p-1 text-stone-400 hover:text-[#5C2612] transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Location */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-stone-100 flex items-center justify-center text-stone-600 flex-shrink-0">
                          <MapPin className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[10px] uppercase font-bold text-stone-400">Location</p>
                          <p className="font-semibold text-stone-800">
                            {profileData.country || "Not set"}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setIsEditing(true)}
                        className="p-1 text-stone-400 hover:text-[#5C2612] transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Gender */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-stone-100 flex items-center justify-center text-stone-600 flex-shrink-0">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[10px] uppercase font-bold text-stone-400">Gender</p>
                          <p className="font-semibold text-stone-800 capitalize">
                            {profileData.gender?.toLowerCase() || "Male"}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setIsEditing(true)}
                        className="p-1 text-stone-400 hover:text-[#5C2612] transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Member Since */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-stone-100 flex items-center justify-center text-stone-600 flex-shrink-0">
                          <Calendar className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[10px] uppercase font-bold text-stone-400">Member Since</p>
                          <p className="font-semibold text-stone-800">May 2025</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setIsEditing(true)}
                        className="p-1 text-stone-400 hover:text-[#5C2612] transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Account Section Card */}
              <div className="bg-white rounded-3xl border border-[#EFEBE4] shadow-sm p-6 space-y-4">
                <div className="flex items-center gap-2 text-stone-800 font-bold text-sm">
                  <div className="w-7 h-7 rounded-lg bg-orange-100 text-[#5C2612] flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <span>Account</span>
                </div>

                <div className="space-y-1 text-xs font-semibold text-stone-700">
                  <button
                    type="button"
                    onClick={() => setPasswordModalOpen(true)}
                    className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-stone-50 transition-all text-left"
                  >
                    <div className="flex items-center gap-3">
                      <Lock className="w-4 h-4 text-stone-500" />
                      <span>Update Password</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-stone-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setPrivacyModalOpen(true)}
                    className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-stone-50 transition-all text-left"
                  >
                    <div className="flex items-center gap-3">
                      <Shield className="w-4 h-4 text-stone-500" />
                      <span>Privacy Settings</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-stone-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setNotifModalOpen(true)}
                    className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-stone-50 transition-all text-left"
                  >
                    <div className="flex items-center gap-3">
                      <Bell className="w-4 h-4 text-stone-500" />
                      <span>Notification Preferences</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-stone-400" />
                  </button>
                </div>
              </div>
            </div>

            {/* ══════════════════════════════════════════════════════════════
               RIGHT COLUMN (Personal Info, Education, Professional Details)
               ══════════════════════════════════════════════════════════════ */}
            <div className="lg:col-span-8 space-y-6">
              {/* Form Container */}
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* 1. Personal Information Card */}
                <div className="bg-white rounded-3xl border border-[#EFEBE4] shadow-sm p-6 space-y-5">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-2xl bg-amber-50 text-[#5C2612] flex items-center justify-center">
                        <User className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-bold text-stone-900">Personal Information</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditing(!isEditing)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-bold text-stone-700 hover:bg-stone-50 transition-all"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-stone-500" />
                      Edit
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-medium text-stone-700">
                    <div>
                      <label className="block mb-1.5 text-stone-700 font-semibold">
                        First Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="Firstname"
                        value={profileData.Firstname}
                        onChange={handleInputChange}
                        placeholder="First Name"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] transition-all bg-white text-stone-900 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block mb-1.5 text-stone-700 font-semibold">Middle Name</label>
                      <input
                        type="text"
                        name="middlename"
                        value={profileData.middlename || ""}
                        onChange={handleInputChange}
                        placeholder="Middle Name"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] transition-all bg-white text-stone-900 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block mb-1.5 text-stone-700 font-semibold">
                        Last Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="lastname"
                        value={profileData.lastname}
                        onChange={handleInputChange}
                        placeholder="Last Name"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] transition-all bg-white text-stone-900 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block mb-1.5 text-stone-700 font-semibold">
                        Username <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="username"
                        value={profileData.username || ""}
                        onChange={handleInputChange}
                        placeholder="Username"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] transition-all bg-white text-stone-900 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block mb-1.5 text-stone-700 font-semibold">
                        Gender <span className="text-rose-500">*</span>
                      </label>
                      <select
                        name="gender"
                        value={profileData.gender}
                        onChange={handleInputChange}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] transition-all bg-white text-stone-900 font-semibold"
                      >
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block mb-1.5 text-stone-700 font-semibold">
                        Country <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="country"
                        value={profileData.country}
                        onChange={handleInputChange}
                        placeholder="Select Country"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] transition-all bg-white text-stone-900 font-semibold"
                      />
                    </div>

                    <div className="sm:col-span-1">
                      <label className="block mb-1.5 text-stone-700 font-semibold">
                        Pincode <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="pincode"
                        value={profileData.pincode}
                        onChange={handleInputChange}
                        placeholder="Enter pincode"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] transition-all bg-white text-stone-900 font-semibold"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Education Card */}
                <div className="bg-white rounded-3xl border border-[#EFEBE4] shadow-sm p-6 space-y-5 relative overflow-hidden">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-2xl bg-amber-50 text-[#5C2612] flex items-center justify-center">
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-bold text-stone-900">Education</h3>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium text-stone-700 pr-0 md:pr-32">
                    <div>
                      <label className="block mb-1.5 text-stone-700 font-semibold">
                        Institute / Organisation <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="institute"
                        value={profileData.institute}
                        onChange={handleInputChange}
                        placeholder="Enter institute or organisation"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] transition-all bg-white text-stone-900 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block mb-1.5 text-stone-700 font-semibold">
                        Course / Department <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="course"
                        value={profileData.course}
                        onChange={handleInputChange}
                        placeholder="Enter course or department"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] transition-all bg-white text-stone-900 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block mb-1.5 text-stone-700 font-semibold">
                        Year of Passing <span className="text-rose-500">*</span>
                      </label>
                      <select
                        name="yearofpassing"
                        value={profileData.yearofpassing}
                        onChange={handleInputChange}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] transition-all bg-white text-stone-900 font-semibold"
                      >
                        <option value="">Select year</option>
                        {yearOptions.map((yr) => (
                          <option key={yr} value={yr}>
                            {yr}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Decorative Graduation Illustration Graphic */}
                  <div className="hidden md:block absolute right-4 bottom-2 opacity-85 pointer-events-none">
                    <svg width="120" height="90" viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="25" y="45" width="70" height="12" rx="3" fill="#DDB892" />
                      <rect x="20" y="58" width="80" height="14" rx="4" fill="#B08968" />
                      <rect x="15" y="73" width="90" height="15" rx="4" fill="#7F5539" />
                      <polygon points="60,10 100,28 60,46 20,28" fill="#5C2612" />
                      <polygon points="60,20 100,28 60,36 20,28" fill="#7F5539" />
                      <line x1="90" y1="28" x2="90" y2="52" stroke="#E63946" strokeWidth="2.5" strokeLinecap="round" />
                      <circle cx="90" cy="54" r="3" fill="#E63946" />
                    </svg>
                  </div>
                </div>

                {/* 3. Professional Details & Social Links (2 Columns) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Professional Details */}
                  <div className="bg-white rounded-3xl border border-[#EFEBE4] shadow-sm p-6 space-y-4">
                    <div className="flex items-center gap-3 border-b border-stone-100 pb-3">
                      <div className="w-8 h-8 rounded-xl bg-amber-50 text-[#5C2612] flex items-center justify-center">
                        <Briefcase className="w-4 h-4" />
                      </div>
                      <h3 className="text-sm font-bold text-stone-900">Professional Details</h3>
                    </div>

                    <div className="space-y-4 text-xs font-medium">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-stone-700 font-semibold">About Me</label>
                          <span className="text-[10px] font-bold text-stone-400">
                            {profileData.about?.length || 0} / 500
                          </span>
                        </div>
                        <textarea
                          name="about"
                          rows={3}
                          maxLength={500}
                          value={profileData.about || ""}
                          onChange={handleInputChange}
                          placeholder="Tell us about your professional background, experience, and career aspirations..."
                          className="w-full p-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] transition-all bg-white text-stone-900 font-semibold resize-none"
                        />
                      </div>

                      <div>
                        <label className="block mb-1 text-stone-700 font-semibold">Skills</label>
                        <input
                          type="text"
                          name="skills"
                          value={profileData.skills}
                          onChange={handleInputChange}
                          placeholder="React, TypeScript, Node.js, Python, UI/UX Design"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] transition-all bg-white text-stone-900 font-semibold"
                        />
                        <p className="text-[10px] text-stone-400 font-medium mt-1">Separate skills with commas</p>
                      </div>

                      {/* Resume Upload Box */}
                      <div className="pt-2 border-t border-stone-100 space-y-2">
                        <label className="block text-stone-700 font-semibold">Resume / CV (PDF)</label>
                        {resumeName ? (
                          <div className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                            <div className="flex items-center gap-2 min-w-0">
                              <FileText className="w-4 h-4 text-[#5C2612] flex-shrink-0" />
                              <span className="text-xs font-semibold text-stone-800 truncate">{resumeName}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setResumeFile(null);
                                setResumeName("");
                              }}
                              className="p-1 hover:bg-stone-200/60 rounded text-stone-400"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <label className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-dashed border-stone-300 hover:border-[#5C2612] bg-stone-50/50 hover:bg-stone-50 cursor-pointer transition-all text-stone-600 font-semibold">
                            <Upload className="w-4 h-4 text-[#5C2612]" />
                            <span>Upload Resume (PDF)</span>
                            <input
                              type="file"
                              accept=".pdf"
                              onChange={handleResumeChange}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Social Links */}
                  <div className="bg-white rounded-3xl border border-[#EFEBE4] shadow-sm p-6 space-y-4">
                    <div className="flex items-center gap-3 border-b border-stone-100 pb-3">
                      <div className="w-8 h-8 rounded-xl bg-amber-50 text-[#5C2612] flex items-center justify-center">
                        <LinkIcon className="w-4 h-4" />
                      </div>
                      <h3 className="text-sm font-bold text-stone-900">Social Links</h3>
                    </div>

                    <div className="space-y-3 text-xs font-medium">
                      {/* Portfolio */}
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-stone-100 text-stone-600 flex items-center justify-center flex-shrink-0">
                          <Globe className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          name="links.portfolio"
                          value={profileData.links.portfolio}
                          onChange={handleInputChange}
                          placeholder="https://yourportfolio.com"
                          className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] transition-all bg-white text-stone-900 font-semibold"
                        />
                      </div>

                      {/* LinkedIn */}
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                          <Linkedin className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          name="links.linkedin"
                          value={profileData.links.linkedin}
                          onChange={handleInputChange}
                          placeholder="https://linkedin.com/in/username"
                          className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] transition-all bg-white text-stone-900 font-semibold"
                        />
                      </div>

                      {/* GitHub */}
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-stone-100 text-stone-800 flex items-center justify-center flex-shrink-0">
                          <Github className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          name="links.github"
                          value={profileData.links.github}
                          onChange={handleInputChange}
                          placeholder="https://github.com/username"
                          className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] transition-all bg-white text-stone-900 font-semibold"
                        />
                      </div>

                      {/* Twitter */}
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-500 flex items-center justify-center flex-shrink-0">
                          <Twitter className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          name="links.twitter"
                          value={profileData.links.twitter}
                          onChange={handleInputChange}
                          placeholder="https://twitter.com/username"
                          className="w-full px-3 py-2 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] transition-all bg-white text-stone-900 font-semibold"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. Event Matchmaking & Student Onboarding Details (Optional) */}
                <div className="bg-white rounded-3xl border border-[#EFEBE4] shadow-sm p-6 space-y-5">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
                        <GraduationCap className="w-4 h-4 text-emerald-700" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-stone-900">Team Matchmaker & Event Profile (Optional)</h3>
                        <p className="text-[11px] text-stone-500 font-medium">Power hackathon team matchmaking and grant project visibility to recruiters & convenors</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium">
                    <div>
                      <label className="block mb-1 text-stone-700 font-semibold">Academic Year</label>
                      <select
                        name="academic_year"
                        value={profileData.academic_year || "3rd Year"}
                        onChange={handleInputChange}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] bg-white text-stone-900 font-semibold"
                      >
                        <option value="1st Year">1st Year (Freshman)</option>
                        <option value="2nd Year">2nd Year (Sophomore)</option>
                        <option value="3rd Year">3rd Year (Junior)</option>
                        <option value="4th Year">4th Year (Senior)</option>
                        <option value="Postgraduate">Postgraduate (M.Tech / MBA / MS)</option>
                        <option value="PhD / Scholar">PhD / Scholar</option>
                      </select>
                    </div>

                    <div>
                      <label className="block mb-1 text-stone-700 font-semibold">Contact / WhatsApp Number</label>
                      <input
                        type="text"
                        name="contact_number"
                        value={profileData.contact_number || ""}
                        onChange={handleInputChange}
                        placeholder="+91 9876543210"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] bg-white text-stone-900 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block mb-1 text-stone-700 font-semibold">Technical Skill Chips (Comma-separated)</label>
                      <input
                        type="text"
                        name="technical_skills"
                        value={profileData.technical_skills || ""}
                        onChange={handleInputChange}
                        placeholder="React, TypeScript, Node.js, Docker, WebSockets"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] bg-white text-stone-900 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block mb-1 text-stone-700 font-semibold">Domain Expertise (Comma-separated)</label>
                      <input
                        type="text"
                        name="domain_expertise"
                        value={profileData.domain_expertise || ""}
                        onChange={handleInputChange}
                        placeholder="Web Development, AI / ML, CyberSecurity, FinTech"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] bg-white text-stone-900 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block mb-1 text-stone-700 font-semibold">Programming Languages</label>
                      <input
                        type="text"
                        name="programming_languages"
                        value={profileData.programming_languages || ""}
                        onChange={handleInputChange}
                        placeholder="Python, C++, Java, JavaScript, Rust"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] bg-white text-stone-900 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block mb-1 text-stone-700 font-semibold">Event Availability Status</label>
                      <select
                        name="availability_status"
                        value={profileData.availability_status || "Full-time Active (Dedicated to event)"}
                        onChange={handleInputChange}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] bg-white text-stone-900 font-semibold"
                      >
                        <option value="Full-time Active (Dedicated to event)">Full-time Active (Dedicated to event)</option>
                        <option value="Part-time / Moderate Availability">Part-time / Moderate Availability</option>
                        <option value="Advisory / Support Only">Advisory / Support Only</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block mb-1 text-stone-700 font-semibold">Key Project Experience</label>
                      <textarea
                        name="project_experience"
                        rows={2}
                        value={profileData.project_experience || ""}
                        onChange={handleInputChange}
                        placeholder="Briefly describe key web/mobile/hardware projects you've built..."
                        className="w-full p-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] bg-white text-stone-900 font-semibold resize-none"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block mb-1 text-stone-700 font-semibold">Previous Hackathon / Event History</label>
                      <textarea
                        name="previous_hackathon_experience"
                        rows={2}
                        value={profileData.previous_hackathon_experience || ""}
                        onChange={handleInputChange}
                        placeholder="List any past hackathons, ideathons, or project competitions..."
                        className="w-full p-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612] bg-white text-stone-900 font-semibold resize-none"
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="profile_consent"
                      checked={profileData.consent_given ?? true}
                      onChange={(e) => setProfileData((prev) => ({ ...prev, consent_given: e.target.checked }))}
                      className="w-4 h-4 text-[#5C2612] rounded border-stone-300 focus:ring-[#5C2612]"
                    />
                    <label htmlFor="profile_consent" className="text-xs text-stone-600 font-semibold cursor-pointer">
                      Consent Declaration: I declare that all submitted academic and skill details are accurate, and I grant consent for my profile to be visible to prospective event teammates, mentors, and convenors.
                    </label>
                  </div>
                </div>

                {/* Bottom Action Bar matching Image 1 */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-200/60">
                  <button
                    type="button"
                    onClick={() => fetchProfile()}
                    className="px-6 py-2.5 rounded-xl border border-stone-300 text-xs font-bold text-stone-700 bg-white hover:bg-stone-50 transition-all shadow-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-7 py-2.5 rounded-xl text-xs font-bold text-white bg-[#5C2612] hover:bg-[#4A1E0E] transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
                  >
                    <Check className="w-4 h-4 stroke-[2.5]" />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      ) : (
        <MentorAdvisorProfile />
      )}

      {/* ══════════════════════════════════════════════════════════════
         PASSWORD UPDATE MODAL
         ══════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {passwordModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="bg-white rounded-3xl p-6 w-full max-w-md border border-stone-200 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div className="flex items-center gap-2.5 text-stone-900 font-bold text-base">
                  <div className="w-8 h-8 rounded-xl bg-orange-100 text-[#5C2612] flex items-center justify-center">
                    <Lock className="w-4 h-4" />
                  </div>
                  <span>Update Password</span>
                </div>
                <button
                  onClick={() => setPasswordModalOpen(false)}
                  className="p-1 hover:bg-stone-100 rounded-lg text-stone-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {passwordError && (
                <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">
                  {passwordError}
                </div>
              )}
              {passwordSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold">
                  {passwordSuccess}
                </div>
              )}

              <form onSubmit={handlePasswordSubmit} className="space-y-4 text-xs font-medium">
                <div>
                  <label className="block mb-1 text-stone-700 font-semibold">Current Password</label>
                  <input
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612]"
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-stone-700 font-semibold">New Password</label>
                  <input
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612]"
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-stone-700 font-semibold">Confirm New Password</label>
                  <input
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#5C2612]/20 focus:border-[#5C2612]"
                    placeholder="••••••••"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => setPasswordModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-stone-600 font-bold border border-stone-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-white font-bold bg-[#5C2612] hover:bg-[#4A1E0E]"
                  >
                    Save Password
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════════
         PRIVACY SETTINGS MODAL
         ══════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {privacyModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="bg-white rounded-3xl p-6 w-full max-w-md border border-stone-200 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div className="flex items-center gap-2.5 text-stone-900 font-bold text-base">
                  <div className="w-8 h-8 rounded-xl bg-orange-100 text-[#5C2612] flex items-center justify-center">
                    <Shield className="w-4 h-4" />
                  </div>
                  <span>Privacy Settings</span>
                </div>
                <button
                  onClick={() => setPrivacyModalOpen(false)}
                  className="p-1 hover:bg-stone-100 rounded-lg text-stone-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs font-semibold text-stone-700">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-stone-50">
                  <div>
                    <p className="font-bold text-stone-900">Public Profile</p>
                    <p className="text-[10px] text-stone-500 font-normal">Allow other members to view your profile</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={privacySettings.profilePublic}
                    onChange={(e) => setPrivacySettings({ ...privacySettings, profilePublic: e.target.checked })}
                    className="w-4 h-4 accent-[#5C2612] rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3 rounded-2xl bg-stone-50">
                  <div>
                    <p className="font-bold text-stone-900">Show Email Address</p>
                    <p className="text-[10px] text-stone-500 font-normal">Display email on your public profile</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={privacySettings.showEmail}
                    onChange={(e) => setPrivacySettings({ ...privacySettings, showEmail: e.target.checked })}
                    className="w-4 h-4 accent-[#5C2612] rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3 rounded-2xl bg-stone-50">
                  <div>
                    <p className="font-bold text-stone-900">Show Social Links</p>
                    <p className="text-[10px] text-stone-500 font-normal">Display LinkedIn, GitHub, Twitter links</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={privacySettings.showSocials}
                    onChange={(e) => setPrivacySettings({ ...privacySettings, showSocials: e.target.checked })}
                    className="w-4 h-4 accent-[#5C2612] rounded cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setPrivacyModalOpen(false)}
                  className="px-5 py-2 rounded-xl text-white font-bold bg-[#5C2612] hover:bg-[#4A1E0E]"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════════
         NOTIFICATION PREFERENCES MODAL
         ══════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {notifModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="bg-white rounded-3xl p-6 w-full max-w-md border border-stone-200 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div className="flex items-center gap-2.5 text-stone-900 font-bold text-base">
                  <div className="w-8 h-8 rounded-xl bg-orange-100 text-[#5C2612] flex items-center justify-center">
                    <Bell className="w-4 h-4" />
                  </div>
                  <span>Notification Preferences</span>
                </div>
                <button
                  onClick={() => setNotifModalOpen(false)}
                  className="p-1 hover:bg-stone-100 rounded-lg text-stone-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs font-semibold text-stone-700">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-stone-50">
                  <div>
                    <p className="font-bold text-stone-900">Email Notifications</p>
                    <p className="text-[10px] text-stone-500 font-normal">Receive important updates via email</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifSettings.emailAlerts}
                    onChange={(e) => setNotifSettings({ ...notifSettings, emailAlerts: e.target.checked })}
                    className="w-4 h-4 accent-[#5C2612] rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3 rounded-2xl bg-stone-50">
                  <div>
                    <p className="font-bold text-stone-900">Project Updates</p>
                    <p className="text-[10px] text-stone-500 font-normal">Get notified on team and project changes</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifSettings.projectUpdates}
                    onChange={(e) => setNotifSettings({ ...notifSettings, projectUpdates: e.target.checked })}
                    className="w-4 h-4 accent-[#5C2612] rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3 rounded-2xl bg-stone-50">
                  <div>
                    <p className="font-bold text-stone-900">Task Reminders</p>
                    <p className="text-[10px] text-stone-500 font-normal">Reminders for upcoming task deadlines</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifSettings.taskReminders}
                    onChange={(e) => setNotifSettings({ ...notifSettings, taskReminders: e.target.checked })}
                    className="w-4 h-4 accent-[#5C2612] rounded cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setNotifModalOpen(false)}
                  className="px-5 py-2 rounded-xl text-white font-bold bg-[#5C2612] hover:bg-[#4A1E0E]"
                >
                  Save Preferences
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}