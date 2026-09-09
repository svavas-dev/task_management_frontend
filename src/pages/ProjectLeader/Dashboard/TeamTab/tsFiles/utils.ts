// @/pages/ProjectLeader/Dashboard/TeamTab/utils.ts

// utils.ts
import { WorkloadStatus } from "./types";

export const generateAvatarColor = (name: string): string => {
  if (!name) return "#00CC99";
  const colorValues = [
    "#00CC99", // Neon Mint Green
    "#9933FF", // Bright Orchid Purple
    "#2ECC71", // Vibrant Emerald Green
    "#8E44AD", // Plum/Royal Purple
    "#10B981", // Jade/Mint Green
    "#A78BFA", // Soft Lavender/Orchid
    "#059669", // Matte Forest Green
    "#7C3AED", // Matte Royal Violet
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colorValues[Math.abs(hash) % colorValues.length];
};

export const getInitials = (name: string): string => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export const formatRoleDisplay = (role: string | undefined): string => {
  if (!role) return "Team Member";
  const words = role.toLowerCase().split("_");
  const formatted = words
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
  return formatted;
};

export const getWorkloadColor = (status: WorkloadStatus): string => {
  switch (status) {
    case "available":
      return "#00CC99"; // Neon Mint green
    case "manageable":
      return "#2ECC71"; // Vibrant Emerald green
    case "near-limit":
      return "#A78BFA"; // Orchid/Lavender purple
    case "at-limit":
      return "#A78BFA"; // Orchid/Lavender purple
    case "overloaded":
      return "#9933FF"; // Vibrant purple
    default:
      return "#9933FF";
  }
};

export const getWorkloadEmoji = (status: WorkloadStatus): string => {
  switch (status) {
    case "available":
      return "✅";
    case "manageable":
      return "✅";
    case "near-limit":
      return "⚠️";
    case "at-limit":
      return "⚠️";
    case "overloaded":
      return "🔴";
    default:
      return "•";
  }
};

export const handleApiError = (
  error: unknown,
  defaultMessage: string,
): string => {
  if (error && typeof error === "object" && "response" in error) {
    const err = error as {
      response?: { data?: { message?: string; error?: string | { message?: string } } };
    };
    const rawError = err.response?.data?.error;
    const errorMsg = typeof rawError === 'string' ? rawError : rawError?.message;
    return (
      err.response?.data?.message || errorMsg || defaultMessage
    );
  }
  if (error instanceof Error) {
    return error.message;
  }
  return defaultMessage;
};

export const generateRecommendation = (
  completion: number,
  quality: number,
  collaboration: number,
  communication: number,
): string => {
  if (
    completion > 85 &&
    quality > 80 &&
    collaboration > 75 &&
    communication > 75
  ) {
    return "Top performer. Consider for lead roles and mentoring opportunities. Maintain current trajectory with focus on knowledge sharing.";
  } else if (completion < 70 || quality < 65) {
    return "Performance improvement plan needed. Focus on deadline management and quality assurance. Schedule weekly check-ins and provide additional training resources.";
  } else if (completion < 80) {
    return "Good quality but needs better time management. Implement agile practices and regular progress tracking to improve delivery consistency.";
  } else if (quality < 75) {
    return "Reliable but quality needs improvement. Invest in code review processes and automated testing to reduce rework cycles.";
  } else {
    return "Solid performer. Continue current practices with emphasis on proactive communication and cross-team collaboration.";
  }
};
