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
  Camera,
  FileText,
  Briefcase,
  PawPrint,
} from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import {
  ProfileData,
  ProfileFormData,
  GenderType,
} from "@/pages/User/Profile/types";
import { getMyProfile, updateMyProfile } from "@/services/auth.service";
import Animal from "react-animals";

const ProfilePage: React.FC = () => {
  useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const [showAnimalPicker, setShowAnimalPicker] = useState(false);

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
    avatarAnimal: "lion", // Default to lion
  });

  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [resumeName, setResumeName] = useState<string>("");

  // Generate consistent color from username
  const getUserColor = (username: string = ""): string => {
    const colors = ["#8B4513", "#D2691E", "#F4A460", "#A0522D", "#CD853F", "#B8860B", "#C19A6B", "#9C7C5B"];
    const hash = username.split("").reduce((a, b) => a + b.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  // Valid animal names from react-animals library
  const validAnimals = ["turtle", "meerkat", "wolf", "lion", "cat"]; // Added cat as ultimate fallback

  // Check if an animal is valid, otherwise return fallback
  const getValidAnimal = (animal: string): string => {
    if (validAnimals.includes(animal)) {
      return animal;
    }
    // Fallback to lion if not valid
    console.warn(`Animal '${animal}' not found, using 'lion' as fallback`);
    return "lion";
  };

  // Animal options - only the 4 you want
  const animalOptions = [
    { name: "lion", display: "Lion", emoji: "🦁" },
    { name: "wolf", display: "Wolf", emoji: "🐺" },
    { name: "meerkat", display: "Meerkat", emoji: "🦫" },
    { name: "turtle", display: "Turtle", emoji: "🐢" },
  ];

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyProfile();
      console.log("PROFILE API RETURNS:", data);

      if (!data) {
        setIsEditing(true);
        return;
      }

      // Determine avatar type from stored data
      const avatarType = data.avatarType || (data.profilePhoto && !data.profilePhoto.startsWith("animal:") ? "upload" : "animal");
      
      // Extract animal name if it's an animal avatar
      let avatarAnimal = "lion"; // Default fallback
      if (data.avatarAnimal) {
        avatarAnimal = getValidAnimal(data.avatarAnimal);
      } else if (data.profilePhoto?.startsWith("animal:")) {
        const storedAnimal = data.profilePhoto.replace("animal:", "");
        avatarAnimal = getValidAnimal(storedAnimal);
      }
      
      // Clean profilePhoto if it's an animal marker
      let profilePhoto = data.profilePhoto || "";
      if (profilePhoto.startsWith("animal:")) {
        profilePhoto = "";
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
        profilePhoto: profilePhoto,
        avatarType: avatarType,
        avatarAnimal: avatarAnimal,
      });

      if (data.profilePhoto && !data.profilePhoto.startsWith("animal:")) {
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
      // Switch to upload type when user uploads an image
      setProfileData(prev => ({ ...prev, avatarType: "upload" }));
      setShowAnimalPicker(false);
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

  const handleAnimalSelect = (animal: string) => {
    setProfileData(prev => ({
      ...prev,
      avatarType: "animal",
      avatarAnimal: animal,
      profilePhoto: "", // Clear any uploaded photo
    }));
    setProfileImage(null);
    setImagePreview("");
    setShowAnimalPicker(false);
  };

  const handleRemoveImage = () => {
    setProfileImage(null);
    setImagePreview("");
    setProfileData(prev => ({
      ...prev,
      profilePhoto: "",
      avatarType: "animal", // Default back to animal avatar
      avatarAnimal: prev.avatarAnimal || "lion",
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

    // Validate URLs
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

      // Handle profile image upload
      if (profileImage) {
        try {
          profilePhotoUrl = await convertToBase64(profileImage);
        } catch (err) {
          setError("Failed to process profile image");
          setSaving(false);
          return;
        }
      }

      // Handle resume upload
      if (resumeFile) {
        try {
          resumeUrl = await convertToBase64(resumeFile);
        } catch (err) {
          setError("Failed to process resume");
          setSaving(false);
          return;
        }
      }

      // For animal avatars, store a marker instead of base64
      if (profileData.avatarType === "animal") {
        profilePhotoUrl = `animal:${profileData.avatarAnimal}`;
      }

      // Convert form data to API format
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
        avatarType: profileData.avatarType,
        avatarAnimal: profileData.avatarAnimal,
      };

      // Call the API to update profile
      const response = await updateMyProfile(apiData);
      
      // Check if response is successful
      if (response && !response.error) {
        setSuccess("Profile saved successfully!");
        setIsEditing(false);

        // Reset file states
        setProfileImage(null);
        setResumeFile(null);

        // Refresh profile data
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#FFF9F0] to-[#FEF8EB] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#8B4513]/20 border-t-[#8B4513] rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-[#8B4513]">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFF9F0] to-[#FEF8EB]">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#2C1810]">Profile</h1>
            <p className="text-[#8B4513]/60">
              Manage your personal information
            </p>
          </div>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center px-4 py-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-lg hover:shadow-lg transition-all duration-200"
            type="button"
          >
            <Edit2 className="w-4 h-4 mr-2" />
            {isEditing ? "Cancel Editing" : "Edit Profile"}
          </button>
        </div>

        {/* Success/Error Messages */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg"
          >
            <div className="flex items-center text-red-700">
              <X className="w-5 h-5 mr-2" />
              <span>{error}</span>
            </div>
          </motion.div>
        )}

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg"
          >
            <div className="flex items-center text-green-700">
              <Save className="w-5 h-5 mr-2" />
              <span>{success}</span>
            </div>
          </motion.div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Profile Image & Basic Info */}
            <div className="lg:col-span-1 space-y-6">
              {/* Profile Image / Animal Avatar Section */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#EADBC8]/50">
                <h2 className="text-lg font-semibold text-[#2C1810] mb-4 flex items-center">
                  <Camera className="w-5 h-5 mr-2 text-[#8B4513]" />
                  Profile Avatar
                </h2>
                
                <div className="flex flex-col items-center">
                  {/* Avatar Display */}
                  <div className="relative mb-4">
                    <div className="w-40 h-40 rounded-full bg-gradient-to-br from-[#FAEBD7] to-[#F4A460]/30 flex items-center justify-center overflow-hidden border-4 border-white shadow-lg">
                      {profileData.avatarType === "upload" && imagePreview ? (
                        <img
                          src={imagePreview}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : profileData.avatarType === "animal" ? (
                        <Animal
                          name={profileData.avatarAnimal}
                          size="120px"
                          color={getUserColor(profileData.username || profileData.Firstname)}
                          circle
                        />
                      ) : (
                        <Animal
                          name="lion"
                          size="120px"
                          color={getUserColor(profileData.username || profileData.Firstname)}
                          circle
                        />
                      )}
                    </div>
                    
                    {isEditing && (
                      <div className="absolute bottom-2 right-2 flex space-x-2">
                        <label className="cursor-pointer p-2 bg-[#8B4513] text-white rounded-full hover:bg-[#D2691E] transition-colors">
                          <Upload className="w-4 h-4" />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="hidden"
                            aria-label="Upload profile image"
                          />
                        </label>
                        {profileData.avatarType === "upload" && imagePreview && (
                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                            aria-label="Remove profile image"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Upload Photo Button */}
                  {isEditing && (
                    <>
                      <label className="cursor-pointer px-4 py-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-lg hover:shadow-lg transition-all duration-200 mb-3 w-full text-center">
                        <Upload className="w-4 h-4 inline mr-2" />
                        Upload Photo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                      </label>

                      {/* Animal Avatar Toggle */}
                      <button
                        type="button"
                        onClick={() => setShowAnimalPicker(!showAnimalPicker)}
                        className="flex items-center px-4 py-2 bg-[#FAEBD7] text-[#8B4513] rounded-lg hover:bg-[#F4A460]/30 transition-all duration-200 w-full justify-center"
                      >
                        <PawPrint className="w-4 h-4 mr-2" />
                        Choose Animal Avatar
                      </button>
                    </>
                  )}

                  {/* Animal Picker Grid - Only 4 animals */}
                  {showAnimalPicker && isEditing && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 p-4 bg-[#FAEBD7]/30 rounded-lg w-full"
                    >
                      <h3 className="text-sm font-medium text-[#8B4513] mb-3 text-center">
                        Select your spirit animal
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        {animalOptions.map((animal) => (
                          <div
                            key={animal.name}
                            onClick={() => handleAnimalSelect(animal.name)}
                            className={`cursor-pointer hover:scale-110 transition-transform text-center p-3 rounded-lg ${
                              profileData.avatarAnimal === animal.name && profileData.avatarType === "animal"
                                ? "bg-[#8B4513]/20 border-2 border-[#8B4513]"
                                : "border-2 border-transparent hover:border-[#8B4513]/30"
                            }`}
                          >
                            <Animal
                              name={animal.name}
                              size="60px"
                              color={getUserColor(profileData.username || profileData.Firstname)}
                              circle
                            />
                            <p className="text-sm capitalize mt-2 text-[#2C1810] font-medium">
                              {animal.emoji} {animal.display}
                            </p>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  <p className="text-sm text-[#8B4513]/60 text-center mt-3">
                    Choose lion, wolf, meerkat, or turtle avatar
                  </p>
                </div>
              </div>

              {/* Resume Upload */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#EADBC8]/50">
                <h2 className="text-lg font-semibold text-[#2C1810] mb-4 flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-[#8B4513]" />
                  Resume
                </h2>
                <div className="flex flex-col items-center">
                  {resumeName ? (
                    <div className="w-full p-4 bg-[#FAEBD7]/30 rounded-lg mb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <FileText className="w-5 h-5 text-[#8B4513] mr-2" />
                          <span className="text-sm text-[#2C1810] truncate">
                            {resumeName}
                          </span>
                        </div>
                        {isEditing && (
                          <button
                            type="button"
                            onClick={handleRemoveResume}
                            className="p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                            aria-label="Remove resume"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="w-full mb-4 text-center text-[#8B4513]/60">
                      No resume uploaded
                    </div>
                  )}
                  {isEditing && (
                    <>
                      <label className="cursor-pointer w-full px-4 py-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-lg hover:shadow-lg transition-all duration-200 text-center">
                        <Upload className="w-4 h-4 inline mr-2" />
                        Upload Resume (PDF)
                        <input
                          type="file"
                          accept=".pdf"
                          onChange={handleResumeChange}
                          className="hidden"
                          aria-label="Upload resume"
                        />
                      </label>
                      <p className="mt-2 text-sm text-[#8B4513]/60">
                        Max 10MB. PDF format only.
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* About Section */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#EADBC8]/50">
                <h2 className="text-lg font-semibold text-[#2C1810] mb-4 flex items-center">
                  <User className="w-5 h-5 mr-2 text-[#8B4513]" />
                  Add your Bio
                </h2>
                <textarea
                  name="about"
                  value={profileData.about}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  placeholder="Tell us about yourself..."
                  className="w-full h-40 px-4 py-3 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810] resize-none"
                  aria-label="About me"
                />
              </div>
            </div>

            {/* Middle Column - Personal Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Personal Information */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#EADBC8]/50">
                <h2 className="text-lg font-semibold text-[#2C1810] mb-6 flex items-center">
                  <User className="w-5 h-5 mr-2 text-[#8B4513]" />
                  Personal Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="firstname" className="block text-sm font-medium text-[#8B4513] mb-2">
                      First Name *
                    </label>
                    <input
                      id="firstname"
                      type="text"
                      name="Firstname"
                      value={profileData.Firstname}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      required
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                  <div>
                    <label htmlFor="middlename" className="block text-sm font-medium text-[#8B4513] mb-2">
                      Middle Name
                    </label>
                    <input
                      id="middlename"
                      type="text"
                      name="middlename"
                      value={profileData.middlename || ""}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                  <div>
                    <label htmlFor="lastname" className="block text-sm font-medium text-[#8B4513] mb-2">
                      Last Name *
                    </label>
                    <input
                      id="lastname"
                      type="text"
                      name="lastname"
                      value={profileData.lastname}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      required
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                  <div>
                    <label htmlFor="username" className="block text-sm font-medium text-[#8B4513] mb-2">
                      Username
                    </label>
                    <input
                      id="username"
                      type="text"
                      name="username"
                      value={profileData.username || ""}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                  <div>
                    <label htmlFor="gender" className="block text-sm font-medium text-[#8B4513] mb-2">
                      Gender *
                    </label>
                    <select
                      id="gender"
                      name="gender"
                      value={profileData.gender}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      required
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    >
                      {genderOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="country" className="block text-sm font-medium text-[#8B4513] mb-2">
                      Country *
                    </label>
                    <input
                      id="country"
                      type="text"
                      name="country"
                      value={profileData.country}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      required
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                  <div>
                    <label htmlFor="pincode" className="block text-sm font-medium text-[#8B4513] mb-2">
                      Pincode *
                    </label>
                    <input
                      id="pincode"
                      type="text"
                      name="pincode"
                      value={profileData.pincode}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      required
                      pattern="\d{6}"
                      maxLength={6}
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                </div>
              </div>

              {/* Education Information */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#EADBC8]/50">
                <h2 className="text-lg font-semibold text-[#2C1810] mb-6 flex items-center">
                  <GraduationCap className="w-5 h-5 mr-2 text-[#8B4513]" />
                  Education Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="institute" className="block text-sm font-medium text-[#8B4513] mb-2">
                      Institute *
                    </label>
                    <input
                      id="institute"
                      type="text"
                      name="institute"
                      value={profileData.institute}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      required
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                  <div>
                    <label htmlFor="course" className="block text-sm font-medium text-[#8B4513] mb-2">
                      Course *
                    </label>
                    <input
                      id="course"
                      type="text"
                      name="course"
                      value={profileData.course}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      required
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                  <div>
                    <label htmlFor="yearofpassing" className="block text-sm font-medium text-[#8B4513] mb-2">
                      Year of Passing *
                    </label>
                    <select
                      id="yearofpassing"
                      name="yearofpassing"
                      value={profileData.yearofpassing}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      required
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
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

              {/* Skills */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#EADBC8]/50">
                <h2 className="text-lg font-semibold text-[#2C1810] mb-4 flex items-center">
                  <Briefcase className="w-5 h-5 mr-2 text-[#8B4513]" />
                  Skills
                </h2>
                <div>
                  <label htmlFor="skills" className="block text-sm font-medium text-[#8B4513] mb-2">
                    Enter your skills (comma separated)
                  </label>
                  <input
                    id="skills"
                    type="text"
                    name="skills"
                    value={profileData.skills}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    placeholder="e.g., JavaScript, React, Node.js, UI/UX Design"
                    className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                  />
                  <p className="mt-2 text-sm text-[#8B4513]/60">
                    Separate skills with commas. Example: JavaScript, Python, Design
                  </p>
                </div>
                {profileData.skills && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {profileData.skills.split(",").map((skill: string, index: number) => {
                      const trimmedSkill = skill.trim();
                      return trimmedSkill ? (
                        <span
                          key={index}
                          className="px-3 py-1 bg-gradient-to-r from-[#FAEBD7] to-[#F4A460]/30 text-[#8B4513] rounded-full text-sm font-medium"
                        >
                          {trimmedSkill}
                        </span>
                      ) : null;
                    })}
                  </div>
                )}
              </div>

              {/* Links */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#EADBC8]/50">
                <h2 className="text-lg font-semibold text-[#2C1810] mb-4 flex items-center">
                  <LinkIcon className="w-5 h-5 mr-2 text-[#8B4513]" />
                  Social Links & Portfolio
                </h2>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="portfolio" className="block text-sm font-medium text-[#8B4513] mb-2 flex items-center">
                      <Globe className="w-4 h-4 mr-2" />
                      Portfolio Website
                    </label>
                    <input
                      id="portfolio"
                      type="url"
                      name="links.portfolio"
                      value={profileData.links.portfolio}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      placeholder="https://yourportfolio.com"
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                  <div>
                    <label htmlFor="linkedin" className="block text-sm font-medium text-[#8B4513] mb-2 flex items-center">
                      <Linkedin className="w-4 h-4 mr-2" />
                      LinkedIn
                    </label>
                    <input
                      id="linkedin"
                      type="url"
                      name="links.linkedin"
                      value={profileData.links.linkedin}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      placeholder="https://linkedin.com/in/yourusername"
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                  <div>
                    <label htmlFor="github" className="block text-sm font-medium text-[#8B4513] mb-2 flex items-center">
                      <Github className="w-4 h-4 mr-2" />
                      GitHub
                    </label>
                    <input
                      id="github"
                      type="url"
                      name="links.github"
                      value={profileData.links.github}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      placeholder="https://github.com/yourusername"
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                  <div>
                    <label htmlFor="twitter" className="block text-sm font-medium text-[#8B4513] mb-2 flex items-center">
                      <Twitter className="w-4 h-4 mr-2" />
                      Twitter
                    </label>
                    <input
                      id="twitter"
                      type="url"
                      name="links.twitter"
                      value={profileData.links.twitter}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      placeholder="https://twitter.com/yourusername"
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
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
                    className="flex items-center px-6 py-3 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-lg hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Save className="w-5 h-5 mr-2" />
                    {saving ? "Saving..." : "Save Profile"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;