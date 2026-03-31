// src/pages/FunctionalMentor/Dashboard/profileTab.tsx
import React, { useState } from 'react';
import { 
  Briefcase, 
  MapPin, 
  Mail, 
  Globe, 
  Award,
  Edit2,
  PlusCircle,
  Tag,
  CheckCircle,
  ExternalLink
} from 'lucide-react';
import VacancyInvitationModal from '@/pages/FunctionalMentor/Dashboard/InvitationFlow/VacancyInvitationModal';

interface ProfileTabProps {
  colors: any;
}

const ProfileTab: React.FC<ProfileTabProps> = ({ colors }) => {
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  
  const mentorData = {
    name: "Dr. Sarah Chen",
    role: "Industry Architecture Lead",
    organization: "Global Tech Solutions",
    experience: "15+ Years",
    location: "San Francisco, CA (Remote)",
    email: "sarah.chen@industry.com",
    phone: "+1 (555) 123-4567",
    website: "sarahchen.tech",
    bio: "Former Principal Architect with expertise in scaling distributed systems and cloud-native transformations. Dedicated to mentoring high-impact startup teams.",
    expertise: ["Cloud Native", "Microservices", "System Design", "DevOps"],
    achievements: [
      "Led 20+ Enterprise Migrations",
      "Author of 'Scalable Architecture Patterns'",
      "Industry Speaker at KubeCon"
    ],
    nicTags: ["FinTech", "SaaS", "DeepTech", "Enterprise Software"],
    onboardingStatus: "100% Complete"
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Sidebar: Basic Info & Quick Actions */}
      <div className="lg:col-span-1 space-y-6">
        <div className="rounded-2xl p-6 shadow-sm border" style={{ backgroundColor: colors.cream, borderColor: `${colors.weatheredSaddle}20` }}>
          <div className="flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-2xl mb-4 relative group cursor-pointer overflow-hidden border-2" style={{ borderColor: colors.desertSaddle }}>
               <div className="w-full h-full flex items-center justify-center text-3xl font-bold" style={{ backgroundColor: colors.espresso, color: colors.cream }}>
                 SC
               </div>
               <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                 <Edit2 className="w-5 h-5 text-white" />
               </div>
            </div>
            <h3 className="text-xl font-bold" style={{ color: colors.espresso }}>{mentorData.name}</h3>
            <p className="text-sm font-medium" style={{ color: colors.desertSaddle }}>{mentorData.role}</p>
            
            <div className="mt-6 w-full space-y-3">
              <button 
                onClick={() => setIsInviteModalOpen(true)}
                className="w-full py-2.5 rounded-xl flex items-center justify-center space-x-2 shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
                style={{ backgroundColor: colors.desertSaddle, color: colors.cream }}
              >
                <PlusCircle className="w-4 h-4" />
                <span className="text-sm font-semibold">Invite against Vacancy</span>
              </button>
              <button className="w-full py-2.5 rounded-xl flex items-center justify-center space-x-2 border transition-colors hover:bg-gray-50"
                      style={{ borderColor: colors.weatheredSaddle, color: colors.espresso }}>
                <Edit2 className="w-4 h-4" />
                <span className="text-sm font-semibold">Edit Public Profile</span>
              </button>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t space-y-4" style={{ borderColor: `${colors.weatheredSaddle}20` }}>
            <div className="flex items-center space-x-3 text-xs" style={{ color: colors.weatheredSaddle }}>
              <Briefcase className="w-4 h-4" />
              <span>{mentorData.organization} • {mentorData.experience}</span>
            </div>
            <div className="flex items-center space-x-3 text-xs" style={{ color: colors.weatheredSaddle }}>
              <MapPin className="w-4 h-4" />
              <span>{mentorData.location}</span>
            </div>
            <div className="flex items-center space-x-3 text-xs" style={{ color: colors.weatheredSaddle }}>
              <Mail className="w-4 h-4" />
              <span>{mentorData.email}</span>
            </div>
            <div className="flex items-center space-x-3 text-xs" style={{ color: colors.weatheredSaddle }}>
              <Globe className="w-4 h-4" />
              <span className="cursor-pointer hover:underline">{mentorData.website}</span>
            </div>
          </div>
        </div>

        {/* Onboarding Progress Card */}
        <div className="rounded-2xl p-5 border shadow-inner" style={{ backgroundColor: `${colors.espresso}05`, borderColor: `${colors.weatheredSaddle}10` }}>
          <div className="flex justify-between items-center mb-4">
             <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.espresso }}>Onboarding Status</h4>
             <CheckCircle className="w-4 h-4 text-green-600" />
          </div>
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-2xl font-bold" style={{ color: colors.espresso }}>100%</span>
            <span className="text-[10px]" style={{ color: colors.weatheredSaddle }}>Profile Verified & Tagged</span>
          </div>
          <div className="w-full h-1.5 bg-gray-200 rounded-full">
            <div className="h-full bg-green-600 rounded-full" style={{ width: '100%' }}></div>
          </div>
        </div>
      </div>

      {/* Main Content Area: Bio, Expertise, Achievements */}
      <div className="lg:col-span-2 space-y-6">
        {/* Bio Section */}
        <div className="rounded-2xl p-6 shadow-sm border" style={{ backgroundColor: colors.cream, borderColor: `${colors.weatheredSaddle}20` }}>
          <h4 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: colors.espresso }}>Professional Statement</h4>
          <p className="text-sm leading-relaxed" style={{ color: colors.weatheredSaddle }}>
            {mentorData.bio}
          </p>
        </div>

        {/* Industry Tagging (NIC) */}
        <div className="rounded-2xl p-6 shadow-sm border" style={{ backgroundColor: colors.cream, borderColor: `${colors.weatheredSaddle}20` }}>
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-bold uppercase tracking-wider flex items-center space-x-2" style={{ color: colors.espresso }}>
              <Tag className="w-4 h-4" />
              <span>NIC Industry Tagging</span>
            </h4>
            <button className="text-xs font-medium hover:underline flex items-center" style={{ color: colors.desertSaddle }}>
              Manage Tags <ExternalLink className="w-3 h-3 ml-1" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {mentorData.nicTags.map(tag => (
              <span key={tag} className="px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm transition-transform hover:scale-105"
                    style={{ backgroundColor: colors.beige, color: colors.espresso, border: `1px solid ${colors.weatheredSaddle}30` }}>
                #{tag}
              </span>
            ))}
            <button className="px-3 py-1.5 rounded-lg text-xs font-medium border-2 border-dashed flex items-center space-x-1"
                    style={{ borderColor: `${colors.weatheredSaddle}40`, color: colors.weatheredSaddle }}>
              <PlusCircle className="w-3 h-3" />
              <span>Add Tag</span>
            </button>
          </div>
        </div>

        {/* Domain Expertise & Achievements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl p-6 shadow-sm border" style={{ backgroundColor: colors.cream, borderColor: `${colors.weatheredSaddle}20` }}>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: colors.espresso }}>Domain Expertise</h4>
            <div className="space-y-3">
              {mentorData.expertise.map(exp => (
                <div key={exp} className="flex items-center justify-between group cursor-default">
                  <span className="text-sm" style={{ color: colors.weatheredSaddle }}>{exp}</span>
                  <div className="flex space-x-1">
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} className={`w-1.5 h-1.5 rounded-full ${i <= 4 ? '' : 'opacity-20'}`} 
                           style={{ backgroundColor: i <= 4 ? colors.desertSaddle : colors.weatheredSaddle }}></div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl p-6 shadow-sm border" style={{ backgroundColor: colors.cream, borderColor: `${colors.weatheredSaddle}20` }}>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: colors.espresso }}>Key Achievements</h4>
            <div className="space-y-4">
              {mentorData.achievements.map((ach, idx) => (
                <div key={idx} className="flex items-start space-x-3">
                  <div className="mt-1 p-1 rounded-full" style={{ backgroundColor: `${colors.desertSaddle}20` }}>
                     <Award className="w-3 h-3" style={{ color: colors.desertSaddle }} />
                  </div>
                  <span className="text-xs leading-relaxed" style={{ color: colors.weatheredSaddle }}>{ach}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Invitation Modal */}
      <VacancyInvitationModal 
        isOpen={isInviteModalOpen} 
        onClose={() => setIsInviteModalOpen(false)} 
        colors={colors}
      />
    </div>
  );
};

export default ProfileTab;
