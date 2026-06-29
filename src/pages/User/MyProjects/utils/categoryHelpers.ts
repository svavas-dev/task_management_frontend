// @/pages/User/MyProjects/utils/categoryHelpers.ts

import {
  Code,
  Cpu,
  Globe,
  Server,
  Layers,
  Workflow,
  FolderPlus,
} from "lucide-react";
import { colors } from "@/pages/User/MyProjects/constants/colours";

export const getCategoryIcon = (category: string) => {
  switch (category) {
    case "Software":
      return Code;
    case "Hardware":
      return Cpu;
    case "IoT":
      return Globe;
    case "Hardware+Iot":
      return Server;
    case "Software+IoT":
      return Layers;
    case "Hardware+Software+Iot":
      return Workflow;
    default:
      return FolderPlus;
  }
};

export const getCategoryColor = (category: string) => {
  switch (category) {
    case "Software":
      return colors.primary;
    case "Hardware":
      return colors.primaryLight;
    case "IoT":
      return colors.success;
    case "Hardware+Iot":
      return colors.accentWarm;
    case "Software+IoT":
      return colors.primaryDark;
    case "Hardware+Software+Iot":
      return colors.secondary;
    default:
      return colors.tertiary;
  }
};

export const getCategoryGradient = (category: string): string => {
  switch (category) {
    case "Software":
      return "linear-gradient(135deg, rgb(139, 105, 73), rgb(168, 135, 105))";
    case "Hardware":
      return "linear-gradient(135deg, rgb(168, 135, 105), rgb(181, 153, 127))";
    case "IoT":
      return "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))";
    case "Hardware+Iot":
      return "linear-gradient(135deg, rgb(206, 158, 106), rgb(181, 153, 127))";
    case "Software+IoT":
      return "linear-gradient(135deg, rgb(109, 84, 60), rgb(139, 105, 73))";
    case "Hardware+Software+Iot":
      return "linear-gradient(135deg, rgb(181, 153, 127), rgb(156, 141, 124))";
    default:
      return "linear-gradient(135deg, rgb(198, 175, 154), rgb(181, 153, 127))";
  }
};

export const getCategoryCardBg = (category: string): string => {
  switch (category) {
    case "Software":
      return "linear-gradient(135deg, rgba(139, 105, 73, 0.04) 0%, rgba(168, 135, 105, 0.06) 100%)";
    case "Hardware":
      return "linear-gradient(135deg, rgba(168, 135, 105, 0.04) 0%, rgba(181, 153, 127, 0.06) 100%)";
    case "IoT":
      return "linear-gradient(135deg, rgba(135, 157, 115, 0.04) 0%, rgba(156, 141, 124, 0.06) 100%)";
    case "Hardware+Iot":
      return "linear-gradient(135deg, rgba(206, 158, 106, 0.04) 0%, rgba(181, 153, 127, 0.06) 100%)";
    case "Software+IoT":
      return "linear-gradient(135deg, rgba(109, 84, 60, 0.04) 0%, rgba(139, 105, 73, 0.06) 100%)";
    case "Hardware+Software+Iot":
      return "linear-gradient(135deg, rgba(181, 153, 127, 0.04) 0%, rgba(156, 141, 124, 0.06) 100%)";
    default:
      return "linear-gradient(135deg, rgba(198, 175, 154, 0.04) 0%, rgba(181, 153, 127, 0.06) 100%)";
  }
};
