import React from "react";

export const SkeletonBlock: React.FC<{
  className?: string;
  width?: string;
  height?: string;
  borderRadius?: string;
}> = ({ className = "", width = "100%", height = "1rem", borderRadius = "0.375rem" }) => {
  return (
    <div
      className={`animate-pulse bg-gray-200 dark:bg-gray-700 ${className}`}
      style={{ width, height, borderRadius }}
    />
  );
};

export const TaskCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm animate-pulse space-y-3">
      <div className="flex justify-between items-center">
        <SkeletonBlock width="40px" height="16px" borderRadius="9999px" />
        <SkeletonBlock width="30px" height="12px" />
      </div>
      <SkeletonBlock width="85%" height="18px" />
      <SkeletonBlock width="100%" height="32px" />
      <div className="flex justify-between items-center pt-2 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <SkeletonBlock width="24px" height="24px" borderRadius="9999px" />
          <SkeletonBlock width="60px" height="12px" />
        </div>
        <SkeletonBlock width="50px" height="12px" />
      </div>
    </div>
  );
};

export const ProjectCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm animate-pulse space-y-4">
      <div className="flex justify-between items-start">
        <SkeletonBlock width="60%" height="20px" />
        <SkeletonBlock width="24px" height="24px" borderRadius="9999px" />
      </div>
      <SkeletonBlock width="90%" height="32px" />
      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <SkeletonBlock width="40px" height="12px" />
          <SkeletonBlock width="30px" height="12px" />
        </div>
        <SkeletonBlock width="100%" height="8px" borderRadius="9999px" />
      </div>
      <div className="flex justify-between items-center pt-3 border-t border-gray-100">
        <div className="flex -space-x-2">
          {[1, 2, 3].map((i) => (
            <SkeletonBlock key={i} width="24px" height="24px" borderRadius="9999px" className="border border-white" />
          ))}
        </div>
        <SkeletonBlock width="70px" height="16px" borderRadius="8px" />
      </div>
    </div>
  );
};

export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 p-6 animate-pulse w-full">
      {/* Header Skeleton */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <SkeletonBlock width="180px" height="28px" />
          <SkeletonBlock width="240px" height="16px" />
        </div>
        <div className="flex gap-2">
          <SkeletonBlock width="100px" height="40px" borderRadius="12px" />
          <SkeletonBlock width="100px" height="40px" borderRadius="12px" />
        </div>
      </div>

      {/* Grid for Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <ProjectCardSkeleton key={i} />
        ))}
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4 bg-white p-5 rounded-2xl border border-gray-200">
          <div className="flex justify-between items-center">
            <SkeletonBlock width="140px" height="20px" />
            <SkeletonBlock width="80px" height="16px" />
          </div>
          <div className="space-y-3 pt-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3 p-3 border border-gray-100 rounded-xl">
                <SkeletonBlock width="20px" height="20px" borderRadius="4px" />
                <div className="flex-grow space-y-2">
                  <SkeletonBlock width="40%" height="14px" />
                  <SkeletonBlock width="70%" height="10px" />
                </div>
                <SkeletonBlock width="60px" height="16px" borderRadius="6px" />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-gray-200 space-y-4">
            <SkeletonBlock width="100px" height="18px" />
            <SkeletonBlock width="100%" height="100px" borderRadius="12px" />
          </div>
          <div className="bg-white p-5 rounded-2xl border border-gray-200 space-y-4">
            <SkeletonBlock width="120px" height="18px" />
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex justify-between items-center">
                  <SkeletonBlock width="60px" height="12px" />
                  <SkeletonBlock width="40px" height="12px" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const TeamMemberSkeleton: React.FC = () => {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 shadow-sm animate-pulse">
          <SkeletonBlock width="40px" height="40px" borderRadius="9999px" />
          <div className="flex-grow space-y-2">
            <SkeletonBlock width="120px" height="16px" />
            <SkeletonBlock width="80px" height="12px" />
          </div>
          <div className="space-y-2 items-end flex flex-col">
            <SkeletonBlock width="60px" height="16px" borderRadius="9999px" />
            <SkeletonBlock width="40px" height="12px" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white animate-pulse w-full">
      <div className="bg-gray-50 p-4 border-b border-gray-200 flex justify-between">
        <SkeletonBlock width="30%" height="16px" />
        <SkeletonBlock width="15%" height="16px" />
        <SkeletonBlock width="10%" height="16px" />
      </div>
      <div className="divide-y divide-gray-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="p-4 flex justify-between items-center">
            <div className="flex items-center gap-3 w-1/3">
              <SkeletonBlock width="24px" height="24px" borderRadius="6px" />
              <SkeletonBlock width="70%" height="14px" />
            </div>
            <SkeletonBlock width="15%" height="14px" />
            <SkeletonBlock width="10%" height="14px" />
          </div>
        ))}
      </div>
    </div>
  );
};

export const ProjectsPageSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 p-6 animate-pulse w-full">
      <div className="flex justify-between items-center">
        <SkeletonBlock width="180px" height="28px" />
        <SkeletonBlock width="120px" height="40px" borderRadius="12px" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <ProjectCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
};

export const CalendarPageSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 p-6 animate-pulse w-full">
      <div className="lg:col-span-3 space-y-4">
        <div className="flex justify-between items-center">
          <SkeletonBlock width="200px" height="24px" />
          <div className="flex gap-2">
            <SkeletonBlock width="80px" height="32px" />
            <SkeletonBlock width="80px" height="32px" />
          </div>
        </div>
        <div className="grid grid-cols-7 gap-2 bg-white p-4 rounded-2xl border border-gray-200">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <SkeletonBlock key={i} width="100%" height="20px" />
          ))}
          {Array.from({ length: 35 }).map((_, i) => (
            <SkeletonBlock key={i} width="100%" height="80px" borderRadius="8px" />
          ))}
        </div>
      </div>
      <div className="space-y-4 bg-white p-5 rounded-2xl border border-gray-200 h-fit">
        <SkeletonBlock width="120px" height="20px" />
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-3 bg-gray-55/20 rounded-xl space-y-2">
            <SkeletonBlock width="40px" height="12px" />
            <SkeletonBlock width="80%" height="14px" />
            <SkeletonBlock width="60%" height="10px" />
          </div>
        ))}
      </div>
    </div>
  );
};

export const TasksPageSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 p-6 animate-pulse w-full">
      <div className="flex justify-between items-center">
        <SkeletonBlock width="120px" height="28px" />
        <SkeletonBlock width="100px" height="40px" borderRadius="12px" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5].map((col) => (
          <div key={col} className="space-y-3 bg-gray-55/20 p-3 rounded-2xl border border-gray-200">
            <SkeletonBlock width="60%" height="18px" />
            {[1, 2, 3].map((card) => (
              <TaskCardSkeleton key={card} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const SettingsPageSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-6 animate-pulse w-full">
      <div className="space-y-2 bg-white p-4 rounded-2xl border border-gray-200 h-fit">
        {[1, 2, 3, 4, 5].map((i) => (
          <SkeletonBlock key={i} width="100%" height="40px" borderRadius="8px" />
        ))}
      </div>
      <div className="md:col-span-3 bg-white p-6 rounded-2xl border border-gray-200 space-y-6">
        <SkeletonBlock width="150px" height="24px" />
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-2">
              <SkeletonBlock width="100px" height="14px" />
              <SkeletonBlock width="100%" height="40px" borderRadius="8px" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ProfilePageSkeleton: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6 animate-pulse w-full">
      <div className="relative bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <SkeletonBlock width="100%" height="160px" borderRadius="0" />
        <div className="p-6 pt-16 relative flex flex-col items-center sm:items-start sm:flex-row gap-6">
          <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 sm:translate-x-0 sm:left-6">
            <SkeletonBlock width="120px" height="120px" borderRadius="9999px" className="border-4 border-white" />
          </div>
          <div className="text-center sm:text-left space-y-2 flex-grow mt-4 sm:mt-0">
            <SkeletonBlock width="200px" height="24px" />
            <SkeletonBlock width="150px" height="14px" />
          </div>
        </div>
      </div>
      <div className="bg-white p-6 rounded-2xl border border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="space-y-2">
            <SkeletonBlock width="80px" height="14px" />
            <SkeletonBlock width="100%" height="40px" borderRadius="8px" />
          </div>
        ))}
      </div>
    </div>
  );
};

export const TaskDetailPageSkeleton: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6 animate-pulse w-full">
      <SkeletonBlock width="150px" height="16px" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 space-y-4">
          <SkeletonBlock width="80%" height="28px" />
          <SkeletonBlock width="100%" height="120px" borderRadius="12px" />
          <div className="space-y-3 pt-4 border-t border-gray-100">
            <SkeletonBlock width="140px" height="18px" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-3">
                <SkeletonBlock width="20px" height="20px" borderRadius="4px" />
                <SkeletonBlock width="70%" height="16px" />
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-200 space-y-4 h-fit">
          <SkeletonBlock width="100px" height="18px" />
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex justify-between py-2 border-b border-gray-100">
              <SkeletonBlock width="80px" height="12px" />
              <SkeletonBlock width="60px" height="12px" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ProjectLogsSkeleton: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6 animate-pulse w-full">
      <SkeletonBlock width="150px" height="24px" />
      <div className="relative border-l-2 border-gray-200 pl-6 ml-4 space-y-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="relative space-y-2">
            <div className="absolute -left-[31px] top-1">
              <SkeletonBlock width="10px" height="10px" borderRadius="9999px" className="border-2 border-white bg-gray-200" />
            </div>
            <SkeletonBlock width="100px" height="12px" />
            <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2">
              <SkeletonBlock width="60%" height="16px" />
              <SkeletonBlock width="80%" height="12px" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SprintManagerSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 p-6 animate-pulse w-full">
      <div className="flex justify-between items-center">
        <SkeletonBlock width="180px" height="28px" />
        <SkeletonBlock width="120px" height="40px" borderRadius="12px" />
      </div>
      <div className="bg-white p-5 rounded-2xl border border-gray-200 space-y-4">
        <div className="flex justify-between">
          <SkeletonBlock width="150px" height="20px" />
          <SkeletonBlock width="80px" height="12px" />
        </div>
        <SkeletonBlock width="100%" height="12px" borderRadius="9999px" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 bg-white p-5 rounded-2xl border border-gray-200 space-y-4">
          <SkeletonBlock width="130px" height="20px" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <TaskCardSkeleton key={i} />
            ))}
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-200 space-y-4">
          <SkeletonBlock width="110px" height="20px" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-3 bg-gray-55/20 rounded-xl space-y-2">
                <SkeletonBlock width="80%" height="14px" />
                <SkeletonBlock width="40%" height="10px" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
