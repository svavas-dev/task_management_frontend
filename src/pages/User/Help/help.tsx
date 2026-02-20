// @/pages/User/Help/index.tsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HelpCircle,
  Search,
  ChevronDown,
  ChevronRight,
  Mail,
  MessageSquare,
  FileText,
  BookOpen,
  ThumbsUp,
  ThumbsDown,
  Send,
  Check,
  X,
  Clock,
  Users,
  Shield,
  Settings,
  Globe,
  Lock,
  Award
} from "lucide-react";

// Elegant brown color palette
const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  info: "rgb(138, 158, 188)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.03)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  gradientPrimary: "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary: "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientLight: "linear-gradient(to right, rgba(251, 247, 242, 0.9), rgba(245, 240, 233, 0.7))",
};

// Types
interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  helpful?: number;
  notHelpful?: number;
}

interface Guide {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  readTime: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  url: string;
}

interface SupportTicket {
  subject: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  message: string;
}


// FAQ Data
const FAQ_CATEGORIES = [
  { id: 'all', label: 'All Questions', icon: HelpCircle },
  { id: 'getting-started', label: 'Getting Started', icon: BookOpen },
  { id: 'projects', label: 'Projects', icon: FileText },
  { id: 'team', label: 'Team Collaboration', icon: Users },
  { id: 'account', label: 'Account & Billing', icon: Shield },
  { id: 'technical', label: 'Technical Support', icon: Settings },
];

const FAQS: FAQ[] = [
  {
    id: '1',
    question: 'How do I create a new project?',
    answer: 'To create a new project, click on the "New Project" button on your dashboard. Fill in the project details including team name, project title, and category. Once created, you can invite team members and start collaborating.',
    category: 'getting-started',
    helpful: 45,
    notHelpful: 3,
  },
  {
    id: '2',
    question: 'How do I invite team members to my project?',
    answer: 'Navigate to your project dashboard and click on the "Team" section. You\'ll find an "Invite Members" button where you can enter email addresses of team members. They will receive an invitation email with instructions to join.',
    category: 'team',
    helpful: 38,
    notHelpful: 2,
  },
  {
    id: '3',
    question: 'What is the difference between a parent task and a subtask?',
    answer: 'Parent tasks are high-level objectives that can be broken down into smaller, manageable subtasks. Subtasks help track progress at a granular level and can be assigned to different team members. All subtasks must be completed before the parent task can be marked as done.',
    category: 'projects',
    helpful: 52,
    notHelpful: 4,
  },
  {
    id: '4',
    question: 'How do I track project progress?',
    answer: 'Each project has a progress bar that shows overall completion based on tasks. You can view detailed progress in the project dashboard, including task completion rates, team performance metrics, and timeline tracking.',
    category: 'projects',
    helpful: 41,
    notHelpful: 1,
  },
  {
    id: '5',
    question: 'How do I reset my password?',
    answer: 'Go to the login page and click "Forgot Password". Enter your email address and you\'ll receive a password reset link. Follow the instructions to create a new password.',
    category: 'account',
    helpful: 67,
    notHelpful: 5,
  },
  {
    id: '6',
    question: 'Can I export project data?',
    answer: 'Yes, you can export project data including tasks, timelines, and reports. Go to Project Settings and look for the "Export Data" option. You can choose from various formats including CSV, PDF, and Excel.',
    category: 'projects',
    helpful: 29,
    notHelpful: 2,
  },
  {
    id: '7',
    question: 'How do I change my notification settings?',
    answer: 'Click on your profile picture, go to "Settings", then "Notifications". Here you can customize which notifications you receive and how you receive them (email, in-app, or both).',
    category: 'account',
    helpful: 33,
    notHelpful: 1,
  },
  {
    id: '8',
    question: 'What happens when I mark a task as blocked?',
    answer: 'When you mark a task as blocked, it notifies the project manager and relevant team members. You\'ll be prompted to provide a reason and details about the blocker. The team can then work together to resolve it.',
    category: 'projects',
    helpful: 27,
    notHelpful: 0,
  },
];

// Guides Data
const GUIDES: Guide[] = [
  {
    id: '1',
    title: 'Getting Started with Project Management',
    description: 'Learn the basics of creating and managing projects on our platform.',
    icon: <BookOpen className="w-6 h-6" />,
    readTime: '5 min',
    difficulty: 'beginner',
    url: '/guides/getting-started',
  },
  {
    id: '2',
    title: 'Advanced Task Management',
    description: 'Master subtasks, dependencies, and workflow optimization.',
    icon: <Settings className="w-6 h-6" />,
    readTime: '8 min',
    difficulty: 'intermediate',
    url: '/guides/advanced-tasks',
  },
  {
    id: '3',
    title: 'Team Collaboration Best Practices',
    description: 'Tips for effective team communication and collaboration.',
    icon: <Users className="w-6 h-6" />,
    readTime: '6 min',
    difficulty: 'beginner',
    url: '/guides/collaboration',
  },
  {
    id: '4',
    title: 'Using CSFs and OKRs',
    description: 'How to set and track Critical Success Factors and Objectives.',
    icon: <FileText className="w-6 h-6" />,
    readTime: '10 min',
    difficulty: 'advanced',
    url: '/guides/csfs-okrs',
  },
  {
    id: '5',
    title: 'Security Best Practices',
    description: 'Keep your projects and data secure with these guidelines.',
    icon: <Lock className="w-6 h-6" />,
    readTime: '7 min',
    difficulty: 'intermediate',
    url: '/guides/security',
  },
  {
    id: '6',
    title: 'Integrations and APIs',
    description: 'Connect our platform with your favorite tools.',
    icon: <Globe className="w-6 h-6" />,
    readTime: '12 min',
    difficulty: 'advanced',
    url: '/guides/integrations',
  },
];

const HelpSupport: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedFAQs, setExpandedFAQs] = useState<string[]>([]);
  const [feedbackGiven, setFeedbackGiven] = useState<Record<string, 'helpful' | 'not-helpful'>>({});
  const [showContactForm, setShowContactForm] = useState(false);
  
  // Contact form state
  const [ticketForm, setTicketForm] = useState<SupportTicket>({
    subject: '',
    category: 'technical',
    priority: 'medium',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Filter FAQs based on search and category
  const filteredFAQs = FAQS.filter(faq => {
    const matchesSearch = searchQuery === '' || 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  // Toggle FAQ expansion
  const toggleFAQ = (faqId: string) => {
    setExpandedFAQs(prev => 
      prev.includes(faqId) 
        ? prev.filter(id => id !== faqId)
        : [...prev, faqId]
    );
  };

  // Handle feedback
  const handleFeedback = (faqId: string, type: 'helpful' | 'not-helpful') => {
    setFeedbackGiven(prev => ({
      ...prev,
      [faqId]: type,
    }));
    // In a real app, you'd send this to your analytics
    console.log(`FAQ ${faqId} marked as ${type}`);
  };

  // Handle contact form submission
  const handleSubmitTicket = async () => {
    if (!ticketForm.subject.trim() || !ticketForm.message.trim()) return;

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    console.log('Support ticket submitted:', ticketForm);
    setSubmitSuccess(true);
    
    // Reset form after success
    setTimeout(() => {
      setSubmitSuccess(false);
      setShowContactForm(false);
      setTicketForm({
        subject: '',
        category: 'technical',
        priority: 'medium',
        message: '',
      });
    }, 2000);
    
    setIsSubmitting(false);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return colors.success;
      case 'intermediate':
        return colors.warning;
      case 'advanced':
        return colors.danger;
      default:
        return colors.primary;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF0E6] via-white to-[#F5DEB3] p-4 md:p-6">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -right-20 w-96 h-96 bg-gradient-to-r from-[#8B4513]/5 to-[#D2691E]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-gradient-to-r from-[#228B22]/5 to-[#32CD32]/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto relative">
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <div 
              className="p-3 rounded-xl"
              style={{ 
                background: colors.gradientLight,
                border: `1px solid ${colors.border}`
              }}
            >
              <HelpCircle className="w-6 h-6" style={{ color: colors.primary }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: colors.textPrimary }}>
                Help & Support
              </h1>
              <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                Find answers, guides, and get support from our team
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative max-w-2xl">
            <Search 
              className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5" 
              style={{ color: colors.textTertiary }}
            />
            <input
              type="text"
              placeholder="Search for answers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 text-base rounded-xl"
              style={{ 
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                color: colors.textPrimary,
                boxShadow: `0 4px 12px ${colors.shadow}`
              }}
            />
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="col-span-12 lg:col-span-3"
          >
            <div 
              className="rounded-xl p-4"
              style={{ 
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                boxShadow: `0 4px 12px ${colors.shadow}`
              }}
            >
              <h3 className="text-sm font-semibold mb-3 px-2" style={{ color: colors.textPrimary }}>
                Categories
              </h3>
              <div className="space-y-1">
                {FAQ_CATEGORIES.map(category => {
                  const Icon = category.icon;
                  const isSelected = selectedCategory === category.id;
                  const count = category.id === 'all' 
                    ? FAQS.length 
                    : FAQS.filter(f => f.category === category.id).length;

                  return (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all"
                      style={{
                        backgroundColor: isSelected ? `${colors.primary}10` : 'transparent',
                        color: isSelected ? colors.primary : colors.textSecondary,
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4" />
                        <span>{category.label}</span>
                      </div>
                      <span 
                        className="text-xs px-1.5 py-0.5 rounded-full"
                        style={{
                          backgroundColor: isSelected ? colors.primary : colors.divider,
                          color: isSelected ? 'white' : colors.textTertiary,
                        }}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 pt-4" style={{ borderTop: `1px solid ${colors.divider}` }}>
                <h3 className="text-sm font-semibold mb-3 px-2" style={{ color: colors.textPrimary }}>
                  Need More Help?
                </h3>
                <button
                  onClick={() => setShowContactForm(true)}
                  className="w-full px-4 py-3 rounded-lg text-sm font-medium flex items-center gap-2 justify-center text-white"
                  style={{ background: colors.gradientPrimary }}
                >
                  <MessageSquare className="w-4 h-4" />
                  Contact Support
                </button>
              </div>
            </div>
          </motion.div>

          {/* Main Content Area */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="col-span-12 lg:col-span-9 space-y-6"
          >
            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div 
                className="p-4 rounded-xl"
                style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.primary}10` }}>
                    <Clock className="w-4 h-4" style={{ color: colors.primary }} />
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: colors.textTertiary }}>Avg Response</p>
                    <p className="text-lg font-semibold" style={{ color: colors.textPrimary }}>&lt; 2 hrs</p>
                  </div>
                </div>
              </div>

              <div 
                className="p-4 rounded-xl"
                style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.success}10` }}>
                    <Users className="w-4 h-4" style={{ color: colors.success }} />
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: colors.textTertiary }}>Active Users</p>
                    <p className="text-lg font-semibold" style={{ color: colors.textPrimary }}>10k+</p>
                  </div>
                </div>
              </div>

              <div 
                className="p-4 rounded-xl"
                style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.warning}10` }}>
                    <Award className="w-4 h-4" style={{ color: colors.warning }} />
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: colors.textTertiary }}>Satisfaction</p>
                    <p className="text-lg font-semibold" style={{ color: colors.textPrimary }}>98%</p>
                  </div>
                </div>
              </div>
            </div>

            {/* FAQs Section */}
            <div 
              className="rounded-xl p-6"
              style={{ 
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                boxShadow: `0 4px 12px ${colors.shadow}`
              }}
            >
              <h2 className="text-lg font-semibold mb-4" style={{ color: colors.textPrimary }}>
                Frequently Asked Questions
              </h2>

              {filteredFAQs.length === 0 ? (
                <div className="text-center py-12">
                  <HelpCircle className="w-12 h-12 mx-auto mb-3" style={{ color: colors.textTertiary }} />
                  <p style={{ color: colors.textSecondary }}>No FAQs found matching your search</p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                    }}
                    className="mt-4 px-4 py-2 text-sm rounded-lg text-white"
                    style={{ backgroundColor: colors.primary }}
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredFAQs.map(faq => {
                    const isExpanded = expandedFAQs.includes(faq.id);
                    
                    return (
                      <motion.div
                        key={faq.id}
                        className="rounded-xl overflow-hidden"
                        style={{ 
                          backgroundColor: colors.background,
                          border: `1px solid ${colors.border}`
                        }}
                      >
                        {/* FAQ Question */}
                        <button
                          onClick={() => toggleFAQ(faq.id)}
                          className="w-full px-4 py-3 flex items-center justify-between text-left"
                        >
                          <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                            {faq.question}
                          </span>
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" style={{ color: colors.primary }} />
                          ) : (
                            <ChevronRight className="w-4 h-4" style={{ color: colors.primary }} />
                          )}
                        </button>

                        {/* FAQ Answer */}
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="px-4 pb-4">
                                <p className="text-sm mb-4" style={{ color: colors.textSecondary }}>
                                  {faq.answer}
                                </p>
                                
                                {/* Feedback */}
                                <div className="flex items-center gap-4 pt-2" style={{ borderTop: `1px solid ${colors.divider}` }}>
                                  <span className="text-xs" style={{ color: colors.textTertiary }}>
                                    Was this helpful?
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <button
                                      onClick={() => handleFeedback(faq.id, 'helpful')}
                                      className={`p-1.5 rounded transition-colors ${
                                        feedbackGiven[faq.id] === 'helpful' ? 'bg-opacity-20' : ''
                                      }`}
                                      style={{ 
                                        backgroundColor: feedbackGiven[faq.id] === 'helpful' 
                                          ? `${colors.success}20` 
                                          : 'transparent',
                                        color: feedbackGiven[faq.id] === 'helpful' 
                                          ? colors.success 
                                          : colors.textTertiary
                                      }}
                                    >
                                      <ThumbsUp className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleFeedback(faq.id, 'not-helpful')}
                                      className={`p-1.5 rounded transition-colors ${
                                        feedbackGiven[faq.id] === 'not-helpful' ? 'bg-opacity-20' : ''
                                      }`}
                                      style={{ 
                                        backgroundColor: feedbackGiven[faq.id] === 'not-helpful' 
                                          ? `${colors.danger}20` 
                                          : 'transparent',
                                        color: feedbackGiven[faq.id] === 'not-helpful' 
                                          ? colors.danger 
                                          : colors.textTertiary
                                      }}
                                    >
                                      <ThumbsDown className="w-4 h-4" />
                                    </button>
                                  </div>
                                  {faq.helpful && faq.notHelpful && (
                                    <span className="text-xs" style={{ color: colors.textTertiary }}>
                                      {faq.helpful} found this helpful
                                    </span>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Guides Section */}
            <div 
              className="rounded-xl p-6"
              style={{ 
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                boxShadow: `0 4px 12px ${colors.shadow}`
              }}
            >
              <h2 className="text-lg font-semibold mb-4" style={{ color: colors.textPrimary }}>
                Helpful Guides
              </h2>
              <div className="grid grid-cols-2 gap-4">
                {GUIDES.map(guide => (
                  <motion.a
                    key={guide.id}
                    href={guide.url}
                    whileHover={{ y: -2 }}
                    className="p-4 rounded-xl cursor-pointer transition-all"
                    style={{ 
                      backgroundColor: colors.background,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div 
                        className="p-2 rounded-lg"
                        style={{ backgroundColor: `${colors.primary}10` }}
                      >
                        {guide.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-sm font-semibold mb-1" style={{ color: colors.textPrimary }}>
                          {guide.title}
                        </h3>
                        <p className="text-xs mb-2" style={{ color: colors.textSecondary }}>
                          {guide.description}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="text-xs" style={{ color: colors.textTertiary }}>
                            {guide.readTime}
                          </span>
                          <span 
                            className="text-xs px-1.5 py-0.5 rounded-full"
                            style={{ 
                              backgroundColor: `${getDifficultyColor(guide.difficulty)}15`,
                              color: getDifficultyColor(guide.difficulty)
                            }}
                          >
                            {guide.difficulty}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4" style={{ color: colors.primary }} />
                    </div>
                  </motion.a>
                ))}
              </div>
            </div>

            {/* Contact Options */}
            <div 
              className="rounded-xl p-6"
              style={{ 
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                boxShadow: `0 4px 12px ${colors.shadow}`
              }}
            >
              <h2 className="text-lg font-semibold mb-4" style={{ color: colors.textPrimary }}>
                Still Need Help?
              </h2>
              <div className="grid grid-cols-3 gap-4">
                <button
                  onClick={() => setShowContactForm(true)}
                  className="p-4 rounded-xl text-center transition-all hover:-translate-y-1"
                  style={{ 
                    backgroundColor: colors.background,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <div 
                    className="w-12 h-12 mx-auto mb-3 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${colors.primary}10` }}
                  >
                    <Mail className="w-6 h-6" style={{ color: colors.primary }} />
                  </div>
                  <h3 className="text-sm font-semibold mb-1" style={{ color: colors.textPrimary }}>
                    Email Support
                  </h3>
                  <p className="text-xs" style={{ color: colors.textSecondary }}>
                    24-48 hour response
                  </p>
                </button>

                <button
                  onClick={() => setShowContactForm(true)}
                  className="p-4 rounded-xl text-center transition-all hover:-translate-y-1"
                  style={{ 
                    backgroundColor: colors.background,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <div 
                    className="w-12 h-12 mx-auto mb-3 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${colors.success}10` }}
                  >
                    <MessageSquare className="w-6 h-6" style={{ color: colors.success }} />
                  </div>
                  <h3 className="text-sm font-semibold mb-1" style={{ color: colors.textPrimary }}>
                    Live Chat
                  </h3>
                  <p className="text-xs" style={{ color: colors.textSecondary }}>
                    Available 9am-5pm EST
                  </p>
                </button>

                <button
                  onClick={() => setShowContactForm(true)}
                  className="p-4 rounded-xl text-center transition-all hover:-translate-y-1"
                  style={{ 
                    backgroundColor: colors.background,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <div 
                    className="w-12 h-12 mx-auto mb-3 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${colors.warning}10` }}
                  >
                    <FileText className="w-6 h-6" style={{ color: colors.warning }} />
                  </div>
                  <h3 className="text-sm font-semibold mb-1" style={{ color: colors.textPrimary }}>
                    Support Ticket
                  </h3>
                  <p className="text-xs" style={{ color: colors.textSecondary }}>
                    Track your request
                  </p>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Contact Form Modal */}
      <AnimatePresence>
        {showContactForm && (
          <div 
            className="fixed inset-0 flex items-center justify-center p-4 z-50"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}
            onClick={() => setShowContactForm(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="rounded-xl shadow-xl w-full max-w-lg overflow-hidden"
              style={{ backgroundColor: colors.surface }}
              onClick={(e) => e.stopPropagation()}
            >
              <div 
                className="px-6 py-4 border-b flex items-center justify-between"
                style={{ borderColor: colors.divider }}
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="p-2 rounded-lg"
                    style={{ backgroundColor: colors.background }}
                  >
                    <MessageSquare className="w-5 h-5" style={{ color: colors.primary }} />
                  </div>
                  <h3 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>
                    Contact Support
                  </h3>
                </div>
                <button 
                  onClick={() => setShowContactForm(false)}
                  className="p-2 rounded-lg hover:bg-black/5 transition-colors"
                >
                  <X className="w-5 h-5" style={{ color: colors.textTertiary }} />
                </button>
              </div>

              {submitSuccess ? (
                <div className="p-8 text-center">
                  <div 
                    className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: `${colors.success}20` }}
                  >
                    <Check className="w-8 h-8" style={{ color: colors.success }} />
                  </div>
                  <h4 className="text-lg font-semibold mb-2" style={{ color: colors.textPrimary }}>
                    Ticket Submitted!
                  </h4>
                  <p className="text-sm mb-4" style={{ color: colors.textSecondary }}>
                    We'll get back to you within 24-48 hours.
                  </p>
                  <button
                    onClick={() => setShowContactForm(false)}
                    className="px-4 py-2 text-sm rounded-lg text-white"
                    style={{ background: colors.gradientPrimary }}
                  >
                    Close
                  </button>
                </div>
              ) : (
                <>
                  <div className="p-6 space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                        Subject <span style={{ color: colors.danger }}>*</span>
                      </label>
                      <input
                        type="text"
                        value={ticketForm.subject}
                        onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                        placeholder="Brief description of your issue"
                        className="w-full px-3 py-2 rounded-lg text-sm"
                        style={{ 
                          backgroundColor: colors.background,
                          border: `1px solid ${colors.border}`,
                          color: colors.textPrimary
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                          Category
                        </label>
                        <select
                          value={ticketForm.category}
                          onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg text-sm"
                          style={{ 
                            backgroundColor: colors.background,
                            border: `1px solid ${colors.border}`,
                            color: colors.textPrimary
                          }}
                        >
                          <option value="technical">Technical Issue</option>
                          <option value="billing">Billing</option>
                          <option value="account">Account</option>
                          <option value="feature">Feature Request</option>
                          <option value="other">Other</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                          Priority
                        </label>
                        <select
                          value={ticketForm.priority}
                          onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value as 'low' | 'medium' | 'high' })}
                          className="w-full px-3 py-2 rounded-lg text-sm"
                          style={{ 
                            backgroundColor: colors.background,
                            border: `1px solid ${colors.border}`,
                            color: colors.textPrimary
                          }}
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: colors.textSecondary }}>
                        Message <span style={{ color: colors.danger }}>*</span>
                      </label>
                      <textarea
                        value={ticketForm.message}
                        onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                        placeholder="Describe your issue in detail..."
                        rows={5}
                        className="w-full px-3 py-2 rounded-lg text-sm resize-none"
                        style={{ 
                          backgroundColor: colors.background,
                          border: `1px solid ${colors.border}`,
                          color: colors.textPrimary
                        }}
                      />
                    </div>
                  </div>

                  <div 
                    className="px-6 py-4 border-t flex justify-end gap-2"
                    style={{ borderColor: colors.divider }}
                  >
                    <button
                      onClick={() => setShowContactForm(false)}
                      className="px-4 py-2 text-sm rounded-lg"
                      style={{ 
                        backgroundColor: 'transparent',
                        border: `1px solid ${colors.border}`,
                        color: colors.textSecondary
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSubmitTicket}
                      disabled={isSubmitting || !ticketForm.subject.trim() || !ticketForm.message.trim()}
                      className="px-4 py-2 text-sm rounded-lg flex items-center gap-2 disabled:opacity-50 text-white"
                      style={{ background: colors.gradientPrimary }}
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Submit Ticket
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HelpSupport;