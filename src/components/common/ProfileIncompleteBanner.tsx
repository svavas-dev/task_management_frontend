// @/components/common/ProfileIncompleteBanner.tsx
import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AlertCircle, ArrowRight, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { getMyProfile, getMyMentorProfile } from "@/services/auth.service";

export const ProfileIncompleteBanner: React.FC = () => {
  const { isAuthenticated, isMentorOrAdvisor, activeView } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isIncomplete, setIsIncomplete] = useState<boolean>(false);
  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    return sessionStorage.getItem("dismiss_profile_incomplete_banner") === "true";
  });
  const [missingCount, setMissingCount] = useState<number>(0);

  // Don't show the banner if user is already on the profile page
  const isOnProfilePage =
    location.pathname === "/profile" ||
    location.pathname.startsWith("/mentor-profile") ||
    location.pathname.startsWith("/profile-completion");

  useEffect(() => {
    if (!isAuthenticated || isDismissed || isOnProfilePage) {
      return;
    }

    let isMounted = true;

    const checkCompleteness = async () => {
      try {
        const isMentor = isMentorOrAdvisor || activeView === "mentor";

        if (isMentor) {
          const mentorProfile = await getMyMentorProfile().catch(() => null);
          if (!mentorProfile && isMounted) {
            setIsIncomplete(true);
            setMissingCount(8);
            return;
          }

          const missingFields: string[] = [];
          if (!mentorProfile?.Firstname?.trim()) missingFields.push("First name");
          if (!mentorProfile?.lastname?.trim()) missingFields.push("Last name");
          if (!mentorProfile?.contact_number?.trim()) missingFields.push("Phone");
          if (!mentorProfile?.country?.trim()) missingFields.push("Country");
          if (!mentorProfile?.state?.trim()) missingFields.push("State");
          if (!mentorProfile?.city?.trim()) missingFields.push("City");
          if (!mentorProfile?.about?.trim()) missingFields.push("Bio");

          const type = mentorProfile?.mentor_type || "industry";
          if (type === "faculty") {
            if (!mentorProfile?.institution?.trim()) missingFields.push("Institution");
            if (!mentorProfile?.department?.trim()) missingFields.push("Department");
          } else {
            if (!mentorProfile?.organization?.trim()) missingFields.push("Company");
            if (!mentorProfile?.industry_sector?.trim()) missingFields.push("Sector");
          }

          if (isMounted) {
            setIsIncomplete(missingFields.length > 0);
            setMissingCount(missingFields.length);
          }
        } else {
          const studentProfile = await getMyProfile().catch(() => null);
          if (!studentProfile && isMounted) {
            setIsIncomplete(true);
            setMissingCount(8);
            return;
          }

          const missingFields: string[] = [];
          if (!studentProfile?.Firstname?.trim()) missingFields.push("First name");
          if (!studentProfile?.lastname?.trim()) missingFields.push("Last name");
          if (!studentProfile?.contact_number?.trim()) missingFields.push("Phone");
          if (!studentProfile?.country?.trim()) missingFields.push("Country");
          if (!studentProfile?.state?.trim()) missingFields.push("State");
          if (!studentProfile?.city?.trim()) missingFields.push("City");
          if (!studentProfile?.pincode?.trim()) missingFields.push("Pincode");
          if (!studentProfile?.about?.trim()) missingFields.push("Bio");
          if (!studentProfile?.institute?.trim()) missingFields.push("College / University");
          if (!studentProfile?.course?.trim()) missingFields.push("Degree");
          if (!studentProfile?.department?.trim()) missingFields.push("Department");
          if (!studentProfile?.academic_year?.trim()) missingFields.push("Academic year");
          if (!studentProfile?.yearofpassing) missingFields.push("Passing year");

          const skills = studentProfile?.skills;
          const hasSkills = Array.isArray(skills) ? skills.length > 0 : Boolean(skills);
          if (!hasSkills) missingFields.push("Skills");

          if (isMounted) {
            setIsIncomplete(missingFields.length > 0);
            setMissingCount(missingFields.length);
          }
        }
      } catch (err) {
        console.warn("Profile completeness check notice:", err);
      }
    };

    checkCompleteness();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, isMentorOrAdvisor, activeView, isDismissed, isOnProfilePage]);

  const handleDismiss = () => {
    setIsDismissed(true);
    sessionStorage.setItem("dismiss_profile_incomplete_banner", "true");
  };

  const handleCompleteClick = () => {
    navigate("/profile");
  };

  if (!isAuthenticated || !isIncomplete || isDismissed || isOnProfilePage) {
    return null;
  }

  return (
    <div className="mx-4 sm:mx-8 my-3.5 max-w-[2500px] bg-gradient-to-r from-[#EAF4EE] via-[#F4F9F6] to-[#EAF4EE] border border-[#A4C3B2] rounded-2xl px-4 sm:px-6 py-3 shadow-xs transition-all animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        
        {/* Left message with Forest Green icon badge */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-white border border-[#A4C3B2] flex items-center justify-center shrink-0 shadow-2xs text-[#2D6A4F]">
            <AlertCircle className="w-4 h-4 text-[#2D6A4F]" />
          </div>
          
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black text-[#1B4332] tracking-tight">
                Profile Incomplete
              </span>
              <span className="text-[10px] font-extrabold uppercase tracking-wider bg-white border border-[#A4C3B2] text-[#2D6A4F] px-2 py-0.5 rounded-full shadow-2xs">
                {missingCount > 0 ? `${missingCount} mandatory fields missing` : "Action Required"}
              </span>
            </div>
            <p className="text-[11px] text-[#2D6A4F] font-medium truncate sm:whitespace-normal mt-0.5">
              Please complete your contact details, institution affiliation, and core competencies to unlock full project and event collaboration.
            </p>
          </div>
        </div>

        {/* Right Action buttons */}
        <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
          <button
            type="button"
            onClick={handleCompleteClick}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs font-bold transition-all shadow-xs cursor-pointer hover:shadow-sm active:scale-95"
          >
            <span>Complete Profile</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            className="p-1.5 rounded-xl text-[#2D6A4F] hover:text-[#1B4332] hover:bg-white/80 transition-all cursor-pointer"
            title="Dismiss banner for this session"
            aria-label="Dismiss banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
