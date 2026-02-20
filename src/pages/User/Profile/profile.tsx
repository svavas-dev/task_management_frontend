import React, { useState, useEffect } from "react";
import {
  Save,
  User,
  MapPin,
  GraduationCap,
  Link as LinkIcon,
  Edit2,
  X,
  Hash,
  Globe,
  Linkedin,
  Github,
  Twitter,
  Upload,
  Camera,
} from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import {
  ProfileData,
  ProfileFormData,
  GenderType,
} from "@/pages/User/Profile/types";
import { getMyProfile, updateMyProfile } from "@/services/auth.service";

const ProfilePage: React.FC = () => {
  useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  const [profileData, setProfileData] = useState<ProfileFormData>({
    Firstname: "",
    middlename: "",
    lastname: "",
    username: "",
    addressline1: "",
    addressline2: "",
    district: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
    gender: "MALE",
    collegeid: "",
    institute: "",
    school: "",
    course: "",
    branch: "",
    yearofpassing: new Date().getFullYear(),
    tagSkills: "",
    about: "",
    portfolio: "",
    linkedin: "",
    github: "",
    twitter: "",
  });

  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyProfile();
      console.log("PROFILE API RETURNS:", data); // already final object

      if (!data) {
        setIsEditing(true);
        return;
      }

      setProfileData({
        Firstname: data.Firstname || "",
        middlename: data.middlename || "",
        lastname: data.lastname || "",
        username: data.username || "",
        addressline1: data.addressline1 || "",
        addressline2: data.addressline2 || "",
        district: data.district || "",
        city: data.city || "",
        state: data.state || "",
        country: data.country || "",
        pincode: data.pincode || "",
        gender: data.gender || "MALE",
        collegeid: data.collegeid || "",
        institute: data.institute || "",
        school: data.school || "",
        course: data.course || "",
        branch: data.branch || "",
        yearofpassing: data.yearofpassing || new Date().getFullYear(),
        tagSkills: Array.isArray(data.tagSkills)
          ? data.tagSkills.join(", ")
          : "",
        about: data.about || "",
        portfolio: data.links?.portfolio || "",
        linkedin: data.links?.linkedin || "",
        github: data.links?.github || "",
        twitter: data.links?.twitter || "",
      });

      if (data.profileImage) {
        setImagePreview(data.profileImage);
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

  const handleRemoveImage = () => {
    setProfileImage(null);
    setImagePreview("");
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = (): boolean => {
    const requiredFields = [
      "Firstname",
      "lastname",
      "district",
      "city",
      "state",
      "country",
      "pincode",
      "collegeid",
      "institute",
      "school",
      "course",
      "branch",
      "yearofpassing",
    ];

    for (const field of requiredFields) {
      if (!profileData[field as keyof ProfileFormData]) {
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
    const urlFields = ["portfolio", "linkedin", "github", "twitter"];
    for (const field of urlFields) {
      const url = profileData[field as keyof ProfileFormData];
      if (url && !isValidUrl(url as string)) {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      // Convert form data to API format
      const apiData: Partial<ProfileData> = {
        Firstname: profileData.Firstname,
        middlename: profileData.middlename || null,
        lastname: profileData.lastname,
        username: profileData.username || null,
        addressline1: profileData.addressline1 || null,
        addressline2: profileData.addressline2 || null,
        district: profileData.district,
        city: profileData.city,
        state: profileData.state,
        country: profileData.country,
        pincode: profileData.pincode,
        gender: profileData.gender,
        collegeid: profileData.collegeid,
        institute: profileData.institute,
        school: profileData.school,
        course: profileData.course,
        branch: profileData.branch,
        yearofpassing: profileData.yearofpassing,
        tagSkills: profileData.tagSkills
          .split(",")
          .map((skill) => skill.trim())
          .filter((skill) => skill),
        about: profileData.about || "",
        links: {
          portfolio: profileData.portfolio || "",
          linkedin: profileData.linkedin || "",
          github: profileData.github || "",
          twitter: profileData.twitter || "",
        },
      };

      let response;

      const existingProfile = await getMyProfile();

      if (existingProfile) {
        // Update existing profile
        response = await updateMyProfile(apiData);
      }

      if (response.success) {
        setSuccess("Profile saved successfully!");
        setIsEditing(false);

        // Upload profile image if selected
        if (profileImage) {
          await uploadProfileImage(profileImage);
        }

        // Refresh profile data
        fetchProfile();
      } else {
        setError(response.message || "Failed to save profile");
      }
    } catch (err) {
      setError("An error occurred while saving. Please try again.");
      console.error("Error saving profile:", err);
    } finally {
      setSaving(false);
    }
  };

  const uploadProfileImage = async (file: File) => {
    const formData = new FormData();
    formData.append("profileImage", file);

    try {
      const response = await fetch("/api/profile/upload-image", {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to upload image");
      }

      return await response.json();
    } catch (err) {
      console.error("Error uploading image:", err);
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
              {/* Profile Image */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#EADBC8]/50">
                <h2 className="text-lg font-semibold text-[#2C1810] mb-4 flex items-center">
                  <Camera className="w-5 h-5 mr-2 text-[#8B4513]" />
                  Profile Image
                </h2>
                <div className="flex flex-col items-center">
                  <div className="relative mb-4">
                    <div className="w-40 h-40 rounded-full bg-gradient-to-br from-[#FAEBD7] to-[#F4A460]/30 flex items-center justify-center overflow-hidden border-4 border-white shadow-lg">
                      {imagePreview ? (
                        <img
                          src={imagePreview}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-20 h-20 text-[#8B4513]/40" />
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
                          />
                        </label>
                        {imagePreview && (
                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-[#8B4513]/60 text-center">
                    Upload a clear photo of yourself. Max 5MB.
                  </p>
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
                />
              </div>
            </div>

            {/* Middle Column - Personal & Address Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Personal Information */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#EADBC8]/50">
                <h2 className="text-lg font-semibold text-[#2C1810] mb-6 flex items-center">
                  <User className="w-5 h-5 mr-2 text-[#8B4513]" />
                  Personal Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">
                      First Name *
                    </label>
                    <input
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
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">
                      Middle Name
                    </label>
                    <input
                      type="text"
                      name="middlename"
                      value={profileData.middlename || ""}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">
                      Last Name *
                    </label>
                    <input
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
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">
                      Username
                    </label>
                    <input
                      type="text"
                      name="username"
                      value={profileData.username || ""}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">
                      Gender *
                    </label>
                    <select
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
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">
                      College ID *
                    </label>
                    <input
                      type="text"
                      name="collegeid"
                      value={profileData.collegeid}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      required
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                </div>
              </div>

              {/* Address Information */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#EADBC8]/50">
                <h2 className="text-lg font-semibold text-[#2C1810] mb-6 flex items-center">
                  <MapPin className="w-5 h-5 mr-2 text-[#8B4513]" />
                  Address Information
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">
                      Address Line 1
                    </label>
                    <input
                      type="text"
                      name="addressline1"
                      value={profileData.addressline1 || ""}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">
                      Address Line 2
                    </label>
                    <input
                      type="text"
                      name="addressline2"
                      value={profileData.addressline2 || ""}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#8B4513] mb-2">
                        District *
                      </label>
                      <input
                        type="text"
                        name="district"
                        value={profileData.district}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        required
                        className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#8B4513] mb-2">
                        City *
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={profileData.city}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        required
                        className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#8B4513] mb-2">
                        State *
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={profileData.state}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        required
                        className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#8B4513] mb-2">
                        Country *
                      </label>
                      <input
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
                      <label className="block text-sm font-medium text-[#8B4513] mb-2">
                        Pincode *
                      </label>
                      <input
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
              </div>

              {/* Education Information */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#EADBC8]/50">
                <h2 className="text-lg font-semibold text-[#2C1810] mb-6 flex items-center">
                  <GraduationCap className="w-5 h-5 mr-2 text-[#8B4513]" />
                  Education Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">
                      Institute *
                    </label>
                    <input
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
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">
                      School *
                    </label>
                    <input
                      type="text"
                      name="school"
                      value={profileData.school}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      required
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">
                      Course *
                    </label>
                    <input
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
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">
                      Branch *
                    </label>
                    <input
                      type="text"
                      name="branch"
                      value={profileData.branch}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      required
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">
                      Year of Passing *
                    </label>
                    <select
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

              {/* Skills & Links */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Skills */}
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-[#EADBC8]/50">
                  <h2 className="text-lg font-semibold text-[#2C1810] mb-4 flex items-center">
                    <Hash className="w-5 h-5 mr-2 text-[#8B4513]" />
                    Skills & Tags
                  </h2>
                  <div>
                    <label className="block text-sm font-medium text-[#8B4513] mb-2">
                      Enter skills (comma separated) *
                    </label>
                    <input
                      type="text"
                      name="tagSkills"
                      value={profileData.tagSkills}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      required
                      placeholder="e.g., React, Node.js, UI/UX Design"
                      className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                    />
                    <p className="mt-2 text-sm text-[#8B4513]/60">
                      Separate skills with commas. Example: JavaScript, Python,
                      Design
                    </p>
                  </div>
                  {profileData.tagSkills && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {profileData.tagSkills.split(",").map((skill, index) => {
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
                    Social Links
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-[#8B4513] mb-2 items-center">
                        <Globe className="w-4 h-4 mr-2" />
                        Portfolio Website
                      </label>
                      <input
                        type="url"
                        name="portfolio"
                        value={profileData.portfolio || ""}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        placeholder="https://yourportfolio.com"
                        className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#8B4513] mb-2 items-center">
                        <Linkedin className="w-4 h-4 mr-2" />
                        LinkedIn
                      </label>
                      <input
                        type="url"
                        name="linkedin"
                        value={profileData.linkedin || ""}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        placeholder="https://linkedin.com/in/yourusername"
                        className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#8B4513] mb-2 items-center">
                        <Github className="w-4 h-4 mr-2" />
                        GitHub
                      </label>
                      <input
                        type="url"
                        name="github"
                        value={profileData.github || ""}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        placeholder="https://github.com/yourusername"
                        className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#8B4513] mb-2 items-center">
                        <Twitter className="w-4 h-4 mr-2" />
                        Twitter
                      </label>
                      <input
                        type="url"
                        name="twitter"
                        value={profileData.twitter || ""}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        placeholder="https://twitter.com/yourusername"
                        className="w-full px-4 py-2.5 bg-[#FAEBD7]/20 border border-[#EADBC8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]/30 focus:border-[#8B4513] disabled:bg-gray-100 disabled:cursor-not-allowed text-[#2C1810]"
                      />
                    </div>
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
