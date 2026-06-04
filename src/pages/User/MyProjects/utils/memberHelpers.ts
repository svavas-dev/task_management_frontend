// @/pages/User/MyProjects/utils/memberHelpers.ts

import { colors } from "@/pages/User/MyProjects/constants/colours";

export const getInitials = (name: string) => {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export const getAvatarColor = (name: string, index: number) => {
  const colors_array = [
    colors.primary,
    colors.secondary,
    colors.tertiary,
    colors.accentWarm,
    colors.success,
    colors.primaryDark,
  ];

  if (index !== undefined) {
    return colors_array[index % colors_array.length];
  }

  const hash = name
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors_array[hash % colors_array.length];
};
