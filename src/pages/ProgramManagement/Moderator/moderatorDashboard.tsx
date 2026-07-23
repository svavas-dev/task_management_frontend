import { motion } from "framer-motion";
import { LogOut, Users, BookOpen, CheckCircle, Clock, ChevronRight } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const ModeratorDashboard = () => {
  const { logout } = useAuth();

  const stats = [
    { name: "Pending Assessments", value: "12", icon: Clock, color: "text-amber-500", bg: "bg-amber-100" },
    { name: "Reviewed Submissions", value: "48", icon: CheckCircle, color: "text-green-500", bg: "bg-green-100" },
    { name: "Active Programs", value: "3", icon: BookOpen, color: "text-blue-500", bg: "bg-blue-100" },
    { name: "Faculty Assigned", value: "24", icon: Users, color: "text-purple-500", bg: "bg-purple-100" },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-gray-900">Moderator Dashboard</h1>
          </div>
          <button
            onClick={() => logout()}
            className="flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign out
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Welcome back, Moderator</h2>
            <p className="mt-1 text-sm text-gray-500">Here is what's happening with your programs today.</p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white overflow-hidden shadow-sm shadow-gray-200/50 rounded-2xl border border-gray-100"
              >
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className={`p-3 rounded-xl ${stat.bg}`}>
                        <stat.icon className={`w-6 h-6 ${stat.color}`} />
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">{stat.name}</dt>
                        <dd>
                          <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-200">
              <h3 className="text-lg font-medium leading-6 text-gray-900">Recent Activity</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {[1, 2, 3].map((i) => (
                <div key={i} className="px-6 py-4 hover:bg-gray-50 transition-colors cursor-pointer group flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-900">Program Assessment #{1000 + i} submitted</span>
                    <span className="text-sm text-gray-500">2 hours ago • Requires your review</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
                </div>
              ))}
            </div>
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 text-center">
              <button className="text-sm font-medium text-green-600 hover:text-green-700 transition-colors">
                View all activity
              </button>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default ModeratorDashboard;
