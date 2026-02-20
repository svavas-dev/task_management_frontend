// @/context/breadcrumbProvider.tsx
import React, { useState, useCallback } from "react";
import { BreadcrumbContext } from "@/context/breadCrumbt";
import { BreadcrumbItem } from "@/context/types";
import { getProjectById } from "@/services/pis.service"; // Import your API function

// Provider component
export const BreadcrumbProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([]);
  const [currentTitle, setCurrentTitle] = useState<string>("Dashboard");

  const updateBreadcrumbs = useCallback(async (path: string) => {
    const pathSegments = path.split("/").filter(Boolean);
    const newBreadcrumbs: BreadcrumbItem[] = [];

    // Build breadcrumbs based on path
    if (pathSegments.length === 0) {
      // Home/Dashboard
      newBreadcrumbs.push({ label: "Dashboard", path: "/" });
      setCurrentTitle("Dashboard");
    } else {
      // Build cumulative path
      let cumulativePath = "";

      for (let index = 0; index < pathSegments.length; index++) {
        const segment = pathSegments[index];
        cumulativePath += `/${segment}`;

        // Handle different route patterns
        if (segment === "dashboard") {
          newBreadcrumbs.push({ label: "Dashboard", path: cumulativePath });
          setCurrentTitle("Dashboard");
        } else if (segment === "projects") {
          newBreadcrumbs.push({ label: "Projects", path: cumulativePath });
        } else if (segment.match(/^[a-f0-9]{24}$/)) {
          // This is likely a project ID - fetch the actual project name
          try {
            // Check if we already have the project name in localStorage
            const storedName = localStorage.getItem(`project_${segment}`);
            let projectName: string;

            if (storedName) {
              // Use stored name if it exists
              projectName = storedName;
            } else {
              // If not in localStorage, fetch from API
              const response = await getProjectById(segment);
              // Ensure we have a string value, provide fallback if response.data.name is undefined
              projectName = response.data?.name || "Untitled Project";

              // Store in localStorage for future use
              localStorage.setItem(`project_${segment}`, projectName);
            }

            newBreadcrumbs.push({
              label: projectName,
              path: cumulativePath,
              isProject: true,
              projectId: segment,
            });

            // Update title for the last segment
            if (index === pathSegments.length - 1) {
              setCurrentTitle(`${projectName} Dashboard`);
            }
          } catch (error) {
            console.error("Failed to fetch project name:", error);
            // Fallback to a generic name
            const fallbackName = "Project";
            newBreadcrumbs.push({
              label: fallbackName,
              path: cumulativePath,
              isProject: true,
              projectId: segment,
            });

            if (index === pathSegments.length - 1) {
              setCurrentTitle(`${fallbackName} Dashboard`);
            }
          }
        } else if (segment === "charter") {
          newBreadcrumbs.push({ label: "Charter", path: cumulativePath });
          if (index === pathSegments.length - 1) {
            setCurrentTitle("Project Charter");
          }
        } else {
          // Generic segment - capitalize first letter
          const label = segment.charAt(0).toUpperCase() + segment.slice(1);
          newBreadcrumbs.push({ label, path: cumulativePath });

          // Update title for the last segment
          if (index === pathSegments.length - 1) {
            setCurrentTitle(label);
          }
        }
      }
    }

    setBreadcrumbs(newBreadcrumbs);
  }, []);

  const value = {
    breadcrumbs,
    setBreadcrumbs,
    updateBreadcrumbs,
    currentTitle,
    setCurrentTitle,
  };

  return (
    <BreadcrumbContext.Provider value={value}>
      {children}
    </BreadcrumbContext.Provider>
  );
};
