import { TaskStatus } from "@/types/index";

export const mapBackendStatusToUI = (status: string): TaskStatus => {
  switch (status) {
    case "ASSIGNED":
    case "ACCEPTED":
      return "assigned";

    case "IN_PROGRESS":
      return "in_progress";

    case "SUBMITTED":
    case "READY_FOR_REVIEW":
    case "UNDER_REVIEW":
      return "under_review";

    case "COMPLETED":
      return "completed";

    case "BLOCKED":
      return "blocked";

    case "NEGOTIATION":
      return "changes_requested";

    case "FAILED":
    case "MISSED":
      return "blocked";

    default:
      return "backlog";
  }
};
