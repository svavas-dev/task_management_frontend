// @/components/MentorAdvisorProfile/mentorAdvisorProfile.tsx
import React, { useState, useEffect } from "react";
import {
  Save,
  MapPin,
  Calendar,
  Edit2,
  Linkedin,
  Github,
  Globe,
  Camera,
  BookOpen
} from "lucide-react";
import { getMyProfile, updateMyProfile } from "@/services/auth.service";
import { toast } from "react-hot-toast";

// Savanna Earthy Palette - updated to burnt orange
const colors = {
  espresso: "#993300",
  weatheredSaddle: "#B45309",
  desertSaddle: "#CC4400",
  cream: "#FFF9F6",
  beige: "#FAF7F5",
  surface: "#FFFFFF",
  border: "rgba(153, 51, 0, 0.15)",
  borderDark: "rgba(153, 51, 0, 0.3)",
  textPrimary: "#111827",
  textSecondary: "#6B7280",
  accent: "#10B981",
  danger: "#EF4444",
};

const MentorAdvisorProfile: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const [formData, setFormData] = useState({
    Firstname: "",
    middlename: "",
    lastname: "",
    username: "",
    country: "",
    pincode: "",
    gender: "MALE",
    organization: "", // Maps to institute
    position: "", // Maps to course
    yearsInIndustry: 0, // Maps to yearofpassing
    about: "", // Maps to bio
    skills: "", // Comma separated tags
    links: {
      portfolio: "",
      linkedin: "",
      github: "",
      twitter: "",
      resume: "",
    },
    profilePhoto: "",
  });

  const [imagePreview, setImagePreview] = useState("");
  const [profileImage, setProfileImage] = useState<File | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await getMyProfile();
      
      if (data) {
        setFormData({
          Firstname: data.Firstname || "",
          middlename: data.middlename || "",
          lastname: data.lastname || "",
          username: data.username || "",
          country: data.country || "",
          pincode: data.pincode || "",
          gender: data.gender || "MALE",
          organization: data.institute || "", // Maps to institute
          position: data.course || "", // Maps to course
          yearsInIndustry: data.yearofpassing || 0, // Maps to yearofpassing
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
        });
        
        if (data.profilePhoto) {
          setImagePreview(data.profilePhoto);
        }
      } else {
        // Force edit mode for new users
        setIsEditing(true);
      }
    } catch (err) {
      toast.error("Failed to load profile details.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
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
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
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
    setFormData(prev => ({ ...prev, profilePhoto: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.Firstname || !formData.lastname || !formData.username || !formData.country || !formData.pincode || !formData.organization || !formData.position) {
      toast.error("Please fill in all required (*) fields.");
      return;
    }

    try {
      setSaving(true);
      let photoUrl = formData.profilePhoto;

      if (profileImage) {
        photoUrl = await convertToBase64(profileImage);
      }

      const payload = {
        Firstname: formData.Firstname,
        middlename: formData.middlename || null,
        lastname: formData.lastname,
        username: formData.username || null,
        country: formData.country,
        pincode: formData.pincode,
        gender: formData.gender,
        institute: formData.organization, // Maps organization to institute
        course: formData.position, // Maps position to course
        yearofpassing: Number(formData.yearsInIndustry) || 0, // Maps years to yearofpassing
        about: formData.about,
        skills: formData.skills
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s),
        links: {
          portfolio: formData.links.portfolio || "",
          linkedin: formData.links.linkedin || "",
          github: formData.links.github || "",
          twitter: formData.links.twitter || "",
          resume: formData.links.resume || "",
        },
        profilePhoto: photoUrl,
        avatarType: "upload" as const,
      };

      await updateMyProfile(payload);
      toast.success("Profile saved successfully!");
      setIsEditing(false);
      await fetchProfile();
    } catch (err) {
      toast.error("Failed to update profile.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin"
             style={{ borderColor: `${colors.desertSaddle}20`, borderTopColor: colors.desertSaddle }} />
      </div>
    );
  }

  const fullName = [formData.Firstname, formData.middlename, formData.lastname]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="max-w-[2000px] mx-auto pb-12 font-sans select-none">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold uppercase tracking-tight" style={{ color: colors.espresso }}>
            Profile Management
          </h2>
          <p className="text-xs font-semibold mt-1" style={{ color: colors.weatheredSaddle }}>
            Configure your professional context and advisory credentials
          </p>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="flex items-center px-4 py-2.5 rounded-xl font-bold transition-all text-xs border"
          style={{ 
            borderColor: colors.borderDark,
            color: colors.textSecondary,
            backgroundColor: colors.surface
          }}
        >
          <Edit2 className="w-3.5 h-3.5 mr-2" />
          {isEditing ? "Cancel Edit" : "Edit Profile"}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Card: Portrait and Bio */}
        <div className="lg:col-span-1 space-y-6">
          <div className="rounded-2xl p-6 shadow-sm border text-center" style={{ backgroundColor: colors.cream, borderColor: colors.border }}>
            <div className="relative w-28 h-28 mx-auto mb-4 group rounded-2xl overflow-hidden border-2" style={{ borderColor: colors.desertSaddle }}>
              {imagePreview ? (
                <img src={imagePreview} alt={fullName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-3xl font-bold" style={{ backgroundColor: colors.espresso, color: colors.cream }}>
                  {formData.Firstname.charAt(0) || "P"}
                </div>
              )}
              {isEditing && (
                <label className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
                  <Camera className="w-6 h-6 text-white" />
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
              )}
            </div>

            <h3 className="text-lg font-bold" style={{ color: colors.espresso }}>{fullName || "Add your name"}</h3>
            <p className="text-xs font-bold" style={{ color: colors.desertSaddle }}>{formData.position || "Professional Title"}</p>
            <p className="text-[10px] mt-1" style={{ color: colors.weatheredSaddle }}>{formData.organization || "No Organization added"}</p>

            {isEditing && imagePreview && (
              <button
                type="button"
                onClick={handleRemoveImage}
                className="mt-3 text-[10px] font-bold underline transition-colors"
                style={{ color: colors.danger }}
              >
                Remove photo
              </button>
            )}

            <div className="mt-6 pt-6 border-t space-y-3 text-left" style={{ borderColor: colors.border }}>
              <div className="flex items-center space-x-2 text-xs" style={{ color: colors.textSecondary }}>
                <MapPin className="w-4 h-4 text-[#CC4400]" />
                <span>{formData.country || "Country not set"}</span>
              </div>
              <div className="flex items-center space-x-2 text-xs" style={{ color: colors.textSecondary }}>
                <Calendar className="w-4 h-4 text-[#CC4400]" />
                <span>Gender: {formData.gender}</span>
              </div>
              <div className="flex items-center space-x-2 text-xs" style={{ color: colors.textSecondary }}>
                <BookOpen className="w-4 h-4 text-[#CC4400]" />
                <span>Exp: {formData.yearsInIndustry} Years</span>
              </div>
            </div>
          </div>

          {/* Social Links */}
          <div className="rounded-2xl p-6 shadow-sm border" style={{ backgroundColor: colors.cream, borderColor: colors.border }}>
            <h4 className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: colors.espresso }}>Network Links</h4>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>LinkedIn</label>
                <div className="relative">
                  <Linkedin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.weatheredSaddle }} />
                  <input
                    type="text"
                    name="links.linkedin"
                    value={formData.links.linkedin}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    placeholder="https://linkedin.com/in/username"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-[#CC4400] disabled:bg-gray-100"
                    style={{ backgroundColor: "#FFFFFF", borderColor: colors.border }}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>GitHub</label>
                <div className="relative">
                  <Github className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.weatheredSaddle }} />
                  <input
                    type="text"
                    name="links.github"
                    value={formData.links.github}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    placeholder="https://github.com/username"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-[#CC4400] disabled:bg-gray-100"
                    style={{ backgroundColor: "#FFFFFF", borderColor: colors.border }}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Portfolio Website</label>
                <div className="relative">
                  <Globe className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: colors.weatheredSaddle }} />
                  <input
                    type="text"
                    name="links.portfolio"
                    value={formData.links.portfolio}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    placeholder="https://yourwebsite.com"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border focus:outline-none focus:border-[#CC4400] disabled:bg-gray-100"
                    style={{ backgroundColor: "#FFFFFF", borderColor: colors.border }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section: Detailed Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl p-6 shadow-sm border bg-white" style={{ borderColor: colors.border }}>
            <h4 className="text-xs font-bold uppercase tracking-wider mb-6 pb-2 border-b" style={{ color: colors.espresso, borderColor: colors.border }}>Core Personal Profile</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>First Name *</label>
                <input
                  type="text"
                  name="Firstname"
                  value={formData.Firstname}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none disabled:bg-gray-100 disabled:text-gray-500"
                  style={{ borderColor: colors.border }}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Middle Name</label>
                <input
                  type="text"
                  name="middlename"
                  value={formData.middlename}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none disabled:bg-gray-100"
                  style={{ borderColor: colors.border }}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Last Name *</label>
                <input
                  type="text"
                  name="lastname"
                  value={formData.lastname}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none disabled:bg-gray-100"
                  style={{ borderColor: colors.border }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Username *</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={(e) => {
                    setFormData((prev) => ({
                      ...prev,
                      username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""),
                    }));
                  }}
                  disabled={!isEditing}
                  placeholder="Choose a username"
                  className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none disabled:bg-gray-100 disabled:text-gray-500"
                  style={{ borderColor: colors.border }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Gender *</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none disabled:bg-gray-100"
                  style={{ borderColor: colors.border }}
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Country *</label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none disabled:bg-gray-100"
                  style={{ borderColor: colors.border }}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Pincode *</label>
                <input
                  type="text"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none disabled:bg-gray-100"
                  style={{ borderColor: colors.border }}
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl p-6 shadow-sm border bg-white" style={{ borderColor: colors.border }}>
            <h4 className="text-xs font-bold uppercase tracking-wider mb-6 pb-2 border-b" style={{ color: colors.espresso, borderColor: colors.border }}>Professional Credentials</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Current Organization *</label>
                <input
                  type="text"
                  name="organization"
                  value={formData.organization}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none disabled:bg-gray-100"
                  style={{ borderColor: colors.border }}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Years of Experience *</label>
                <input
                  type="number"
                  name="yearsInIndustry"
                  value={formData.yearsInIndustry}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none disabled:bg-gray-100"
                  style={{ borderColor: colors.border }}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Professional Title / Position *</label>
                <input
                  type="text"
                  name="position"
                  value={formData.position}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none disabled:bg-gray-100"
                  style={{ borderColor: colors.border }}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Domain Expertise & Skills (Comma-separated)</label>
                <input
                  type="text"
                  name="skills"
                  value={formData.skills}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  placeholder="System Architecture, Distributed Systems, Tech Advisory"
                  className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none disabled:bg-gray-100"
                  style={{ borderColor: colors.border }}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: colors.weatheredSaddle }}>Professional Bio Statement</label>
                <textarea
                  name="about"
                  value={formData.about}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  rows={4}
                  placeholder="Explain your executive experience and industry advisory alignments..."
                  className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none disabled:bg-gray-100"
                  style={{ borderColor: colors.border }}
                />
              </div>
            </div>

            {isEditing && (
              <div className="pt-6 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl font-bold flex items-center shadow-md text-xs transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                  style={{ backgroundColor: colors.espresso, color: colors.cream }}
                >
                  <Save className="w-3.5 h-3.5 mr-2" />
                  {saving ? "Saving..." : "Save Credentials"}
                </button>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default MentorAdvisorProfile;
