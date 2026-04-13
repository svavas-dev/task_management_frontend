// @/pages/ProjectLeader/Dashboard/TeamTab/breadCrumbNavigaton.tsx

import React from "react";
import { ChevronRight } from "lucide-react";
import { colors } from "@/pages/ProjectLeader/Dashboard/TeamTab/tsFiles/constants";

interface BreadcrumbNavProps {
  breadcrumbs: Array<{ label: string; onClick: () => void }>;
}

export const BreadcrumbNav: React.FC<BreadcrumbNavProps> = ({
  breadcrumbs,
}) => {
  if (breadcrumbs.length === 0) return null;

  return (
    <nav className="flex items-center space-x-2 text-sm mb-6 overflow-x-auto pb-2">
      {breadcrumbs.map((crumb, index) => (
        <React.Fragment key={index}>
          {index > 0 && (
            <ChevronRight size={14} style={{ color: colors.textTertiary }} />
          )}
          <button
            onClick={crumb.onClick}
            className={`px-2 py-1 rounded-md transition-colors whitespace-nowrap ${
              index === breadcrumbs.length - 1 ? "font-medium" : ""
            }`}
            style={{
              color:
                index === breadcrumbs.length - 1
                  ? colors.primary
                  : colors.textSecondary,
              backgroundColor:
                index === breadcrumbs.length - 1
                  ? colors.highlight
                  : "transparent",
            }}
          >
            {crumb.label}
          </button>
        </React.Fragment>
      ))}
    </nav>
  );
};
