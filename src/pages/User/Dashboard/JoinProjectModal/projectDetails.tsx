// @/pages/User/Dashboard/JoinProjectModal/projectDetails.tsx
import React from "react";
import { motion } from "framer-motion";
import {
  Folder,
  Users,
  Calendar,
  FileText,
  Tag,
  CheckCircle,
  Loader2,
  ChevronRight,
  Target,
  Compass,
  HelpCircle,
} from "lucide-react";
import { colors, ProjectDetails as ProjectDetailsType } from "@/pages/User/Dashboard/JoinProjectModal/types";

interface ProjectDetailsProps {
  project: ProjectDetailsType;
  isLoading: boolean;
  onBack: () => void;
  onJoin: (projectId: string) => void;
  isJoining: boolean;
}

const formatProjectPhase = (phase?: string) => {
  if (!phase) return "";
  switch (phase.toLowerCase()) {
    case "ideation": return "Problem Identification & Validation";
    case "initiation": return "Ideation & Concept Validation";
    case "planning": return "Proof of Concept (PoC)";
    case "early_execution":
    case "execution_phase1":
    case "execution1": return "Prototype";
    case "active_development":
    case "execution_phase2":
    case "execution2": return "Pilot";
    case "monitoring_control":
    case "control_monitoring":
    case "monitoring": return "Deployment";
    default: return phase.charAt(0).toUpperCase() + phase.slice(1).toLowerCase().replace(/_/g, ' ');
  }
};

const formatProjectType = (type?: string) => {
  if (!type) return "";
  switch (type.toUpperCase()) {
    case "PRODUCT": return "Product Development";
    case "SERVICE": return "Service Delivery";
    case "RESEARCH_INNOVATION": return "Research & Innovation";
    default: return type;
  }
};

const ProjectDetails: React.FC<ProjectDetailsProps> = ({
  project,
  isLoading,
  onBack,
  onJoin,
  isJoining,
}) => {
  if (isLoading) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "4rem 0",
        }}
      >
        <div style={{ position: "relative" }}>
          <Loader2
            style={{
              width: "3rem",
              height: "3rem",
              animation: "spin 1s linear infinite",
              color: colors.primary,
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
          Loading project details...
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Project Header Card */}
      <div
        style={{
          position: "relative",
          borderRadius: "0.75rem",
          padding: "1.25rem",
          overflow: "hidden",
          background: `linear-gradient(135deg, ${colors.surface}, ${colors.cardBg})`,
          border: `1px solid ${colors.border}`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.1,
            backgroundImage: `radial-gradient(${colors.primary}20 1px, transparent 1px)`,
            backgroundSize: "20px 20px",
          }}
        />

        <div style={{ position: "relative" }}>
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "1rem",
              }}
            >
              <div
                style={{
                  width: "4rem",
                  height: "4rem",
                  borderRadius: "0.75rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: `0 8px 16px ${colors.primary}30`,
                  background: colors.gradientPrimary,
                }}
              >
                <Folder
                  style={{
                    width: "2rem",
                    height: "2rem",
                    color: "white",
                  }}
                />
              </div>

              <div>
                <h2
                  style={{
                    fontSize: "1.5rem",
                    fontWeight: 700,
                    marginBottom: "0.5rem",
                    color: colors.textPrimary,
                  }}
                >
                  {project.projectTitle}
                </h2>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "0.75rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.375rem",
                    }}
                  >
                    <Users
                      style={{
                        width: "1rem",
                        height: "1rem",
                        color: colors.primary,
                      }}
                    />
                    <span
                      style={{
                        fontSize: "0.875rem",
                        color: colors.textSecondary,
                      }}
                    >
                      {project.Teamname}
                    </span>
                  </div>
                  <span
                    style={{
                      width: "0.25rem",
                      height: "0.25rem",
                      borderRadius: "50%",
                      backgroundColor: colors.divider,
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.375rem",
                    }}
                  >
                    <Calendar
                      style={{
                        width: "1rem",
                        height: "1rem",
                        color: colors.primary,
                      }}
                    />
                    <span
                      style={{
                        fontSize: "0.875rem",
                        color: colors.textSecondary,
                      }}
                    >
                      {project.createdAt}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: "0.375rem",
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  padding: "0.375rem 0.75rem",
                  borderRadius: "9999px",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  backgroundColor: `${colors.primary}12`,
                  color: colors.primary,
                  border: `1px solid ${colors.border}`,
                  textAlign: "center",
                }}
              >
                {project.projectCategory}
              </span>
              {project.projectType && (
                <span
                  style={{
                    padding: "0.375rem 0.75rem",
                    borderRadius: "9999px",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    backgroundColor: `${colors.secondary}12`,
                    color: colors.secondary,
                    border: `1px solid rgba(180, 83, 9, 0.25)`,
                    textAlign: "center",
                  }}
                >
                  {formatProjectType(project.projectType)}
                </span>
              )}
              {project.projectPhase && (
                <span
                  style={{
                    padding: "0.375rem 0.75rem",
                    borderRadius: "9999px",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    backgroundColor: `${colors.success}12`,
                    color: colors.success,
                    border: `1px solid rgba(16, 185, 129, 0.25)`,
                    textAlign: "center",
                  }}
                >
                  {formatProjectPhase(project.projectPhase)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Description */}
      <div
        style={{
          padding: "1.25rem",
          borderRadius: "0.75rem",
          backgroundColor: colors.cardBg,
          border: `1px solid ${colors.border}`,
        }}
      >
        <h4
          style={{
            fontSize: "0.875rem",
            fontWeight: 600,
            marginBottom: "0.75rem",
            display: "flex",
            alignItems: "center",
            gap: "0.375rem",
            color: colors.textPrimary,
          }}
        >
          <FileText
            style={{
              width: "1rem",
              height: "1rem",
              color: colors.primary,
            }}
          />
          About the Project
        </h4>
        <p
          style={{
            fontSize: "0.875rem",
            lineHeight: "1.5",
            margin: 0,
            color: colors.textSecondary,
          }}
        >
          {project.description}
        </p>
      </div>

      {/* Aim */}
      {project.aim && (
        <div
          style={{
            padding: "1.25rem",
            borderRadius: "0.75rem",
            backgroundColor: colors.cardBg,
            border: `1px solid ${colors.border}`,
          }}
        >
          <h4
            style={{
              fontSize: "0.875rem",
              fontWeight: 600,
              marginBottom: "0.75rem",
              display: "flex",
              alignItems: "center",
              gap: "0.375rem",
              color: colors.textPrimary,
            }}
          >
            <Target
              style={{
                width: "1rem",
                height: "1rem",
                color: colors.primary,
              }}
            />
            Project Aim & Objectives
          </h4>
          <p
            style={{
              fontSize: "0.875rem",
              lineHeight: "1.5",
              margin: 0,
              color: colors.textSecondary,
            }}
          >
            {project.aim}
          </p>
        </div>
      )}

      {/* Problem Statement */}
      {project.problemIdentified && (
        <div
          style={{
            padding: "1.25rem",
            borderRadius: "0.75rem",
            backgroundColor: colors.cardBg,
            border: `1px solid ${colors.border}`,
          }}
        >
          <h4
            style={{
              fontSize: "0.875rem",
              fontWeight: 600,
              marginBottom: "0.75rem",
              display: "flex",
              alignItems: "center",
              gap: "0.375rem",
              color: colors.textPrimary,
            }}
          >
            <HelpCircle
              style={{
                width: "1rem",
                height: "1rem",
                color: colors.primary,
              }}
            />
            Problem Statement
          </h4>
          <p
            style={{
              fontSize: "0.875rem",
              lineHeight: "1.5",
              margin: 0,
              color: colors.textSecondary,
            }}
          >
            {project.problemIdentified}
          </p>
        </div>
      )}

      {/* Vision & Mission */}
      {(project.vision || project.mission) && (
        <div
          style={{
            padding: "1.25rem",
            borderRadius: "0.75rem",
            backgroundColor: colors.cardBg,
            border: `1px solid ${colors.border}`,
            display: "grid",
            gridTemplateColumns: project.vision && project.mission ? "1fr 1fr" : "1fr",
            gap: "1.25rem",
          }}
        >
          {project.vision && (
            <div>
              <h4
                style={{
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  marginBottom: "0.5rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.375rem",
                  color: colors.textPrimary,
                }}
              >
                <Compass
                  style={{
                    width: "1rem",
                    height: "1rem",
                    color: colors.primary,
                  }}
                />
                Vision
              </h4>
              <p
                style={{
                  fontSize: "0.8125rem",
                  lineHeight: "1.5",
                  margin: 0,
                  color: colors.textSecondary,
                }}
              >
                {project.vision}
              </p>
            </div>
          )}
          {project.mission && (
            <div>
              <h4
                style={{
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  marginBottom: "0.5rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.375rem",
                  color: colors.textPrimary,
                }}
              >
                <Compass
                  style={{
                    width: "1rem",
                    height: "1rem",
                    color: colors.primary,
                  }}
                />
                Mission
              </h4>
              <p
                style={{
                  fontSize: "0.8125rem",
                  lineHeight: "1.5",
                  margin: 0,
                  color: colors.textSecondary,
                }}
              >
                {project.mission}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Technologies & Members Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1rem",
        }}
      >
        {project.technologies && project.technologies.length > 0 && (
          <div
            style={{
              padding: "1.25rem",
              borderRadius: "0.75rem",
              backgroundColor: colors.cardBg,
              border: `1px solid ${colors.border}`,
            }}
          >
            <h4
              style={{
                fontSize: "0.875rem",
                fontWeight: 600,
                marginBottom: "0.75rem",
                display: "flex",
                alignItems: "center",
                gap: "0.375rem",
                color: colors.textPrimary,
              }}
            >
              <Tag
                style={{
                  width: "1rem",
                  height: "1rem",
                  color: colors.primary,
                }}
              />
              Technologies
            </h4>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.5rem",
              }}
            >
              {project.technologies.map((tech, index) => (
                <span
                  key={index}
                  style={{
                    padding: "0.375rem 0.75rem",
                    borderRadius: "0.5rem",
                    fontSize: "0.75rem",
                    fontWeight: 500,
                    backgroundColor: `${colors.primary}08`,
                    color: colors.primary,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}

        {project.members && project.members.length > 0 && (
          <div
            style={{
              padding: "1.25rem",
              borderRadius: "0.75rem",
              backgroundColor: colors.cardBg,
              border: `1px solid ${colors.border}`,
            }}
          >
            <h4
              style={{
                fontSize: "0.875rem",
                fontWeight: 600,
                marginBottom: "0.75rem",
                display: "flex",
                alignItems: "center",
                gap: "0.375rem",
                color: colors.textPrimary,
              }}
            >
              <Users
                style={{
                  width: "1rem",
                  height: "1rem",
                  color: colors.primary,
                }}
              />
              Team Members ({project.members.length})
            </h4>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
              }}
            >
              {project.members.slice(0, 3).map((member, index) => (
                <div
                  key={index}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "0.5rem",
                    borderRadius: "0.5rem",
                    backgroundColor: colors.surface,
                  }}
                >
                  <div
                    style={{
                      width: "2rem",
                      height: "2rem",
                      borderRadius: "0.5rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      background: colors.gradientSecondary,
                      color: "white",
                    }}
                  >
                    {member.name?.charAt(0) || "U"}
                  </div>
                  <div>
                    <p
                      style={{
                        fontSize: "0.875rem",
                        fontWeight: 500,
                        margin: 0,
                        color: colors.textPrimary,
                      }}
                    >
                      {member.name}
                    </p>
                    <p
                      style={{
                        fontSize: "0.75rem",
                        margin: 0,
                        color: colors.textTertiary,
                      }}
                    >
                      {member.role || "Member"}
                    </p>
                  </div>
                </div>
              ))}
              {project.members.length > 3 && (
                <p
                  style={{
                    fontSize: "0.75rem",
                    textAlign: "center",
                    marginTop: "0.5rem",
                    color: colors.textTertiary,
                  }}
                >
                  +{project.members.length - 3} more members
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div
        style={{
          display: "flex",
          gap: "0.75rem",
          paddingTop: "0.5rem",
        }}
      >
        <motion.button
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={onBack}
          style={{
            flex: 1,
            padding: "0.75rem 1rem",
            borderRadius: "0.75rem",
            fontSize: "0.875rem",
            fontWeight: 500,
            transition: "all 150ms",
            backgroundColor: colors.highlight,
            border: `1px solid ${colors.border}`,
            color: colors.textPrimary,
            cursor: "pointer",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = colors.activeHighlight)
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = colors.highlight)
          }
        >
          Back to Search
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onJoin(project.id)}
          disabled={isJoining}
          style={{
            flex: 1,
            padding: "0.75rem 1rem",
            borderRadius: "0.75rem",
            fontSize: "0.875rem",
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.5rem",
            background: colors.gradientPrimary,
            color: "white",
            boxShadow: `0 8px 16px ${colors.primary}30`,
            opacity: isJoining ? 0.8 : 1,
            border: "none",
            cursor: isJoining ? "not-allowed" : "pointer",
          }}
        >
          {isJoining ? (
            <>
              <Loader2
                style={{
                  width: "1rem",
                  height: "1rem",
                  animation: "spin 1s linear infinite",
                }}
              />
              Sending Request...
            </>
          ) : (
            <>
              <CheckCircle style={{ width: "1rem", height: "1rem" }} />
              Send Join Request
              <ChevronRight
                style={{
                  width: "1rem",
                  height: "1rem",
                  marginLeft: "auto",
                }}
              />
            </>
          )}
        </motion.button>
      </div>

      {/* Success Message */}
      {isJoining && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            marginTop: "0.75rem",
            padding: "0.75rem",
            borderRadius: "0.5rem",
            textAlign: "center",
            fontSize: "0.875rem",
            backgroundColor: `${colors.success}12`,
            color: colors.success,
            border: `1px solid ${colors.success}30`,
          }}
        >
          Request sent! Closing...
        </motion.div>
      )}
    </div>
  );
};

export default ProjectDetails;