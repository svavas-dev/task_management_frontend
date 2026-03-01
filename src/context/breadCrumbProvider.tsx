// @/context/breadcrumbProvider.tsx
import React, { useState, useCallback } from "react";
import { BreadcrumbContext } from "@/context/breadCrumbt";
import { BreadcrumbItem } from "@/context/types";
import { getProjectById } from "@/services/pis.service";

// UUID regex
const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Route path mappings (URL -> display label AND actual navigation path)
const ROUTE_MAPPINGS: Record<string, { displayLabel: string, navigationPath: string }> = {
  'my-projects': { 
    displayLabel: 'projects', 
    navigationPath: '/my-projects'  // When clicked, go to /my-projects
  },
  'projects': { 
    displayLabel: 'projects', 
    navigationPath: '/my-projects'  // Even if URL has 'projects', still navigate to /my-projects
  },
  'my-tasks': { 
    displayLabel: 'tasks', 
    navigationPath: '/my-tasks' 
  },
  'tasks': { 
    displayLabel: 'tasks', 
    navigationPath: '/my-tasks' 
  },
  'my-calendar': { 
    displayLabel: 'calendar', 
    navigationPath: '/my-calendar' 
  },
  'calendar': { 
    displayLabel: 'calendar', 
    navigationPath: '/my-calendar' 
  },
  'user-settings': { 
    displayLabel: 'settings', 
    navigationPath: '/user-settings' 
  },
  'settings': { 
    displayLabel: 'settings', 
    navigationPath: '/user-settings' 
  },
};

export const BreadcrumbProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([]);
  const [currentTitle, setCurrentTitle] = useState<string>("Dashboard");

  const updateBreadcrumbs = useCallback(async (path: string) => {
    const pathSegments = path.split("/").filter(Boolean);
    const newBreadcrumbs: BreadcrumbItem[] = [];

    if (pathSegments.length === 0) {
      newBreadcrumbs.push({ label: "Dashboard", path: "/" });
      setCurrentTitle("Dashboard");
      setBreadcrumbs(newBreadcrumbs);
      return;
    }
    
    // We'll use this for generic segments that need cumulative path
    let cumulativePath = "";

    for (let index = 0; index < pathSegments.length; index++) {
      const segment = pathSegments[index];
      cumulativePath += `/${segment}`;
      
      // 🔥 Project UUID
      if (uuidRegex.test(segment)) {
        try {
          const storedName = localStorage.getItem(`project_${segment}`);
          let projectName: string;

          if (storedName) {
            projectName = storedName;
          } else {
            const res = await getProjectById(segment);
            const projectData = res.data?.data;

            projectName =
              projectData?.projectTitle ||
              projectData?.Teamname ||
              "Project";

            localStorage.setItem(`project_${segment}`, projectName);
          }

          // For project UUID, the path should be /my-projects/:projectId
          // But we want the parent "Projects" link to go to /my-projects
          newBreadcrumbs.push({
            label: projectName,
            path: `/my-projects/${segment}`, // Use the correct path structure
            isProject: true,
            projectId: segment,
          });

          if (index === pathSegments.length - 1) {
            setCurrentTitle(projectName);
          }
        } catch (err) {
          console.error("Failed to fetch project name:", err);

          newBreadcrumbs.push({
            label: "Project",
            path: `/my-projects/${segment}`,
            isProject: true,
            projectId: segment,
          });

          if (index === pathSegments.length - 1) {
            setCurrentTitle("Project");
          }
        }
      }

      // Check if this segment has a mapping
      else if (ROUTE_MAPPINGS[segment]) {
        const mapping = ROUTE_MAPPINGS[segment];
        const capitalizedLabel = mapping.displayLabel.charAt(0).toUpperCase() + mapping.displayLabel.slice(1);
        
        newBreadcrumbs.push({ 
          label: capitalizedLabel, 
          path: mapping.navigationPath, // Use the mapped navigation path, NOT cumulativePath
        });

        if (index === pathSegments.length - 1) {
          setCurrentTitle(capitalizedLabel);
        }
      }

      // Charter page (special case - always under a project)
      else if (segment === "charter") {
        newBreadcrumbs.push({ label: "Charter", path: cumulativePath });

        if (index === pathSegments.length - 1) {
          setCurrentTitle("Charter");
        }
      }

      // Generic (for any other segments)
      else {
        const label = segment.charAt(0).toUpperCase() + segment.slice(1);
        // For generic segments, use the cumulative path
        newBreadcrumbs.push({ label, path: cumulativePath });

        if (index === pathSegments.length - 1) {
          setCurrentTitle(label);
        }
      }
    }

    setBreadcrumbs(newBreadcrumbs);
  }, []);

  return (
    <BreadcrumbContext.Provider
      value={{
        breadcrumbs,
        setBreadcrumbs,
        updateBreadcrumbs,
        currentTitle,
        setCurrentTitle,
      }}
    >
      {children}
    </BreadcrumbContext.Provider>
  );
};