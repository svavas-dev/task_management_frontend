// @/hooks/useBreadcrumb.ts
import { useContext } from "react";
import { BreadcrumbContext } from "@/context/breadCrumbt";
import { BreadcrumbContextType } from "@/context/types";

export const useBreadcrumb = (): BreadcrumbContextType => {
  const context = useContext(BreadcrumbContext);
  if (!context) {
    throw new Error("useBreadcrumb must be used within a BreadcrumbProvider");
  }
  return context;
};
