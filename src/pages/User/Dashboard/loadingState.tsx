import React from "react";
import { DashboardSkeleton } from "@/components/skeleton";

const LoadingState: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-start justify-center p-6">
      <DashboardSkeleton />
    </div>
  );
};

export default LoadingState;