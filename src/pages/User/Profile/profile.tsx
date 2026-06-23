import React, { useState, useEffect } from "react";
import {
  Save,
  User,
  GraduationCap,
  Link as LinkIcon,
  Edit2,
  X,
  Globe,
  Linkedin,
  Github,
  Twitter,
  Upload,
  FileText,
  MapPin,
  Calendar,
} from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import {
  ProfileData,
  ProfileFormData,
  GenderType,
} from "@/pages/User/Profile/types";
import { getMyProfile, updateMyProfile } from "@/services/auth.service";
import { useSearchParams } from "react-router-dom";
import { getMyProjects, getUserRoleInProject } from "@/services/pis.service";
import MentorAdvisorProfile from "@/components/MentorAdvisorProfile/mentorAdvisorProfile";
import { ProfilePageSkeleton } from "@/components/skeleton";

const ProfilePage: React.FC = () => {
  useAuth();
  const [searchParams] = useSearchParams();
  const viewParam = searchParams.get("view");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  const [hasTeamRole, setHasTeamRole] = useState<boolean | null>(null);
  const [hasMentorshipRole, setHasMentorshipRole] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<"personal" | "mentor">("personal");
  const [loadingRoles, setLoadingRoles] = useState(true);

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
          role => role.includes("mentor") || role.includes("advisor")
        );
        const hasTeam = roles.some(
          role => role.includes("leader") || role.includes("member") || (role !== "" && !role.includes("mentor") && !role.includes("advisor"))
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

      const data = await getMyProfile();

      if (!data) {
        setIsEditing(true);
        return;
      }

      setProfileData({
        Firstname: data.Firstname || "",
        middlename: data.middlename || "",
        lastname: data.lastname || "",
        username: data.username || "",
        country: data.country || "",
        pincode: data.pincode || "",
        gender: data.gender || "MALE",
        institute: data.institute || "",
        course: data.course || "",
        yearofpassing: data.yearofpassing || new Date().getFullYear(),
        about: data.about || "",
        skills: Array.isArray(data.skills) ? data.skills.join(", ") : data.skills || "",
        links: {
          portfolio: data.links?.portfolio || "",
          linkedin: data.links?.linkedin || "",
          github: data.links?.github || "",
          twitter: data.links?.twitter || "",
          resume: data.links?.resume || "",
        },
        profilePhoto: data.profilePhoto || "",
        avatarType: "upload",
        avatarAnimal: "lion",
      });

      if (data.profilePhoto) {
        setImagePreview(data.profilePhoto);
      }
      
      if (data.links?.resume) {
        setResumeName(data.links.resume.split('/').pop() || "Resume");
      }
    } catch (err) {
      setError("Failed to load profile.");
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

  const handleRemoveImage = () => {
    setProfileImage(null);
    setImagePreview("");
    setProfileData(prev => ({
      ...prev,
      profilePhoto: "",
    }));
  };

  const handleRemoveResume = () => {
    setResumeFile(null);
    setResumeName("");
    setProfileData(prev => ({
      ...prev,
      links: {
        ...prev.links,
        resume: "",
      },
    }));
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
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

  const validateForm = (): boolean => {
    const requiredFields: (keyof ProfileFormData)[] = [
      "Firstname",
      "lastname",
      "country",
      "pincode",
      "institute",
      "course",
      "yearofpassing",
    ];

    for (const field of requiredFields) {
      if (!profileData[field]) {
        setError(`${field} is required`);
        return false;
      }
    }

    if (profileData.pincode && !/^\d{6}$/.test(profileData.pincode)) {
      setError("Pincode must be 6 digits");
      return false;
    }

    if (profileData.yearofpassing) {
      const currentYear = new Date().getFullYear();
      if (
        profileData.yearofpassing < 1900 ||
        profileData.yearofpassing > currentYear + 10
      ) {
        setError("Year of passing is invalid");
        return false;
      }
    }

    const urlFields: (keyof typeof profileData.links)[] = ["portfolio", "linkedin", "github", "twitter"];
    for (const field of urlFields) {
      const url = profileData.links[field];
      if (url && !isValidUrl(url)) {
        setError(`Please enter a valid URL for ${field}`);
        return false;
      }
    }

    return true;
  };

  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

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
        yearofpassing: profileData.yearofpassing,
        about: profileData.about || "",
        skills: profileData.skills
          .split(",")
          .map((skill: string) => skill.trim())
          .filter((skill: string) => skill),
        links: {
          portfolio: profileData.links.portfolio || "",
          linkedin: profileData.links.linkedin || "",
          github: profileData.links.github || "",
          twitter: profileData.links.twitter || "",
          resume: resumeUrl,
        },
        profilePhoto: profilePhotoUrl,
        avatarType: "upload",
        avatarAnimal: undefined,
      };

      const response = await updateMyProfile(apiData);
      
      if (response && !response.error) {
        setSuccess("Profile saved successfully!");
        setIsEditing(false);
        setProfileImage(null);
        setResumeFile(null);
        await fetchProfile();
      } else {
        setError(response?.message || response?.error || "Failed to save profile");
      }
    } catch (err: any) {
      setError(err?.message || "An error occurred while saving. Please try again.");
      console.error("Error saving profile:", err);
    } finally {
      setSaving(false);
    }
  };

  const genderOptions: { value: GenderType; label: string }[] = [
    { value: "MALE", label: "Male" },
    { value: "FEMALE", label: "Female" },
    { value: "OTHER", label: "Other" },
  ];

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 50 }, (_, i) => currentYear - i + 5);

  // Colorful theme palette matching project member dashboard
  const colors = {
    primary: "#993300",
    primaryDark: "#662200",
    surface: "#FFFFFF",
    background: "#F9FAFB",
    border: "#E5E7EB",
    borderDark: "#D1D5DB",
    textPrimary: "#111827",
    textSecondary: "#4B5563",
    textTertiary: "#9CA3AF",
    inputBg: "#FFFFFF",
    inputBgDisabled: "#F3F4F6",
    accent: "#10B981",
    danger: "#EF4444",
  };


  if (loading || loadingRoles) {
    return (
      <div className="min-h-screen p-8 bg-[#F9FAFB]">
        <ProfilePageSkeleton />
      </div>
    );
  }

  // If they only have mentor/advisor role (no team role), show MentorAdvisorProfile directly
  if (hasMentorshipRole && !hasTeamRole) {
    return (
      <div className="min-h-screen relative p-6 bg-[#F9FAFB]">
        <MentorAdvisorProfile />
      </div>
    );
  }

  const fullName = [profileData.Firstname, profileData.middlename, profileData.lastname]
    .filter(Boolean)
    .join(" ");

  return (
    <div 
      className="min-h-screen relative bg-[#F9FAFB]"
    >
      {/* Subtle pattern overlay */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(${colors.primary}08 1px, transparent 1px)`,
          backgroundSize: '30px 30px',
          opacity: 0.2,
        }}
      />
      
      <div className="px-3 pt-3 pb-4 relative z-10">
        {/* Tab switcher shown only when user has both roles */}
         {hasTeamRole && hasMentorshipRole && (
          <div className="flex space-x-2 mb-8 bg-[#F3F4F6] p-1.5 rounded-xl border border-[#E5E7EB] w-fit">
            <button
              type="button"
              onClick={() => handleTabChange("personal")}
              className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === "personal"
                  ? "bg-[#993300] text-white shadow-sm"
                  : "text-[#6B7280] hover:bg-[#E5E7EB] hover:text-[#993300]"
              }`}
            >
              Personal Profile
            </button>
            <button
              type="button"
              onClick={() => handleTabChange("mentor")}
              className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === "mentor"
                  ? "bg-[#993300] text-white shadow-sm"
                  : "text-[#6B7280] hover:bg-[#E5E7EB] hover:text-[#993300]"
              }`}
            >
              Professional Profile (Mentor/Advisor)
            </button>
          </div>
        )}

        {activeTab === "personal" ? (
          <>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: colors.textPrimary }}>Profile Settings</h1>
            <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
              Manage your personal and professional information
            </p>
          </div>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="mt-4 sm:mt-0 flex items-center px-4 py-2 rounded-lg transition-all duration-200"
            style={{ 
              border: `1px solid ${colors.borderDark}`,
              color: colors.textSecondary,
              backgroundColor: colors.surface
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = colors.primary;
              e.currentTarget.style.color = colors.primary;
              e.currentTarget.style.backgroundColor = `${colors.primary}08`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = colors.borderDark;
              e.currentTarget.style.color = colors.textSecondary;
              e.currentTarget.style.backgroundColor = colors.surface;
            }}
            type="button"
          >
            <Edit2 className="w-4 h-4 mr-2" />
            {isEditing ? "Cancel" : "Edit Profile"}
          </button>
        </div>

        {/* Success/Error Messages */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-lg"
            style={{ backgroundColor: `${colors.danger}10`, border: `1px solid ${colors.danger}30` }}
          >
            <div className="flex items-center" style={{ color: colors.danger }}>
              <X className="w-5 h-5 mr-2" />
              <span>{error}</span>
            </div>
          </motion.div>
        )}

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-lg"
            style={{ backgroundColor: `${colors.accent}10`, border: `1px solid ${colors.accent}30` }}
          >
            <div className="flex items-center" style={{ color: colors.accent }}>
              <Save className="w-5 h-5 mr-2" />
              <span>{success}</span>
            </div>
          </motion.div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Profile Card */}
            <div className="lg:col-span-1 space-y-6">
              {/* Profile Card */}
              <div 
                className="rounded-xl shadow-sm overflow-hidden transition-all duration-200"
                style={{ 
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <div 
                  className="relative h-32"
                  style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)` }}
                ></div>
                <div className="relative px-6 pb-6">
                  <div className="flex justify-center -mt-12 mb-4">
                    <div className="relative">
                      <div 
                        className="w-24 h-24 rounded-full p-1 shadow-md"
                        style={{ backgroundColor: colors.surface }}
                      >
                        {imagePreview ? (
                          <img
                            src={imagePreview}
                            alt={fullName}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <div 
                            className="w-full h-full rounded-full flex items-center justify-center"
                            style={{ background: `linear-gradient(135deg, ${colors.primary}20, ${colors.primaryDark}10)` }}
                          >
                            <span className="text-3xl font-semibold" style={{ color: colors.primary }}>
                              {profileData.Firstname?.charAt(0) || "U"}
                            </span>
                          </div>
                        )}
                      </div>
                      {isEditing && (
                        <label 
                          className="absolute bottom-0 right-0 p-1.5 rounded-full shadow-md cursor-pointer transition-all duration-200"
                          style={{ 
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.borderDark}`,
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = colors.primary;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = colors.borderDark;
                          }}
                        >
                          <CameraIcon className="w-3.5 h-3.5" style={{ color: colors.textSecondary }} />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  <div className="text-center">
                    <h2 className="text-xl font-semibold" style={{ color: colors.textPrimary }}>{fullName || "Add your name"}</h2>
                    <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>@{profileData.username || "username"}</p>
                    {profileData.about && (
                      <p className="text-sm mt-3" style={{ color: colors.textSecondary }}>{profileData.about}</p>
                    )}
                  </div>

                  {isEditing && imagePreview && (
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="mt-3 text-xs w-full text-center transition-colors"
                      style={{ color: colors.danger }}
                      onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
                      onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                    >
                      Remove photo
                    </button>
                  )}
                </div>
              </div>

              {/* Contact Info Card */}
              <div 
                className="rounded-xl shadow-sm p-6 transition-all duration-200"
                style={{ 
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <h3 className="text-sm font-medium mb-4 flex items-center" style={{ color: colors.textPrimary }}>
                  <User className="w-4 h-4 mr-2" style={{ color: colors.primary }} />
                  Basic Information
                </h3>
                <div className="space-y-3">
                  <div className="flex items-start text-sm">
                    <MapPin className="w-4 h-4 mt-0.5 mr-2 flex-shrink-0" style={{ color: colors.textTertiary }} />
                    <span style={{ color: colors.textSecondary }}>
                      {profileData.country || "Country not set"}
                      {profileData.pincode && `, ${profileData.pincode}`}
                    </span>
                  </div>
                  <div className="flex items-start text-sm">
                    <Calendar className="w-4 h-4 mt-0.5 mr-2 flex-shrink-0" style={{ color: colors.textTertiary }} />
                    <span style={{ color: colors.textSecondary }}>
                      Gender: {genderOptions.find(g => g.value === profileData.gender)?.label || "Not set"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Resume Card */}
              <div 
                className="rounded-xl shadow-sm p-6 transition-all duration-200"
                style={{ 
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <h3 className="text-sm font-medium mb-4 flex items-center" style={{ color: colors.textPrimary }}>
                  <FileText className="w-4 h-4 mr-2" style={{ color: colors.primary }} />
                  Resume / CV
                </h3>
                {resumeName ? (
                  <div 
                    className="flex items-center justify-between p-3 rounded-lg"
                    style={{ 
                      backgroundColor: colors.inputBg,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <div className="flex items-center">
                      <FileText className="w-4 h-4 mr-2" style={{ color: colors.primary }} />
                      <span className="text-sm truncate" style={{ color: colors.textSecondary }}>{resumeName}</span>
                    </div>
                    {isEditing && (
                      <button
                        type="button"
                        onClick={handleRemoveResume}
                        className="p-1 transition-colors"
                        style={{ color: colors.danger }}
                        onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
                        onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ) : (
                  <p className="text-sm" style={{ color: colors.textTertiary }}>No resume uploaded</p>
                )}
                {isEditing && (
                  <div className="mt-4">
                    <label 
                      className="flex items-center justify-center w-full px-4 py-2 rounded-lg text-sm transition-all duration-200 cursor-pointer"
                      style={{ 
                        border: `1px solid ${colors.borderDark}`,
                        color: colors.textSecondary,
                        backgroundColor: colors.surface
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = colors.primary;
                        e.currentTarget.style.color = colors.primary;
                        e.currentTarget.style.backgroundColor = `${colors.primary}08`;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = colors.borderDark;
                        e.currentTarget.style.color = colors.textSecondary;
                        e.currentTarget.style.backgroundColor = colors.surface;
                      }}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Resume (PDF)
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={handleResumeChange}
                        className="hidden"
                      />
                    </label>
                    <p className="mt-2 text-xs" style={{ color: colors.textTertiary }}>Max 10MB. PDF only.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - Form Fields */}
            <div className="lg:col-span-2 space-y-6">
              {/* Personal Information */}
              <div 
                className="rounded-xl shadow-sm p-6 transition-all duration-200"
                style={{ 
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <h3 className="text-base font-medium mb-6 pb-2" style={{ color: colors.textPrimary, borderBottom: `1px solid ${colors.border}` }}>
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="Firstname"
                      value={profileData.Firstname}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 rounded-lg transition-all duration-200 focus:outline-none"
                      style={{ 
                        border: `1px solid ${isEditing ? colors.borderDark : colors.border}`,
                        backgroundColor: isEditing ? colors.inputBg : colors.inputBgDisabled,
                        color: colors.textPrimary,
                      }}
                      onFocus={(e) => {
                        if (isEditing) {
                          e.currentTarget.style.borderColor = colors.primary;
                          e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`;
                        }
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = colors.borderDark;
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                      Middle Name
                    </label>
                    <input
                      type="text"
                      name="middlename"
                      value={profileData.middlename || ""}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 rounded-lg transition-all duration-200 focus:outline-none"
                      style={{ 
                        border: `1px solid ${isEditing ? colors.borderDark : colors.border}`,
                        backgroundColor: isEditing ? colors.inputBg : colors.inputBgDisabled,
                        color: colors.textPrimary,
                      }}
                      onFocus={(e) => {
                        if (isEditing) {
                          e.currentTarget.style.borderColor = colors.primary;
                          e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`;
                        }
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = colors.borderDark;
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                      Last Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="lastname"
                      value={profileData.lastname}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 rounded-lg transition-all duration-200 focus:outline-none"
                      style={{ 
                        border: `1px solid ${isEditing ? colors.borderDark : colors.border}`,
                        backgroundColor: isEditing ? colors.inputBg : colors.inputBgDisabled,
                        color: colors.textPrimary,
                      }}
                      onFocus={(e) => {
                        if (isEditing) {
                          e.currentTarget.style.borderColor = colors.primary;
                          e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`;
                        }
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = colors.borderDark;
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                      Username
                    </label>
                    <input
                      type="text"
                      name="username"
                      value={profileData.username || ""}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 rounded-lg transition-all duration-200 focus:outline-none"
                      style={{ 
                        border: `1px solid ${isEditing ? colors.borderDark : colors.border}`,
                        backgroundColor: isEditing ? colors.inputBg : colors.inputBgDisabled,
                        color: colors.textPrimary,
                      }}
                      onFocus={(e) => {
                        if (isEditing) {
                          e.currentTarget.style.borderColor = colors.primary;
                          e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`;
                        }
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = colors.borderDark;
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="gender"
                      value={profileData.gender}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 rounded-lg transition-all duration-200 focus:outline-none"
                      style={{ 
                        border: `1px solid ${isEditing ? colors.borderDark : colors.border}`,
                        backgroundColor: isEditing ? colors.inputBg : colors.inputBgDisabled,
                        color: colors.textPrimary,
                      }}
                      onFocus={(e) => {
                        if (isEditing) {
                          e.currentTarget.style.borderColor = colors.primary;
                          e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`;
                        }
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = colors.borderDark;
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      {genderOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                      Country <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="country"
                      value={profileData.country}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 rounded-lg transition-all duration-200 focus:outline-none"
                      style={{ 
                        border: `1px solid ${isEditing ? colors.borderDark : colors.border}`,
                        backgroundColor: isEditing ? colors.inputBg : colors.inputBgDisabled,
                        color: colors.textPrimary,
                      }}
                      onFocus={(e) => {
                        if (isEditing) {
                          e.currentTarget.style.borderColor = colors.primary;
                          e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`;
                        }
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = colors.borderDark;
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                      Pincode <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="pincode"
                      value={profileData.pincode}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      maxLength={6}
                      className="w-full px-3 py-2 rounded-lg transition-all duration-200 focus:outline-none"
                      style={{ 
                        border: `1px solid ${isEditing ? colors.borderDark : colors.border}`,
                        backgroundColor: isEditing ? colors.inputBg : colors.inputBgDisabled,
                        color: colors.textPrimary,
                      }}
                      onFocus={(e) => {
                        if (isEditing) {
                          e.currentTarget.style.borderColor = colors.primary;
                          e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`;
                        }
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = colors.borderDark;
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Education Information */}
              <div 
                className="rounded-xl shadow-sm p-6 transition-all duration-200"
                style={{ 
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <h3 className="text-base font-medium mb-6 pb-2 flex items-center" style={{ color: colors.textPrimary, borderBottom: `1px solid ${colors.border}` }}>
                  <GraduationCap className="w-5 h-5 mr-2" style={{ color: colors.primary }} />
                  Education
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                      Institute / Organisation <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="institute"
                      value={profileData.institute}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 rounded-lg transition-all duration-200 focus:outline-none"
                      style={{ 
                        border: `1px solid ${isEditing ? colors.borderDark : colors.border}`,
                        backgroundColor: isEditing ? colors.inputBg : colors.inputBgDisabled,
                        color: colors.textPrimary,
                      }}
                      onFocus={(e) => {
                        if (isEditing) {
                          e.currentTarget.style.borderColor = colors.primary;
                          e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`;
                        }
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = colors.borderDark;
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                      Course / Department<span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="course"
                      value={profileData.course}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 rounded-lg transition-all duration-200 focus:outline-none"
                      style={{ 
                        border: `1px solid ${isEditing ? colors.borderDark : colors.border}`,
                        backgroundColor: isEditing ? colors.inputBg : colors.inputBgDisabled,
                        color: colors.textPrimary,
                      }}
                      onFocus={(e) => {
                        if (isEditing) {
                          e.currentTarget.style.borderColor = colors.primary;
                          e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`;
                        }
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = colors.borderDark;
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                      Year of Passing <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="yearofpassing"
                      value={profileData.yearofpassing}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 rounded-lg transition-all duration-200 focus:outline-none"
                      style={{ 
                        border: `1px solid ${isEditing ? colors.borderDark : colors.border}`,
                        backgroundColor: isEditing ? colors.inputBg : colors.inputBgDisabled,
                        color: colors.textPrimary,
                      }}
                      onFocus={(e) => {
                        if (isEditing) {
                          e.currentTarget.style.borderColor = colors.primary;
                          e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`;
                        }
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = colors.borderDark;
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      {yearOptions.map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* About & Skills */}
              <div 
                className="rounded-xl shadow-sm p-6 transition-all duration-200"
                style={{ 
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <h3 className="text-base font-medium mb-6 pb-2" style={{ color: colors.textPrimary, borderBottom: `1px solid ${colors.border}` }}>
                  Professional Details
                </h3>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                      About Me
                    </label>
                    <textarea
                      name="about"
                      value={profileData.about}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      rows={4}
                      placeholder="Tell us about your professional background, experience, and career aspirations..."
                      className="w-full px-3 py-2 rounded-lg transition-all duration-200 focus:outline-none resize-none"
                      style={{ 
                        border: `1px solid ${isEditing ? colors.borderDark : colors.border}`,
                        backgroundColor: isEditing ? colors.inputBg : colors.inputBgDisabled,
                        color: colors.textPrimary,
                      }}
                      onFocus={(e) => {
                        if (isEditing) {
                          e.currentTarget.style.borderColor = colors.primary;
                          e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`;
                        }
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = colors.borderDark;
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                      Skills
                    </label>
                    <input
                      type="text"
                      name="skills"
                      value={profileData.skills}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      placeholder="React, TypeScript, Node.js, Python, UI/UX Design"
                      className="w-full px-3 py-2 rounded-lg transition-all duration-200 focus:outline-none"
                      style={{ 
                        border: `1px solid ${isEditing ? colors.borderDark : colors.border}`,
                        backgroundColor: isEditing ? colors.inputBg : colors.inputBgDisabled,
                        color: colors.textPrimary,
                      }}
                      onFocus={(e) => {
                        if (isEditing) {
                          e.currentTarget.style.borderColor = colors.primary;
                          e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`;
                        }
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = colors.borderDark;
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                    <p className="mt-1 text-xs" style={{ color: colors.textTertiary }}>Separate skills with commas</p>
                    {profileData.skills && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {profileData.skills.split(",").map((skill: string, index: number) => {
                          const trimmedSkill = skill.trim();
                          const skillStyles = [
                            { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-100" },
                            { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-100" },
                            { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-100" },
                            { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-100" },
                            { bg: "bg-pink-50", text: "text-pink-700", border: "border-pink-100" },
                          ];
                          const style = skillStyles[index % skillStyles.length];
                          return trimmedSkill ? (
                            <span
                              key={index}
                              className={`px-2.5 py-1 rounded-md text-xs font-medium border ${style.bg} ${style.text} ${style.border}`}
                            >
                              {trimmedSkill}
                            </span>
                          ) : null;
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Social Links */}
              <div 
                className="rounded-xl shadow-sm p-6 transition-all duration-200"
                style={{ 
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <h3 className="text-base font-medium mb-6 pb-2 flex items-center" style={{ color: colors.textPrimary, borderBottom: `1px solid ${colors.border}` }}>
                  <LinkIcon className="w-5 h-5 mr-2" style={{ color: colors.primary }} />
                  Social Links
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="flex items-center text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                      <Globe className="w-4 h-4 mr-2" style={{ color: colors.textTertiary }} />
                      Portfolio
                    </label>
                    <input
                      type="url"
                      name="links.portfolio"
                      value={profileData.links.portfolio}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      placeholder="https://yourportfolio.com"
                      className="w-full px-3 py-2 rounded-lg transition-all duration-200 focus:outline-none"
                      style={{ 
                        border: `1px solid ${isEditing ? colors.borderDark : colors.border}`,
                        backgroundColor: isEditing ? colors.inputBg : colors.inputBgDisabled,
                        color: colors.textPrimary,
                      }}
                      onFocus={(e) => {
                        if (isEditing) {
                          e.currentTarget.style.borderColor = colors.primary;
                          e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`;
                        }
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = colors.borderDark;
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                      <Linkedin className="w-4 h-4 mr-2" style={{ color: colors.textTertiary }} />
                      LinkedIn
                    </label>
                    <input
                      type="url"
                      name="links.linkedin"
                      value={profileData.links.linkedin}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      placeholder="https://linkedin.com/in/username"
                      className="w-full px-3 py-2 rounded-lg transition-all duration-200 focus:outline-none"
                      style={{ 
                        border: `1px solid ${isEditing ? colors.borderDark : colors.border}`,
                        backgroundColor: isEditing ? colors.inputBg : colors.inputBgDisabled,
                        color: colors.textPrimary,
                      }}
                      onFocus={(e) => {
                        if (isEditing) {
                          e.currentTarget.style.borderColor = colors.primary;
                          e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`;
                        }
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = colors.borderDark;
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                      <Github className="w-4 h-4 mr-2" style={{ color: colors.textTertiary }} />
                      GitHub
                    </label>
                    <input
                      type="url"
                      name="links.github"
                      value={profileData.links.github}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      placeholder="https://github.com/username"
                      className="w-full px-3 py-2 rounded-lg transition-all duration-200 focus:outline-none"
                      style={{ 
                        border: `1px solid ${isEditing ? colors.borderDark : colors.border}`,
                        backgroundColor: isEditing ? colors.inputBg : colors.inputBgDisabled,
                        color: colors.textPrimary,
                      }}
                      onFocus={(e) => {
                        if (isEditing) {
                          e.currentTarget.style.borderColor = colors.primary;
                          e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`;
                        }
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = colors.borderDark;
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                      <Twitter className="w-4 h-4 mr-2" style={{ color: colors.textTertiary }} />
                      Twitter
                    </label>
                    <input
                      type="url"
                      name="links.twitter"
                      value={profileData.links.twitter}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      placeholder="https://twitter.com/username"
                      className="w-full px-3 py-2 rounded-lg transition-all duration-200 focus:outline-none"
                      style={{ 
                        border: `1px solid ${isEditing ? colors.borderDark : colors.border}`,
                        backgroundColor: isEditing ? colors.inputBg : colors.inputBgDisabled,
                        color: colors.textPrimary,
                      }}
                      onFocus={(e) => {
                        if (isEditing) {
                          e.currentTarget.style.borderColor = colors.primary;
                          e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`;
                        }
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = colors.borderDark;
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              {isEditing && (
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center px-6 py-2.5 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ 
                      background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
                      color: colors.surface,
                    }}
                    onMouseEnter={(e) => {
                      if (!saving) {
                        e.currentTarget.style.transform = 'translateY(-1px)';
                        e.currentTarget.style.boxShadow = `0 4px 12px ${colors.primary}40`;
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </form>
          </>
        ) : (
          <MentorAdvisorProfile />
        )}
      </div>
    </div>
  );
};

// Camera icon component
const CameraIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => (
  <svg className={className} style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

export default ProfilePage;