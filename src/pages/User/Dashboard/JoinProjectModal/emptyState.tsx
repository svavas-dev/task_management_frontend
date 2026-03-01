// @/pages/User/Dashboard/JoinProjectModal/emptyState.tsx
import React from "react";
import { Search, Folder } from "lucide-react";
import { colors } from "@/pages/User/Dashboard/JoinProjectModal/types";

interface EmptyStateProps {
  type: "no-query" | "no-results" | "searching";
  searchQuery?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ type}) => {
  if (type === "searching") {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "3rem 0",
        }}
      >
        <div style={{ position: "relative" }}>
          <div
            style={{
              width: "2.5rem",
              height: "2.5rem",
              borderRadius: "50%",
              border: `2px solid ${colors.primary}20`,
              borderTopColor: colors.primary,
              animation: "spin 1s linear infinite",
            }}
          />
        </div>
        <p
          style={{
            fontSize: "0.875rem",
            marginTop: "1rem",
            color: colors.textSecondary,
          }}
        >
          Searching projects...
        </p>
      </div>
    );
  }

  if (type === "no-results") {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "3rem 0",
        }}
      >
        <div
          style={{
            width: "4rem",
            height: "4rem",
            borderRadius: "1rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "1rem",
            backgroundColor: `${colors.primary}08`,
          }}
        >
          <Folder
            style={{
              width: "2rem",
              height: "2rem",
              color: colors.textTertiary,
            }}
          />
        </div>
        <p
          style={{
            fontSize: "0.875rem",
            fontWeight: 500,
            color: colors.textPrimary,
          }}
        >
          No projects found
        </p>
        <p
          style={{
            fontSize: "0.75rem",
            marginTop: "0.25rem",
            color: colors.textTertiary,
          }}
        >
          Try a different search term
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "3rem 0",
      }}
    >
      <div
        style={{
          width: "4rem",
          height: "4rem",
          borderRadius: "1rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "1rem",
          backgroundColor: `${colors.primary}08`,
        }}
      >
        <Search
          style={{
            width: "2rem",
            height: "2rem",
            color: colors.textTertiary,
          }}
        />
      </div>
      <p
        style={{
          fontSize: "0.875rem",
          fontWeight: 500,
          color: colors.textPrimary,
        }}
      >
        Start typing to search
      </p>
      <p
        style={{
          fontSize: "0.75rem",
          marginTop: "0.25rem",
          color: colors.textTertiary,
        }}
      >
        Search by project name or team name
      </p>
    </div>
  );
};

export default EmptyState;