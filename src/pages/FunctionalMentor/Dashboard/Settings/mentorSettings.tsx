// src/pages/FunctionalMentor/Dashboard/Settings/mentorSettings.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, 
  Bell, 
  Eye, 
  Check, 
  Save, 
  Key, 
  Smartphone, 
  Zap,
  Activity,
  ChevronRight,
  LogOut
} from 'lucide-react';

const colors = {
  espresso: "#2C1810",
  weatheredSaddle: "#8B5A2B",
  desertSaddle: "#C66B3D",
  cream: "#FDF6E9",
  beige: "#FAF3E5",
  forest: "#3D4B3D",
  surface: "#FFFFFF",
  border: "rgba(139, 105, 73, 0.15)",
};

type SettingsTab = 'advisory' | 'security' | 'notifications' | 'account' | 'advanced';

const MentorSettings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('advisory');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    }, 1000);
  };

  const tabs = [
    { id: 'advisory', label: 'Advisory', icon: Zap },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'advanced', label: 'Advanced', icon: Activity },
  ] as const;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-12 text-black">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: colors.espresso }}>Command Settings</h1>
          <p className="text-sm font-medium mt-1" style={{ color: colors.weatheredSaddle }}>Manage your advisory footprint and security architecture</p>
        </div>
        
        <div className="flex items-center gap-4">
          <AnimatePresence>
            {saveSuccess && (
              <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-green-600 font-bold text-sm">
                <Check className="w-4 h-4" /> Changes Applied
              </motion.div>
            )}
          </AnimatePresence>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2.5 rounded-xl flex items-center gap-2 font-bold shadow-xl transition-all active:scale-95 disabled:opacity-50"
            style={{ backgroundColor: colors.espresso, color: colors.cream }}
          >
            {isSaving ? <Activity className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isSaving ? 'Processing...' : 'Save Architecture'}
          </button>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl mb-8 overflow-x-auto no-scrollbar max-w-fit border shadow-sm bg-white/50" 
           style={{ borderColor: colors.border }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as SettingsTab)}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === tab.id ? 'shadow-md' : 'hover:bg-black/5'
            }`}
            style={{
              backgroundColor: activeTab === tab.id ? colors.espresso : 'transparent',
              color: activeTab === tab.id ? colors.cream : colors.weatheredSaddle,
            }}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <motion.div 
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-12 gap-8"
      >
        {/* Main Settings Form */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          {activeTab === 'advisory' && (
            <section className="space-y-6">
              <div className="p-8 rounded-3xl border bg-white shadow-sm" style={{ borderColor: colors.border }}>
                <h3 className="font-bold text-lg mb-6 flex items-center gap-2" style={{ color: colors.espresso }}>
                  <Zap className="w-5 h-5 text-orange-400" /> Advisory Availability
                </h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 border border-dashed">
                    <div>
                      <p className="text-sm font-bold" style={{ color: colors.espresso }}>Stealth Review Mode</p>
                      <p className="text-xs" style={{ color: colors.weatheredSaddle }}>Hide your 'Active Reviewing' status from non-priority teams</p>
                    </div>
                    <div className="w-12 h-6 rounded-full bg-green-500 relative cursor-pointer">
                      <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-white shadow-sm" />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <label className="text-xs font-bold tracking-widest uppercase opacity-40">Advisory Load Limit</label>
                        <select className="w-full h-12 px-4 rounded-xl border font-bold text-sm bg-gray-50 focus:outline-none">
                           <option>3 Concurrent Projects (Recommended)</option>
                           <option>5 Concurrent Projects (High Capacity)</option>
                           <option>Unlimited Review Mode</option>
                        </select>
                     </div>
                     <div className="space-y-2">
                        <label className="text-xs font-bold tracking-widest uppercase opacity-40">Primary NIC Industry</label>
                        <select className="w-full h-12 px-4 rounded-xl border font-bold text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-400">
                           <option>Information Technology (NIC-62)</option>
                           <option>Architecture & Engineering (NIC-71)</option>
                           <option>Management Consultancy (NIC-70)</option>
                        </select>
                     </div>
                  </div>
                </div>
              </div>

              <div className="p-8 rounded-3xl border bg-white shadow-sm" style={{ borderColor: colors.border }}>
                 <h3 className="font-bold text-lg mb-6 flex items-center gap-2" style={{ color: colors.espresso }}>
                    <Eye className="w-5 h-5 text-blue-400" /> Visibility Preferences
                 </h3>
                 <div className="space-y-4">
                    {['Public Bio for Recruiter Search', 'Auto-Tagging of Mentorship Success', 'Global Architecture Contribution Log'].map((item) => (
                      <div key={item} className="flex items-center justify-between py-2">
                         <span className="text-sm font-bold" style={{ color: colors.espresso }}>{item}</span>
                         <div className="w-10 h-5 rounded-full bg-gray-200" />
                      </div>
                    ))}
                 </div>
              </div>
            </section>
          )}

          {activeTab === 'security' && (
            <section className="space-y-6">
              <div className="p-8 rounded-3xl border bg-white shadow-sm" style={{ borderColor: colors.border }}>
                <h2 className="text-lg font-bold mb-6" style={{ color: colors.espresso }}>Multi-Factor Authentication</h2>
                <div className="p-6 rounded-2xl bg-orange-50/50 border border-orange-200/50 flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-white shadow-md">
                    <Smartphone className="w-6 h-6 text-orange-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold" style={{ color: colors.espresso }}>Authenticate via Secure OTP</p>
                    <p className="text-xs mt-1 leading-relaxed" style={{ color: colors.weatheredSaddle }}>Your registered email (sarah.chen@industry.com) is currently used for one-tap magic link logins and OTP verification.</p>
                    <button className="mt-4 text-xs font-bold text-orange-600 hover:underline">Revoke all active sessions</button>
                  </div>
                  <div className="w-12 h-6 rounded-full bg-green-500 relative">
                     <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-white shadow-sm" />
                  </div>
                </div>
              </div>

              <div className="p-8 rounded-3xl border bg-white shadow-sm" style={{ borderColor: colors.border }}>
                 <h2 className="text-lg font-bold mb-6" style={{ color: colors.espresso }}>Credential Management</h2>
                 <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 border">
                       <div className="flex items-center gap-3">
                          <Key className="w-5 h-5 opacity-40" />
                          <div>
                             <p className="text-sm font-bold">Industry Access Keys</p>
                             <p className="text-[10px] opacity-60">Last updated 14 days ago</p>
                          </div>
                       </div>
                       <button className="text-xs font-bold px-4 py-2 rounded-lg bg-white border shadow-sm">Update</button>
                    </div>
                 </div>
              </div>
            </section>
          )}

          {activeTab === 'advanced' && (
            <section className="space-y-6">
               <div className="p-8 rounded-3xl border bg-white shadow-sm" style={{ borderColor: colors.border }}>
                  <h2 className="text-lg font-bold mb-6" style={{ color: colors.espresso }}>System Parameters</h2>
                  <div className="space-y-6">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                           <label className="text-xs font-bold uppercase opacity-40">Data Retention</label>
                           <select className="w-full h-12 px-4 rounded-xl border bg-gray-50 font-bold text-sm">
                              <option>Cycle-Basis (90 Days)</option>
                              <option>Project-Basis (Duration)</option>
                              <option>Permanent Archive</option>
                           </select>
                        </div>
                        <div className="space-y-2">
                           <label className="text-xs font-bold uppercase opacity-40">API Sync Level</label>
                           <select className="w-full h-12 px-4 rounded-xl border bg-gray-50 font-bold text-sm">
                              <option>Real-Time Broadcast</option>
                              <option>Batch Processing (Hourly)</option>
                              <option>Manual Trigger Only</option>
                           </select>
                        </div>
                     </div>
                  </div>
               </div>

               <div className="p-8 rounded-3xl border shadow-sm" style={{ backgroundColor: '#FFF5F5', borderColor: '#FFE5E5' }}>
                  <h2 className="text-lg font-bold mb-4" style={{ color: '#E53E3E' }}>Danger Zone</h2>
                  <p className="text-xs mb-6 font-medium" style={{ color: '#C53030' }}>Once you initiate account termination, all governance logs and advisory history will be queued for industry-standard deletion.</p>
                  <button className="w-full p-4 rounded-2xl border flex items-center justify-between group transition-all hover:bg-red-600 bg-white" 
                          style={{ borderColor: '#FFE5E5' }}>
                     <div className="flex items-center gap-4">
                        <div className="p-2 rounded-xl bg-red-50 text-red-600 group-hover:bg-red-500 group-hover:text-white transition-colors">
                           <LogOut className="w-5 h-5" />
                        </div>
                        <div className="text-left">
                           <p className="text-sm font-bold group-hover:text-white">Request Account Deletion</p>
                           <p className="text-[10px] opacity-60 group-hover:text-red-100 italic">This action is irreversible after 30 days.</p>
                        </div>
                     </div>
                     <ChevronRight className="w-5 h-5 text-red-300 group-hover:text-white group-hover:translate-x-1 transition-all" />
                  </button>
               </div>
            </section>
          )}

          {/* Other tabs can be empty or have basic placeholders if needed, but I'll add Notification Hub */}
          {activeTab === 'notifications' && (
            <div className="p-8 rounded-3xl border bg-white shadow-sm" style={{ borderColor: colors.border }}>
              <h2 className="text-lg font-bold mb-6" style={{ color: colors.espresso }}>Frequency & Channels</h2>
              <div className="space-y-6">
                {['Direct Messages & Mentions', 'Critical Governance Alerts', 'Industry Architecture Updates', 'Weekly Productivity Reports'].map((label) => (
                  <div key={label} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold">{label}</p>
                      <div className="flex items-center gap-4 mt-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" defaultChecked className="accent-orange-500" />
                          <span className="text-[10px] font-bold opacity-60 uppercase">Email</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" className="accent-orange-500" />
                          <span className="text-[10px] font-bold opacity-60 uppercase">Push</span>
                        </label>
                      </div>
                    </div>
                    <div className="w-12 h-6 rounded-full bg-green-500 relative">
                       <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-white shadow-sm" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Info Panels */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          <div className="p-6 rounded-3xl border shadow-xl overflow-hidden relative" 
               style={{ backgroundColor: colors.espresso, borderColor: colors.espresso }}>
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/5 blur-3xl" />
            <div className="relative z-10">
              <h4 className="font-bold text-lg mb-2" style={{ color: colors.cream }}>Profile Audit</h4>
              <p className="text-xs mb-6 opacity-60" style={{ color: colors.cream }}>Strength: 82% (Excellent)</p>
              <div className="w-full h-1.5 rounded-full bg-white/10 mb-6">
                <div className="h-full rounded-full w-[82%]" style={{ backgroundColor: colors.desertSaddle }} />
              </div>
              <ul className="space-y-3">
                <li className="flex items-center gap-3 text-xs" style={{ color: colors.cream }}>
                  <Check className="w-4 h-4 text-green-400" /> Identity Verified
                </li>
                <li className="flex items-center gap-3 text-xs" style={{ color: colors.cream }}>
                  <Check className="w-4 h-4 text-green-400" /> Advisory Rights Active
                </li>
                <li className="flex items-center gap-3 text-xs" style={{ color: colors.cream }}>
                  <Smartphone className="w-4 h-4 opacity-50" /> Add Hardware Key
                </li>
              </ul>
            </div>
          </div>
          
          <div className="p-6 rounded-3xl border bg-white shadow-sm" style={{ borderColor: colors.border }}>
             <h4 className="font-bold text-sm mb-4" style={{ color: colors.espresso }}>Recent Changes</h4>
             <div className="space-y-4">
                {[1, 2].map((i) => (
                  <div key={i} className="flex gap-3">
                     <div className="w-1 h-1 rounded-full bg-orange-400 mt-1.5" />
                     <div>
                        <p className="text-xs font-bold leading-tight">MFA Security Settings Updated</p>
                        <p className="text-[10px] opacity-40 mt-0.5">March 22, 2024</p>
                     </div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default MentorSettings;
