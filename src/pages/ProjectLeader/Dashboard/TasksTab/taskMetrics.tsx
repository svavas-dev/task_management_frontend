// @/pages/ProjectLeader/Dashboard/TasksTab/taskMetrics.tsx
import React from "react";
import { motion } from "framer-motion";
import { CheckSquare, TrendingUp, Clock, AlertCircle, RefreshCw } from "lucide-react";

interface TaskMetricsProps {
  loading: boolean;
  metrics: {
    total: number;
    completed: number;
    inProgress: number;
    overdue: number;
  };
}

const TaskMetrics: React.FC<TaskMetricsProps> = ({ loading, metrics }) => {
  const metricsData = [
    {
      label: "Total Tasks",
      value: metrics.total,
      icon: <CheckSquare size={20} />,
      color: "from-[#8B4513] to-[#A0522D]",
    },
    {
      label: "Completed",
      value: metrics.completed,
      icon: <TrendingUp size={20} />,
      color: "from-[#228B22] to-[#32CD32]",
    },
    {
      label: "In Progress",
      value: metrics.inProgress,
      icon: <Clock size={20} />,
      color: "from-[#D2691E] to-[#F4A460]",
    },
    {
      label: "Overdue",
      value: metrics.overdue,
      icon: <AlertCircle size={20} />,
      color: "from-[#B22222] to-[#FF6347]",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {loading ? (
        <div className="col-span-4 flex justify-center items-center h-32">
          <RefreshCw className="animate-spin text-[#8B4513]" size={24} />
          <span className="ml-2 text-[#8B4513]">Loading metrics...</span>
        </div>
      ) : (
        <>
          {metricsData.map((metric, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white/50 p-4 rounded-xl backdrop-blur-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#8B4513]">{metric.label}</p>
                  <p className="text-2xl font-bold text-[#2C1810]">
                    {metric.value}
                  </p>
                </div>
                <div
                  className={`p-2 rounded-lg bg-gradient-to-br ${metric.color}`}
                >
                  <div className="text-white">{metric.icon}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </>
      )}
    </div>
  );
};

export default TaskMetrics;