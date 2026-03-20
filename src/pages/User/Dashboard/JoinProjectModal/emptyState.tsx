import React from "react";
import { Search, Folder } from "lucide-react";

const colors = {
  terracotta: {
    50: "#f7efee", 100: "#eededd", 200: "#debeba", 300: "#cd9d98",
    400: "#bd7c75", 500: "#ac5c53", 600: "#8a4942", 700: "#673732",
  },
  sand: {
    50: "#f7f5ed", 100: "#f0ebdb", 200: "#e1d6b7", 300: "#d2c293",
    400: "#c3ae6f", 500: "#b49a4b",
  },
  bordeaux: {
    400: "#df5368", 500: "#d72842", 600: "#ac2035",
  },
  olive: {
    400: "#9ca88a", 500: "#83936c", 600: "#697557",
  },
  chestnut: {
    400: "#cf7063", 500: "#c34c3c",
  },
};

const textPrimary = "#452521";
const textSecondary = "#673732";
const textTertiary = "#8a4942";

interface EmptyStateProps {
  type: "no-query" | "no-results" | "searching";
  searchQuery?: string;
}

const spinKeyframes = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  @keyframes pulse-ring {
    0% { transform: scale(0.92); opacity: 0.7; }
    50% { transform: scale(1.06); opacity: 0.25; }
    100% { transform: scale(0.92); opacity: 0.7; }
  }
  @keyframes fade-up {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;

const EmptyState: React.FC<EmptyStateProps> = ({ type }) => {
  const containerStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "3rem 1rem",
    animation: "fade-up 0.35s ease both",
  };

  if (type === "searching") {
    return (
      <>
        <style>{spinKeyframes}</style>
        <div style={containerStyle}>
          {/* Spinner with decorative ring */}
          <div style={{ position: "relative", width: "3.5rem", height: "3.5rem" }}>
            {/* Pulse ring */}
            <div
              style={{
                position: "absolute",
                inset: "-6px",
                borderRadius: "50%",
                background: `radial-gradient(circle, ${colors.terracotta[200]}60, transparent 70%)`,
                animation: "pulse-ring 1.6s ease-in-out infinite",
              }}
            />
            {/* Track */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                border: `2.5px solid ${colors.sand[200]}`,
              }}
            />
            {/* Spinner arc */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                border: `2.5px solid transparent`,
                borderTopColor: colors.terracotta[500],
                borderRightColor: colors.bordeaux[500],
                animation: "spin 0.9s cubic-bezier(0.4,0,0.2,1) infinite",
              }}
            />
            {/* Center dot */}
            <div
              style={{
                position: "absolute",
                inset: "30%",
                borderRadius: "50%",
                background: `linear-gradient(135deg, ${colors.terracotta[400]}, ${colors.bordeaux[500]})`,
              }}
            />
          </div>

          <p
            style={{
              fontSize: "0.8125rem",
              fontWeight: 600,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              marginTop: "1.25rem",
              color: colors.terracotta[600],
            }}
          >
            Searching projects
          </p>
          <p style={{ fontSize: "0.75rem", marginTop: "0.25rem", color: textTertiary }}>
            Hang on a moment…
          </p>
        </div>
      </>
    );
  }

  if (type === "no-results") {
    return (
      <>
        <style>{spinKeyframes}</style>
        <div style={containerStyle}>
          {/* Icon tile */}
          <div
            style={{
              position: "relative",
              width: "4.5rem",
              height: "4.5rem",
              marginBottom: "1.25rem",
            }}
          >
            {/* Decorative rotated square behind */}
            <div
              style={{
                position: "absolute",
                inset: "10%",
                borderRadius: "0.75rem",
                background: `linear-gradient(135deg, ${colors.sand[200]}, ${colors.terracotta[100]})`,
                transform: "rotate(12deg)",
                opacity: 0.7,
              }}
            />
            {/* Main tile */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "1rem",
                background: `linear-gradient(145deg, ${colors.sand[100]}, ${colors.terracotta[50]})`,
                border: `1.5px solid ${colors.terracotta[200]}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: `0 2px 12px ${colors.terracotta[200]}60`,
              }}
            >
              <Folder
                style={{
                  width: "1.75rem",
                  height: "1.75rem",
                  color: colors.terracotta[400],
                  strokeWidth: 1.5,
                }}
              />
            </div>
          </div>

          {/* Pill badge */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
              padding: "0.2rem 0.65rem",
              borderRadius: "9999px",
              background: `${colors.bordeaux[500]}12`,
              border: `1px solid ${colors.bordeaux[500]}30`,
              marginBottom: "0.6rem",
            }}
          >
            <div
              style={{
                width: "5px",
                height: "5px",
                borderRadius: "50%",
                background: colors.bordeaux[500],
              }}
            />
            <span
              style={{
                fontSize: "0.6875rem",
                fontWeight: 700,
                letterSpacing: "0.07em",
                textTransform: "uppercase",
                color: colors.bordeaux[500],
              }}
            >
              0 results
            </span>
          </div>

          <p style={{ fontSize: "0.9375rem", fontWeight: 700, color: textPrimary, margin: 0 }}>
            No projects found
          </p>
          <p
            style={{
              fontSize: "0.8125rem",
              marginTop: "0.35rem",
              color: textTertiary,
              textAlign: "center",
              maxWidth: "18rem",
              lineHeight: 1.5,
            }}
          >
            Try a different search term or check your spelling.
          </p>
        </div>
      </>
    );
  }

  // no-query / default
  return (
    <>
      <style>{spinKeyframes}</style>
      <div style={containerStyle}>
        {/* Icon tile */}
        <div
          style={{
            position: "relative",
            width: "4.5rem",
            height: "4.5rem",
            marginBottom: "1.25rem",
          }}
        >
          {/* Decorative rotated square behind */}
          <div
            style={{
              position: "absolute",
              inset: "10%",
              borderRadius: "0.75rem",
              background: `linear-gradient(135deg, ${colors.terracotta[100]}, ${colors.sand[200]})`,
              transform: "rotate(-10deg)",
              opacity: 0.65,
            }}
          />
          {/* Main tile */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "1rem",
              background: `linear-gradient(145deg, ${colors.terracotta[50]}, ${colors.sand[100]})`,
              border: `1.5px solid ${colors.terracotta[200]}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: `0 2px 12px ${colors.terracotta[200]}60`,
            }}
          >
            <Search
              style={{
                width: "1.75rem",
                height: "1.75rem",
                color: colors.terracotta[500],
                strokeWidth: 1.75,
              }}
            />
          </div>
        </div>

        {/* Hint chip */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.3rem",
            padding: "0.2rem 0.65rem",
            borderRadius: "9999px",
            background: `${colors.terracotta[500]}10`,
            border: `1px solid ${colors.terracotta[300]}50`,
            marginBottom: "0.6rem",
          }}
        >
          <div
            style={{
              width: "5px",
              height: "5px",
              borderRadius: "50%",
              background: `linear-gradient(135deg, ${colors.terracotta[400]}, ${colors.sand[500]})`,
            }}
          />
          <span
            style={{
              fontSize: "0.6875rem",
              fontWeight: 700,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              color: colors.terracotta[600],
            }}
          >
            Ready to search
          </span>
        </div>

        <p style={{ fontSize: "0.9375rem", fontWeight: 700, color: textPrimary, margin: 0 }}>
          Start typing to search
        </p>
        <p
          style={{
            fontSize: "0.8125rem",
            marginTop: "0.35rem",
            color: textTertiary,
            textAlign: "center",
            maxWidth: "18rem",
            lineHeight: 1.5,
          }}
        >
          Search by project name or team name
        </p>
      </div>
    </>
  );
};

export default EmptyState;