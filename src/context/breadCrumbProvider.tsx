// @/context/breadcrumbProvider.tsx
import React, { useState, useCallback } from "react";
import { BreadcrumbContext } from "@/context/breadCrumbt";
import { BreadcrumbItem } from "@/context/types";
import { getProjectById } from "@/services/pis.service";

// UUID regex
const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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

    let cumulativePath = "";

    for (let index = 0; index < pathSegments.length; index++) {
      const segment = pathSegments[index];
      cumulativePath += `/${segment}`;

      // Projects list
      if (segment === "projects") {
        newBreadcrumbs.push({ label: "Projects", path: cumulativePath });
      }

      // 🔥 Project UUID
      else if (uuidRegex.test(segment)) {
        try {
          const storedName = localStorage.getItem(`project_${segment}`);
          let projectName: string;

          if (storedName) {
            projectName = storedName;
          } else {
            const res = await getProjectById(segment);
            const projectData = res.data?.data;

            // ✅ EXACT SAME LOGIC AS ProjectCharter.tsx
            projectName =
              projectData?.projectTitle ||
              projectData?.Teamname ||
              "Project";

            localStorage.setItem(`project_${segment}`, projectName);
          }

          newBreadcrumbs.push({
            label: projectName,
            path: cumulativePath,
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
            path: cumulativePath,
            isProject: true,
            projectId: segment,
          });

          if (index === pathSegments.length - 1) {
            setCurrentTitle("Project");
          }
        }
      }

      // Charter page
      else if (segment === "charter") {
        newBreadcrumbs.push({ label: "Charter", path: cumulativePath });

        if (index === pathSegments.length - 1) {
          setCurrentTitle("Charter");
        }
      }

      // Generic
      else {
        const label =
          segment.charAt(0).toUpperCase() + segment.slice(1);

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