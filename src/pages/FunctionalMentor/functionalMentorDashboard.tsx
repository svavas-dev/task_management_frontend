import React, { useState } from 'react';
import { 
  Award, 
  Eye, 
  MessageSquare, 
  ThumbsUp,
  AlertCircle,
  TrendingUp,
  FileText,
  ChevronRight,
  Star,
  BookOpen,
  Video,
  Download,
  Filter,
  Plus,
  Share2,
  CheckCircle} from 'lucide-react';
import { motion } from 'framer-motion';

interface FunctionalMentorDashboardProps {
  projectId: string;
}

const FunctionalMentorDashboard: React.FC<FunctionalMentorDashboardProps> = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'feedback' | 'team'>('overview');

  // Mock data for mentor
  const tasksToReview = [
    { id: '1', title: 'API Design Documentation', member: 'Sam Rivera', submitted: '2 hours ago' },
    { id: '2', title: 'Database Schema Design', member: 'Taylor Swift', submitted: '1 day ago' },
    { id: '3', title: 'User Interface Mockups', member: 'Alex Johnson', submitted: '2 days ago' },
  ];

  const teamPerformance = [
    { id: '1', name: 'Alex Johnson', role: 'UI/UX Designer', quality: 95, speed: 88, collaboration: 92 },
    { id: '2', name: 'Sam Rivera', role: 'Frontend Developer', quality: 90, speed: 95, collaboration: 88 },
    { id: '3', name: 'Taylor Swift', role: 'Backend Developer', quality: 92, speed: 85, collaboration: 90 },
    { id: '4', name: 'Jordan Lee', role: 'DevOps Engineer', quality: 88, speed: 90, collaboration: 85 },
  ];

  const mentorSuggestions = [
    { id: '1', area: 'Code Quality', suggestion: 'Implement more unit tests for critical modules', priority: 'high' },
    { id: '2', area: 'User Experience', suggestion: 'Add accessibility features to the design system', priority: 'medium' },
    { id: '3', area: 'Performance', suggestion: 'Optimize database queries for better response time', priority: 'high' },
    { id: '4', area: 'Documentation', suggestion: 'Add API documentation with examples', priority: 'low' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Message for Mentor */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-100 dark:border-purple-900/30 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
              <Award className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Mentor Dashboard</h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Guide the team, provide expert feedback, and help improve project quality.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 text-sm rounded-full">
              Industry Expert
            </div>
            <div className="px-3 py-1 bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 text-sm rounded-full">
              10+ years experience
            </div>
          </div>
        </div>
      </div>

      {/* Mentor Tabs */}
      <div className="flex space-x-1 border-b border-gray-200 dark:border-gray-700">
        {(['overview', 'feedback', 'team'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors ${
              activeTab === tab
                ? 'border-purple-500 text-purple-600 dark:text-purple-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tasks to Review */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Tasks to Review</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Provide feedback on submitted work</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                      <span className="text-sm font-medium text-purple-600 dark:text-purple-400">
                        {tasksToReview.length} pending
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {tasksToReview.map((task, index) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg">
                          <Eye className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white">{task.title}</h4>
                          <div className="flex items-center space-x-3 mt-1">
                            <span className="text-sm text-gray-600 dark:text-gray-400">By {task.member}</span>
                            <span className="text-xs text-gray-500 dark:text-gray-500">
                              Submitted {task.submitted}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 text-sm rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/50">
                          Review
                        </button>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Mentor Suggestions */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Your Suggestions</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Areas for improvement and recommendations</p>
                </div>
                <Plus className="w-5 h-5 text-purple-500" />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mentorSuggestions.map((suggestion, index) => (
                  <motion.div
                    key={suggestion.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`p-4 rounded-lg border ${
                      suggestion.priority === 'high' 
                        ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' 
                        : suggestion.priority === 'medium'
                        ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                        : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">{suggestion.area}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{suggestion.suggestion}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        suggestion.priority === 'high' 
                          ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300' 
                          : suggestion.priority === 'medium'
                          ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                          : 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'
                      }`}>
                        {suggestion.priority}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <span className="text-xs text-gray-500 dark:text-gray-500">Click to share with team</span>
                      <button className="text-xs text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300">
                        Share
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Mentor Stats */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Your Impact</h3>
                <TrendingUp className="w-5 h-5 text-green-500" />
              </div>
              
              <div className="space-y-4">
                {[
                  { label: 'Feedback Provided', value: 24, icon: MessageSquare, color: 'text-blue-500' },
                  { label: 'Issues Identified', value: 18, icon: AlertCircle, color: 'text-red-500' },
                  { label: 'Best Practices Shared', value: 32, icon: ThumbsUp, color: 'text-green-500' },
                  { label: 'Team Rating', value: '4.8/5.0', icon: Star, color: 'text-yellow-500' },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div key={stat.label} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${stat.color.replace('text-', 'bg-')} bg-opacity-10`}>
                          <Icon className={`w-4 h-4 ${stat.color}`} />
                        </div>
                        <span className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</span>
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white">{stat.value}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Feedback */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Feedback</h3>
              <div className="space-y-3">
                {[
                  { label: 'Excellent Work', emoji: '👏', color: 'bg-green-100 text-green-800' },
                  { label: 'Needs Improvement', emoji: '📝', color: 'bg-yellow-100 text-yellow-800' },
                  { label: 'Ask for Clarification', emoji: '❓', color: 'bg-blue-100 text-blue-800' },
                  { label: 'Security Concern', emoji: '🔒', color: 'bg-red-100 text-red-800' },
                ].map((feedback) => (
                  <button
                    key={feedback.label}
                    className="flex items-center justify-between w-full p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-xl">{feedback.emoji}</span>
                      <span className="text-sm text-gray-700 dark:text-gray-300">{feedback.label}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </button>
                ))}
              </div>
            </div>

            {/* Mentor Resources */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Resources</h3>
              <div className="space-y-3">
                {[
                  { icon: BookOpen, label: 'Best Practices Guide' },
                  { icon: Video, label: 'Training Videos' },
                  { icon: FileText, label: 'Feedback Templates' },
                  { icon: Download, label: 'Report Templates' },
                ].map((resource) => {
                  const Icon = resource.icon;
                  return (
                    <button
                      key={resource.label}
                      className="flex items-center w-full p-2 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg"
                    >
                      <Icon className="w-4 h-4 mr-3 text-purple-500" />
                      <span className="text-sm">{resource.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'team' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Team Performance Analysis</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Track individual performance metrics</p>
            </div>
            <Download className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Team Member
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Code Quality
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Delivery Speed
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Collaboration
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {teamPerformance.map((member, index) => (
                  <motion.tr
                    key={member.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center text-white font-medium text-sm mr-3">
                          {member.name.charAt(0)}
                        </div>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {member.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm text-gray-600 dark:text-gray-400">{member.role}</span>
                    </td>
                    {['quality', 'speed', 'collaboration'].map((metric) => (
                      <td key={metric} className="px-4 py-4">
                        <div className="flex items-center">
                          <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2 mr-2">
                            <div
                              className={`h-2 rounded-full ${
                                (member[metric as keyof typeof member] as number) >= 90 ? 'bg-green-500' :
                                (member[metric as keyof typeof member] as number) >= 80 ? 'bg-yellow-500' :
                                'bg-red-500'
                              }`}
                              style={{ width: `${member[metric as keyof typeof member]}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {member[metric as keyof typeof member]}%
                          </span>
                        </div>
                      </td>
                    ))}
                    <td className="px-4 py-4">
                      <button className="text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300">
                        Provide Feedback
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'feedback' && (
        <div className="space-y-6">
          {/* Feedback History */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Feedback History</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Your recent feedback to the team</p>
              </div>
              <Filter className="w-5 h-5 text-gray-400" />
            </div>
            
            <div className="space-y-4">
              {[
                { member: 'Sam Rivera', feedback: 'Great job on the API documentation! Very thorough and well-structured.', time: 'Today, 2:30 PM', acknowledged: true },
                { member: 'Alex Johnson', feedback: 'Consider improving the color contrast for better accessibility.', time: 'Yesterday, 11:45 AM', acknowledged: true },
                { member: 'Taylor Swift', feedback: 'Database schema looks solid. Consider adding more indexes for performance.', time: '2 days ago', acknowledged: false },
                { member: 'Jordan Lee', feedback: 'Deployment process needs more error handling and logging.', time: '3 days ago', acknowledged: true },
              ].map((item, index) => (
                <motion.div
                  key={item.member}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white font-medium">
                        {item.member.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="font-medium text-gray-900 dark:text-white">{item.member}</h4>
                          {item.acknowledged && (
                            <div className="flex items-center text-xs text-green-600 dark:text-green-400">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Acknowledged
                            </div>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{item.feedback}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">{item.time}</p>
                      </div>
                    </div>
                    <button className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg">
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FunctionalMentorDashboard;