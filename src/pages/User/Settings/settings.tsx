// @/pages/User/Settings/index.tsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Settings as SettingsIcon,
  Bell,
  Shield,
  Globe,
  Moon,
  Sun,
  Eye,
  Smartphone,
  Clock,
  Type,
  Save,
  Check,
  AlertCircle,
  Key,
  Fingerprint,
  LogOut,
  ChevronRight,
  Loader2,
  Monitor,
  Smartphone as DeviceIcon,
  Laptop,
  Tablet,
  X,
  ShieldCheck,
  Scale,
} from "lucide-react";
import PrivacyCenter from "./PrivacyCenter";
import GrievancePortal from "./GrievancePortal";

// Colorful palette matching project member dashboard
const colors = {
  primary: "#993300",
  primaryLight: "#CC4400",
  primaryDark: "#662200",
  secondary: "#6B7280",
  tertiary: "#9CA3AF",
  background: "#F9FAFB",
  surface: "#FFFFFF",
  cardBg: "#FFFFFF",
  textPrimary: "#111827",
  textSecondary: "#4B5563",
  textTertiary: "#9CA3AF",
  textLight: "#9CA3AF",
  accentWarm: "#CC4400",
  accentCool: "#6B7280",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  info: "#3B82F6",
  border: "#E5E7EB",
  divider: "#F3F4F6",
  shadow: "rgba(0, 0, 0, 0.05)",
  shadowStrong: "rgba(0, 0, 0, 0.1)",
  gradientPrimary: "linear-gradient(135deg, #993300 0%, #CC4400 100%)",
  gradientSecondary: "linear-gradient(135deg, #CC4400 0%, #993300 100%)",
  gradientLight: "linear-gradient(to right, rgba(255, 255, 255, 0.9), rgba(249, 250, 251, 0.7))",
};

// Types
type SettingsTab = 'security' | 'privacy' | 'grievance' | 'notifications' | 'appearance' | 'language' | 'devices';

interface NotificationSetting {
  id: string;
  label: string;
  description: string;
  email: boolean;
  push: boolean;
  inApp: boolean;
}

interface SecuritySetting {
  twoFactorEnabled: boolean;
  lastPasswordChange: string;
  loginAlerts: boolean;
  deviceApproval: boolean;
  sessionTimeout: number;
}

interface AppearanceSetting {
  theme: 'light' | 'dark' | 'system';
  fontSize: 'small' | 'medium' | 'large';
  density: 'comfortable' | 'compact';
  animations: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
}

interface LanguageSetting {
  language: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
  firstDayOfWeek: 'monday' | 'sunday';
}

interface Device {
  id: string;
  name: string;
  type: 'laptop' | 'desktop' | 'tablet' | 'smartphone';
  lastActive: string;
  location: string;
  current: boolean;
}

// Mock Data
const NOTIFICATION_SETTINGS: NotificationSetting[] = [
  {
    id: 'task-assignments',
    label: 'Task Assignments',
    description: 'Get notified when you are assigned to a task',
    email: true,
    push: true,
    inApp: true,
  },
  {
    id: 'task-updates',
    label: 'Task Updates',
    description: 'Updates on tasks you are following',
    email: true,
    push: true,
    inApp: true,
  },
  {
    id: 'project-invites',
    label: 'Project Invitations',
    description: 'When someone invites you to a project',
    email: true,
    push: true,
    inApp: true,
  },
  {
    id: 'mentions',
    label: 'Mentions',
    description: 'When someone mentions you in comments',
    email: false,
    push: true,
    inApp: true,
  },
  {
    id: 'deadline-reminders',
    label: 'Deadline Reminders',
    description: 'Reminders about upcoming deadlines',
    email: true,
    push: true,
    inApp: true,
  },
  {
    id: 'team-updates',
    label: 'Team Updates',
    description: 'Weekly digest of team activity',
    email: true,
    push: false,
    inApp: false,
  },
  {
    id: 'system-announcements',
    label: 'System Announcements',
    description: 'Important updates about the platform',
    email: true,
    push: true,
    inApp: true,
  },
];

const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'es', name: 'Spanish', native: 'Español' },
  { code: 'fr', name: 'French', native: 'Français' },
  { code: 'de', name: 'German', native: 'Deutsch' },
  { code: 'it', name: 'Italian', native: 'Italiano' },
  { code: 'pt', name: 'Portuguese', native: 'Português' },
  { code: 'ru', name: 'Russian', native: 'Русский' },
  { code: 'ja', name: 'Japanese', native: '日本語' },
  { code: 'ko', name: 'Korean', native: '한국어' },
  { code: 'zh', name: 'Chinese', native: '中文' },
];

const DATE_FORMATS = [
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
];

const TIMEZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Asia/Tokyo',
  'Australia/Sydney',
];

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('security');
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Security State
  const [security, setSecurity] = useState<SecuritySetting>({
    twoFactorEnabled: false,
    lastPasswordChange: '2024-01-15',
    loginAlerts: true,
    deviceApproval: false,
    sessionTimeout: 30,
  });

  // Appearance State
  const [appearance, setAppearance] = useState<AppearanceSetting>({
    theme: 'system',
    fontSize: 'medium',
    density: 'comfortable',
    animations: true,
    reducedMotion: false,
    highContrast: false,
  });

  // Language State
  const [language, setLanguage] = useState<LanguageSetting>({
    language: 'en',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    firstDayOfWeek: 'sunday',
  });

  // Notification State
  const [notificationSettings, setNotificationSettings] = useState<NotificationSetting[]>(NOTIFICATION_SETTINGS);

  // Devices State
  const [devices] = useState<Device[]>([]);

  // Handle notification toggle
  const handleNotificationToggle = (id: string, type: 'email' | 'push' | 'inApp') => {
    setNotificationSettings(prev =>
      prev.map(setting =>
        setting.id === id
          ? { ...setting, [type]: !setting[type] }
          : setting
      )
    );
  };

  // Handle save
  const handleSave = async () => {
    setIsSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSaving(false);
    setShowSaveSuccess(true);
    setTimeout(() => setShowSaveSuccess(false), 3000);
  };

  // Get device icon
  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'laptop':
        return <Laptop className="w-5 h-5" />;
      case 'desktop':
        return <Monitor className="w-5 h-5" />;
      case 'tablet':
        return <Tablet className="w-5 h-5" />;
      case 'smartphone':
        return <DeviceIcon className="w-5 h-5" />;
      default:
        return <Monitor className="w-5 h-5" />;
    }
  };

  const tabs = [
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'privacy', label: 'Privacy & DPDPA', icon: ShieldCheck },
    { id: 'grievance', label: 'Grievance Redressal', icon: Scale },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Eye },
    { id: 'language', label: 'Language & Region', icon: Globe },
    { id: 'devices', label: 'Devices', icon: Smartphone },
  ] as const;

  return (
    <div className="px-3 pt-3 pb-4 relative min-h-screen bg-[#F9FAFB]">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -right-20 w-96 h-96 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-gradient-to-r from-emerald-500/5 to-teal-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative">
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div 
                className="p-3 rounded-xl"
                style={{ 
                  background: colors.gradientLight,
                  border: `1px solid ${colors.border}`
                }}
              >
                <SettingsIcon className="w-6 h-6" style={{ color: colors.primary }} />
              </div>
              <div>
                <h1 className="text-2xl font-bold" style={{ color: colors.textPrimary }}>
                  Settings
                </h1>
                <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                  Manage your account preferences and security
                </p>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex items-center gap-3">
              <AnimatePresence>
                {showSaveSuccess && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg"
                    style={{ backgroundColor: `${colors.success}20` }}
                  >
                    <Check className="w-4 h-4" style={{ color: colors.success }} />
                    <span className="text-sm" style={{ color: colors.success }}>Saved successfully!</span>
                  </motion.div>
                )}
              </AnimatePresence>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                disabled={isSaving}
                className="px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 text-white disabled:opacity-50"
                style={{ background: colors.gradientPrimary }}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Changes
                  </>
                )}
              </motion.button>
            </div>
          </div>

          {/* Tabs */}
          <div 
            className="flex items-center gap-1 p-1 mt-6 rounded-xl overflow-x-auto max-w-full scrollbar-none flex-nowrap"
            style={{ 
              backgroundColor: colors.background,
              border: `1px solid ${colors.border}`,
            }}
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <motion.button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all whitespace-nowrap flex-shrink-0"
                  style={{
                    backgroundColor: isActive ? colors.surface : 'transparent',
                    color: isActive ? colors.primary : colors.textSecondary,
                    boxShadow: isActive ? `0 2px 8px ${colors.shadow}` : 'none',
                  }}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Settings Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-6"
        >
          {/* Security Settings */}
          {activeTab === 'security' && (
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 lg:col-span-7">
                <div 
                  className="rounded-xl p-6"
                  style={{ 
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    boxShadow: `0 4px 12px ${colors.shadow}`
                  }}
                >
                  <h2 className="text-lg font-semibold mb-4" style={{ color: colors.textPrimary }}>
                    Security Settings
                  </h2>
                  
                  <div className="space-y-6">
                    {/* Two Factor Authentication */}
                    <div className="flex items-center justify-between p-4 rounded-lg" style={{ backgroundColor: colors.background }}>
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.primary}10` }}>
                          <Fingerprint className="w-5 h-5" style={{ color: colors.primary }} />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold mb-1" style={{ color: colors.textPrimary }}>
                            Two-Factor Authentication
                          </h3>
                          <p className="text-xs" style={{ color: colors.textSecondary }}>
                            Add an extra layer of security to your account
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setSecurity({ ...security, twoFactorEnabled: !security.twoFactorEnabled })}
                        className={`relative w-12 h-6 rounded-full transition-colors ${
                          security.twoFactorEnabled ? 'bg-opacity-100' : 'bg-opacity-30'
                        }`}
                        style={{ 
                          backgroundColor: security.twoFactorEnabled ? colors.success : colors.textTertiary 
                        }}
                      >
                        <span 
                          className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                            security.twoFactorEnabled ? 'translate-x-6' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {/* Password Section */}
                    <div className="p-4 rounded-lg" style={{ backgroundColor: colors.background }}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.primary}10` }}>
                            <Key className="w-5 h-5" style={{ color: colors.primary }} />
                          </div>
                          <div>
                            <h3 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                              Password
                            </h3>
                            <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>
                              Last changed: {new Date(security.lastPasswordChange).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <button 
                          className="px-3 py-1.5 text-xs rounded-lg text-white"
                          style={{ background: colors.gradientPrimary }}
                        >
                          Change Password
                        </button>
                      </div>
                    </div>

                    {/* Session Settings */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-medium mb-1" style={{ color: colors.textPrimary }}>
                            Login Alerts
                          </h3>
                          <p className="text-xs" style={{ color: colors.textSecondary }}>
                            Get notified about new sign-ins
                          </p>
                        </div>
                        <button
                          onClick={() => setSecurity({ ...security, loginAlerts: !security.loginAlerts })}
                          className={`relative w-12 h-6 rounded-full transition-colors ${
                            security.loginAlerts ? 'bg-opacity-100' : 'bg-opacity-30'
                          }`}
                          style={{ backgroundColor: security.loginAlerts ? colors.success : colors.textTertiary }}
                        >
                          <span 
                            className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                              security.loginAlerts ? 'translate-x-6' : ''
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-medium mb-1" style={{ color: colors.textPrimary }}>
                            Require Device Approval
                          </h3>
                          <p className="text-xs" style={{ color: colors.textSecondary }}>
                            Approve new devices before they can access your account
                          </p>
                        </div>
                        <button
                          onClick={() => setSecurity({ ...security, deviceApproval: !security.deviceApproval })}
                          className={`relative w-12 h-6 rounded-full transition-colors ${
                            security.deviceApproval ? 'bg-opacity-100' : 'bg-opacity-30'
                          }`}
                          style={{ backgroundColor: security.deviceApproval ? colors.success : colors.textTertiary }}
                        >
                          <span 
                            className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                              security.deviceApproval ? 'translate-x-6' : ''
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-medium mb-1" style={{ color: colors.textPrimary }}>
                            Session Timeout (minutes)
                          </h3>
                          <p className="text-xs" style={{ color: colors.textSecondary }}>
                            Automatically log out after inactivity
                          </p>
                        </div>
                        <select
                          value={security.sessionTimeout}
                          onChange={(e) => setSecurity({ ...security, sessionTimeout: parseInt(e.target.value) })}
                          className="px-3 py-1.5 text-sm rounded-lg"
                          style={{ 
                            backgroundColor: colors.background,
                            border: `1px solid ${colors.border}`,
                            color: colors.textPrimary
                          }}
                        >
                          <option value={15}>15 minutes</option>
                          <option value={30}>30 minutes</option>
                          <option value={60}>1 hour</option>
                          <option value={120}>2 hours</option>
                          <option value={240}>4 hours</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Danger Zone */}
              <div className="col-span-12 lg:col-span-5">
                <div 
                  className="rounded-xl p-6"
                  style={{ 
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    boxShadow: `0 4px 12px ${colors.shadow}`
                  }}
                >
                  <h2 className="text-lg font-semibold mb-4" style={{ color: colors.textPrimary }}>
                    Danger Zone
                  </h2>
                  
                  <div className="space-y-3">
                    <button
                      onClick={() => setShowDeleteConfirm(true)}
                      className="w-full p-4 rounded-lg flex items-center justify-between group"
                      style={{ 
                        backgroundColor: `${colors.danger}10`,
                        border: `1px solid ${colors.danger}30`
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.danger}20` }}>
                          <LogOut className="w-5 h-5" style={{ color: colors.danger }} />
                        </div>
                        <div className="text-left">
                          <h3 className="text-sm font-semibold" style={{ color: colors.danger }}>
                            Delete Account
                          </h3>
                          <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>
                            Permanently delete your account and all data
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" style={{ color: colors.danger }} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Privacy & DPDPA Compliance Tab */}
          {activeTab === 'privacy' && (
            <div className="rounded-xl p-6 bg-white border border-[#E5E7EB] shadow-sm">
              <PrivacyCenter />
            </div>
          )}

          {/* Statutory Grievance Redressal Tab */}
          {activeTab === 'grievance' && (
            <div className="rounded-xl p-6 bg-white border border-[#E5E7EB] shadow-sm">
              <GrievancePortal />
            </div>
          )}

          {/* Notifications Settings */}
          {activeTab === 'notifications' && (
            <div 
              className="rounded-xl p-6"
              style={{ 
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                boxShadow: `0 4px 12px ${colors.shadow}`
              }}
            >
              <h2 className="text-lg font-semibold mb-4" style={{ color: colors.textPrimary }}>
                Notification Preferences
              </h2>

              {/* Notification Table Header - Hidden on Mobile */}
              <div 
                className="hidden md:grid grid-cols-12 gap-4 mb-3 px-4 py-2 rounded-lg text-xs font-medium"
                style={{ backgroundColor: colors.background }}
              >
                <div className="col-span-6" style={{ color: colors.textSecondary }}>Notification Type</div>
                <div className="col-span-2 text-center" style={{ color: colors.textSecondary }}>Email</div>
                <div className="col-span-2 text-center" style={{ color: colors.textSecondary }}>Push</div>
                <div className="col-span-2 text-center" style={{ color: colors.textSecondary }}>In-App</div>
              </div>

              <div className="space-y-3">
                {notificationSettings.map(setting => (
                  <div key={setting.id} className="w-full">
                    {/* Desktop Layout */}
                    <div 
                      className="hidden md:grid grid-cols-12 gap-4 items-center px-4 py-3 rounded-lg"
                      style={{ backgroundColor: colors.background }}
                    >
                      <div className="col-span-6">
                        <h3 className="text-sm font-medium mb-1" style={{ color: colors.textPrimary }}>
                          {setting.label}
                        </h3>
                        <p className="text-xs" style={{ color: colors.textSecondary }}>
                          {setting.description}
                        </p>
                      </div>
                      
                      <div className="col-span-2 flex justify-center">
                        <button
                          onClick={() => handleNotificationToggle(setting.id, 'email')}
                          className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${
                            setting.email ? 'bg-opacity-100' : 'bg-opacity-10'
                          }`}
                          style={{ 
                            backgroundColor: setting.email ? colors.primary : colors.textTertiary,
                            color: setting.email ? 'white' : colors.textSecondary
                          }}
                        >
                          {setting.email && <Check className="w-4 h-4" />}
                        </button>
                      </div>

                      <div className="col-span-2 flex justify-center">
                        <button
                          onClick={() => handleNotificationToggle(setting.id, 'push')}
                          className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${
                            setting.push ? 'bg-opacity-100' : 'bg-opacity-10'
                          }`}
                          style={{ 
                            backgroundColor: setting.push ? colors.primary : colors.textTertiary,
                            color: setting.push ? 'white' : colors.textSecondary
                          }}
                        >
                          {setting.push && <Check className="w-4 h-4" />}
                        </button>
                      </div>

                      <div className="col-span-2 flex justify-center">
                        <button
                          onClick={() => handleNotificationToggle(setting.id, 'inApp')}
                          className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${
                            setting.inApp ? 'bg-opacity-100' : 'bg-opacity-10'
                          }`}
                          style={{ 
                            backgroundColor: setting.inApp ? colors.primary : colors.textTertiary,
                            color: setting.inApp ? 'white' : colors.textSecondary
                          }}
                        >
                          {setting.inApp && <Check className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Mobile Layout */}
                    <div 
                      className="md:hidden flex flex-col gap-3.5 p-4 rounded-xl border"
                      style={{ 
                        backgroundColor: colors.background,
                        borderColor: colors.border
                      }}
                    >
                      <div>
                        <h3 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                          {setting.label}
                        </h3>
                        <p className="text-xs mt-1" style={{ color: colors.textSecondary }}>
                          {setting.description}
                        </p>
                      </div>
                      
                      <div className="flex items-center justify-between border-t pt-3" style={{ borderColor: colors.divider }}>
                        <div className="flex flex-col items-center gap-1 flex-1">
                          <span className="text-[10px] uppercase font-semibold mb-1" style={{ color: colors.textTertiary }}>Email</span>
                          <button
                            onClick={() => handleNotificationToggle(setting.id, 'email')}
                            className={`w-10 h-7 rounded-lg flex items-center justify-center transition-all ${
                              setting.email ? 'bg-opacity-100 shadow-sm' : 'bg-opacity-10'
                            }`}
                            style={{ 
                              backgroundColor: setting.email ? colors.primary : colors.textTertiary,
                              color: setting.email ? 'white' : colors.textSecondary
                            }}
                          >
                            {setting.email ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5 opacity-55" />}
                          </button>
                        </div>
                        
                        <div className="flex flex-col items-center gap-1 flex-1 border-x" style={{ borderColor: colors.divider }}>
                          <span className="text-[10px] uppercase font-semibold mb-1" style={{ color: colors.textTertiary }}>Push</span>
                          <button
                            onClick={() => handleNotificationToggle(setting.id, 'push')}
                            className={`w-10 h-7 rounded-lg flex items-center justify-center transition-all ${
                              setting.push ? 'bg-opacity-100 shadow-sm' : 'bg-opacity-10'
                            }`}
                            style={{ 
                              backgroundColor: setting.push ? colors.primary : colors.textTertiary,
                              color: setting.push ? 'white' : colors.textSecondary
                            }}
                          >
                            {setting.push ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5 opacity-55" />}
                          </button>
                        </div>

                        <div className="flex flex-col items-center gap-1 flex-1">
                          <span className="text-[10px] uppercase font-semibold mb-1" style={{ color: colors.textTertiary }}>In-App</span>
                          <button
                            onClick={() => handleNotificationToggle(setting.id, 'inApp')}
                            className={`w-10 h-7 rounded-lg flex items-center justify-center transition-all ${
                              setting.inApp ? 'bg-opacity-100 shadow-sm' : 'bg-opacity-10'
                            }`}
                            style={{ 
                              backgroundColor: setting.inApp ? colors.primary : colors.textTertiary,
                              color: setting.inApp ? 'white' : colors.textSecondary
                            }}
                          >
                            {setting.inApp ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5 opacity-55" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Appearance Settings */}
          {activeTab === 'appearance' && (
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 lg:col-span-6">
                <div 
                  className="rounded-xl p-6"
                  style={{ 
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    boxShadow: `0 4px 12px ${colors.shadow}`
                  }}
                >
                  <h2 className="text-lg font-semibold mb-4" style={{ color: colors.textPrimary }}>
                    Theme & Display
                  </h2>

                  <div className="space-y-4">
                    {/* Theme Selection */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.textSecondary }}>
                        Theme
                      </label>
                      <div className="grid grid-cols-3 gap-3">
                        {(['light', 'dark', 'system'] as const).map(theme => (
                          <button
                            key={theme}
                            onClick={() => setAppearance({ ...appearance, theme })}
                            className={`p-3 rounded-lg text-center transition-all ${
                              appearance.theme === theme ? 'ring-2' : ''
                            }`}
                            style={{ 
                              backgroundColor: colors.background,
                              border: `1px solid ${colors.border}`,
                              outline: appearance.theme === theme ? `2px solid ${colors.primary}` : 'none'
                            }}
                          >
                            {theme === 'light' && <Sun className="w-5 h-5 mx-auto mb-1" style={{ color: colors.warning }} />}
                            {theme === 'dark' && <Moon className="w-5 h-5 mx-auto mb-1" style={{ color: colors.primary }} />}
                            {theme === 'system' && <Monitor className="w-5 h-5 mx-auto mb-1" style={{ color: colors.secondary }} />}
                            <span className="text-xs capitalize" style={{ color: colors.textSecondary }}>
                              {theme}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Font Size */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.textSecondary }}>
                        Font Size
                      </label>
                      <div className="grid grid-cols-3 gap-3">
                        {(['small', 'medium', 'large'] as const).map(size => (
                          <button
                            key={size}
                            onClick={() => setAppearance({ ...appearance, fontSize: size })}
                            className={`p-3 rounded-lg text-center transition-all ${
                              appearance.fontSize === size ? 'ring-2' : ''
                            }`}
                            style={{ 
                              backgroundColor: colors.background,
                              border: `1px solid ${colors.border}`,
                              outline: appearance.fontSize === size ? `2px solid ${colors.primary}` : 'none'
                            }}
                          >
                            <Type className="w-5 h-5 mx-auto mb-1" style={{ color: colors.primary }} />
                            <span className="text-xs capitalize" style={{ color: colors.textSecondary }}>
                              {size}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Density */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.textSecondary }}>
                        Layout Density
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {(['comfortable', 'compact'] as const).map(density => (
                          <button
                            key={density}
                            onClick={() => setAppearance({ ...appearance, density })}
                            className={`p-3 rounded-lg text-center transition-all ${
                              appearance.density === density ? 'ring-2' : ''
                            }`}
                            style={{ 
                              backgroundColor: colors.background,
                              border: `1px solid ${colors.border}`,
                              outline: appearance.density === density ? `2px solid ${colors.primary}` : 'none'
                            }}
                          >
                            <span className="text-xs capitalize" style={{ color: colors.textSecondary }}>
                              {density}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-span-12 lg:col-span-6">
                <div 
                  className="rounded-xl p-6"
                  style={{ 
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    boxShadow: `0 4px 12px ${colors.shadow}`
                  }}
                >
                  <h2 className="text-lg font-semibold mb-4" style={{ color: colors.textPrimary }}>
                    Accessibility
                  </h2>

                  <div className="space-y-4">
                    {/* Animations */}
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-medium mb-1" style={{ color: colors.textPrimary }}>
                          Enable Animations
                        </h3>
                        <p className="text-xs" style={{ color: colors.textSecondary }}>
                          Smooth transitions and effects throughout the app
                        </p>
                      </div>
                      <button
                        onClick={() => setAppearance({ ...appearance, animations: !appearance.animations })}
                        className={`relative w-12 h-6 rounded-full transition-colors ${
                          appearance.animations ? 'bg-opacity-100' : 'bg-opacity-30'
                        }`}
                        style={{ backgroundColor: appearance.animations ? colors.success : colors.textTertiary }}
                      >
                        <span 
                          className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                            appearance.animations ? 'translate-x-6' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {/* Reduced Motion */}
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-medium mb-1" style={{ color: colors.textPrimary }}>
                          Reduced Motion
                        </h3>
                        <p className="text-xs" style={{ color: colors.textSecondary }}>
                          Minimize animations and motion effects
                        </p>
                      </div>
                      <button
                        onClick={() => setAppearance({ ...appearance, reducedMotion: !appearance.reducedMotion })}
                        className={`relative w-12 h-6 rounded-full transition-colors ${
                          appearance.reducedMotion ? 'bg-opacity-100' : 'bg-opacity-30'
                        }`}
                        style={{ backgroundColor: appearance.reducedMotion ? colors.success : colors.textTertiary }}
                      >
                        <span 
                          className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                            appearance.reducedMotion ? 'translate-x-6' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {/* High Contrast */}
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-medium mb-1" style={{ color: colors.textPrimary }}>
                          High Contrast
                        </h3>
                        <p className="text-xs" style={{ color: colors.textSecondary }}>
                          Increase color contrast for better visibility
                        </p>
                      </div>
                      <button
                        onClick={() => setAppearance({ ...appearance, highContrast: !appearance.highContrast })}
                        className={`relative w-12 h-6 rounded-full transition-colors ${
                          appearance.highContrast ? 'bg-opacity-100' : 'bg-opacity-30'
                        }`}
                        style={{ backgroundColor: appearance.highContrast ? colors.success : colors.textTertiary }}
                      >
                        <span 
                          className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                            appearance.highContrast ? 'translate-x-6' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Preview Card */}
                <div 
                  className="rounded-xl p-6 mt-6"
                  style={{ 
                    backgroundColor: colors.background,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <h3 className="text-sm font-semibold mb-3" style={{ color: colors.textPrimary }}>
                    Preview
                  </h3>
                  <div className="flex items-center gap-4 p-4 rounded-lg" style={{ backgroundColor: colors.surface }}>
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ background: colors.gradientPrimary }}
                    >
                      <Eye className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium mb-1" style={{ color: colors.textPrimary }}>
                        Current Settings
                      </h4>
                      <p className="text-xs" style={{ color: colors.textSecondary }}>
                        {appearance.theme} theme • {appearance.fontSize} text • {appearance.density} layout
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Language & Region Settings */}
          {activeTab === 'language' && (
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 lg:col-span-6">
                <div 
                  className="rounded-xl p-6"
                  style={{ 
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    boxShadow: `0 4px 12px ${colors.shadow}`
                  }}
                >
                  <h2 className="text-lg font-semibold mb-4" style={{ color: colors.textPrimary }}>
                    Language
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.textSecondary }}>
                        Display Language
                      </label>
                      <select
                        value={language.language}
                        onChange={(e) => setLanguage({ ...language, language: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg text-sm"
                        style={{ 
                          backgroundColor: colors.background,
                          border: `1px solid ${colors.border}`,
                          color: colors.textPrimary
                        }}
                      >
                        {LANGUAGES.map(lang => (
                          <option key={lang.code} value={lang.code}>
                            {lang.native} ({lang.name})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.textSecondary }}>
                        Date Format
                      </label>
                      <select
                        value={language.dateFormat}
                        onChange={(e) => setLanguage({ ...language, dateFormat: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg text-sm"
                        style={{ 
                          backgroundColor: colors.background,
                          border: `1px solid ${colors.border}`,
                          color: colors.textPrimary
                        }}
                      >
                        {DATE_FORMATS.map(format => (
                          <option key={format.value} value={format.value}>
                            {format.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.textSecondary }}>
                        Time Format
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {(['12h', '24h'] as const).map(format => (
                          <button
                            key={format}
                            onClick={() => setLanguage({ ...language, timeFormat: format })}
                            className={`p-3 rounded-lg text-center transition-all ${
                              language.timeFormat === format ? 'ring-2' : ''
                            }`}
                            style={{ 
                              backgroundColor: colors.background,
                              border: `1px solid ${colors.border}`,
                              outline: language.timeFormat === format ? `2px solid ${colors.primary}` : 'none'
                            }}
                          >
                            <Clock className="w-5 h-5 mx-auto mb-1" style={{ color: colors.primary }} />
                            <span className="text-xs" style={{ color: colors.textSecondary }}>
                              {format === '12h' ? '12-hour' : '24-hour'}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.textSecondary }}>
                        First Day of Week
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {(['sunday', 'monday'] as const).map(day => (
                          <button
                            key={day}
                            onClick={() => setLanguage({ ...language, firstDayOfWeek: day })}
                            className={`p-3 rounded-lg text-center capitalize transition-all ${
                              language.firstDayOfWeek === day ? 'ring-2' : ''
                            }`}
                            style={{ 
                              backgroundColor: colors.background,
                              border: `1px solid ${colors.border}`,
                              outline: language.firstDayOfWeek === day ? `2px solid ${colors.primary}` : 'none'
                            }}
                          >
                            <span className="text-xs" style={{ color: colors.textSecondary }}>
                              {day}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-span-12 lg:col-span-6">
                <div 
                  className="rounded-xl p-6"
                  style={{ 
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    boxShadow: `0 4px 12px ${colors.shadow}`
                  }}
                >
                  <h2 className="text-lg font-semibold mb-4" style={{ color: colors.textPrimary }}>
                    Regional Settings
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.textSecondary }}>
                        Timezone
                      </label>
                      <select
                        value="America/Los_Angeles"
                        onChange={() => {}}
                        className="w-full px-3 py-2 rounded-lg text-sm"
                        style={{ 
                          backgroundColor: colors.background,
                          border: `1px solid ${colors.border}`,
                          color: colors.textPrimary
                        }}
                      >
                        {TIMEZONES.map(tz => (
                          <option key={tz} value={tz}>{tz}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.textSecondary }}>
                        Number Format
                      </label>
                      <select
                        className="w-full px-3 py-2 rounded-lg text-sm"
                        style={{ 
                          backgroundColor: colors.background,
                          border: `1px solid ${colors.border}`,
                          color: colors.textPrimary
                        }}
                      >
                        <option value="us">US (1,234.56)</option>
                        <option value="eu">European (1.234,56)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: colors.textSecondary }}>
                        Currency
                      </label>
                      <select
                        className="w-full px-3 py-2 rounded-lg text-sm"
                        style={{ 
                          backgroundColor: colors.background,
                          border: `1px solid ${colors.border}`,
                          color: colors.textPrimary
                        }}
                      >
                        <option value="usd">USD ($)</option>
                        <option value="eur">EUR (€)</option>
                        <option value="gbp">GBP (£)</option>
                        <option value="jpy">JPY (¥)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Example Card */}
                <div 
                  className="rounded-xl p-6 mt-6"
                  style={{ 
                    backgroundColor: colors.background,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <h3 className="text-sm font-semibold mb-3" style={{ color: colors.textPrimary }}>
                    Example
                  </h3>
                  <div className="p-4 rounded-lg" style={{ backgroundColor: colors.surface }}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs" style={{ color: colors.textSecondary }}>Current date:</span>
                      <span className="text-sm" style={{ color: colors.textPrimary }}>
                        {new Date().toLocaleDateString(language.language, {
                          dateStyle: 'medium'
                        })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs" style={{ color: colors.textSecondary }}>Current time:</span>
                      <span className="text-sm" style={{ color: colors.textPrimary }}>
                        {new Date().toLocaleTimeString(language.language, {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: language.timeFormat === '12h'
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Devices Settings */}
          {activeTab === 'devices' && (
            <div 
              className="rounded-xl p-6"
              style={{ 
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                boxShadow: `0 4px 12px ${colors.shadow}`
              }}
            >
              <h2 className="text-lg font-semibold mb-4" style={{ color: colors.textPrimary }}>
                Connected Devices
              </h2>

              <div className="space-y-3">
                {devices.length > 0 ? (
                  devices.map((device: Device) => (
                    <div 
                      key={device.id}
                      className="flex items-center justify-between p-4 rounded-lg"
                      style={{ backgroundColor: colors.background }}
                    >
                      <div className="flex items-center gap-4">
                        <div 
                          className="p-3 rounded-lg"
                          style={{ backgroundColor: `${colors.primary}10` }}
                        >
                          {getDeviceIcon(device.type)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                              {device.name}
                            </h3>
                            {device.current && (
                              <span 
                                className="text-[10px] px-1.5 py-0.5 rounded-full"
                                style={{ 
                                  backgroundColor: `${colors.success}20`,
                                  color: colors.success
                                }}
                              >
                                Current
                              </span>
                            )}
                          </div>
                          <p className="text-xs" style={{ color: colors.textSecondary }}>
                            Last active: {device.lastActive} • {device.location}
                          </p>
                        </div>
                      </div>
                      
                      {!device.current && (
                        <button 
                          className="px-3 py-1.5 text-xs rounded-lg"
                          style={{ 
                            backgroundColor: `${colors.danger}10`,
                            color: colors.danger,
                            border: `1px solid ${colors.danger}30`
                          }}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-xs py-4 text-center" style={{ color: colors.textTertiary }}>
                    No other active sessions or connected devices.
                  </p>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Delete Account Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div 
            className="fixed inset-0 flex items-center justify-center p-4 z-50"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}
            onClick={() => setShowDeleteConfirm(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="rounded-xl shadow-xl w-full max-w-md overflow-hidden"
              style={{ backgroundColor: colors.surface }}
              onClick={(e) => e.stopPropagation()}
            >
              <div 
                className="px-6 py-4 border-b flex items-center gap-3"
                style={{ borderColor: colors.divider }}
              >
                <div 
                  className="p-2 rounded-lg"
                  style={{ backgroundColor: `${colors.danger}20` }}
                >
                  <AlertCircle className="w-5 h-5" style={{ color: colors.danger }} />
                </div>
                <h3 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>
                  Delete Account
                </h3>
              </div>

              <div className="p-6">
                <p className="text-sm mb-4" style={{ color: colors.textSecondary }}>
                  Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently lost.
                </p>

                <div 
                  className="p-3 rounded-lg text-sm mb-4"
                  style={{ backgroundColor: `${colors.danger}10` }}
                >
                  <p style={{ color: colors.danger }}>
                    This includes:
                  </p>
                  <ul className="list-disc list-inside mt-2 space-y-1" style={{ color: colors.textSecondary }}>
                    <li>All your projects and tasks</li>
                    <li>Team memberships and invitations</li>
                    <li>Personal settings and preferences</li>
                    <li>All associated data and files</li>
                  </ul>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 px-4 py-2 text-sm rounded-lg"
                    style={{ 
                      backgroundColor: 'transparent',
                      border: `1px solid ${colors.border}`,
                      color: colors.textSecondary
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      // Handle delete account logic
                    }}
                    className="flex-1 px-4 py-2 text-sm rounded-lg text-white"
                    style={{ backgroundColor: colors.danger }}
                  >
                    Delete Account
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Settings;