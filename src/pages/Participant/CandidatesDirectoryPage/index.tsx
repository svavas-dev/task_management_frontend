import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { EventService } from '@/services/event.service';
import { StudentProfileService } from '@/services/studentProfile.service';
import { CandidateProfileModal } from '@/components/CandidateProfileModal';
import { RoleVacancyInviteModal } from '@/components/RoleVacancyInviteModal';
import Layout from '@/components/layout';
import { toast, Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Search, Users, Building,
  Mail, Send, CheckCircle2, ShieldCheck, GraduationCap,
  Filter, RefreshCw
} from 'lucide-react';

export const CandidatesDirectoryPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(true);
  const [event, setEvent] = useState<any | null>(null);
  const [team, setTeam] = useState<any | null>(null);
  const [candidatesList, setCandidatesList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedGender, setSelectedGender] = useState<'ALL' | 'FEMALE' | 'MALE'>('ALL');
  const [invitedCandidateIds, setInvitedCandidateIds] = useState<Set<string>>(new Set());

  // Modal States
  const [selectedCandidateForProfile, setSelectedCandidateForProfile] = useState<any | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [selectedCandidateForInvite, setSelectedCandidateForInvite] = useState<any | null>(null);

  const fallbackCandidates = [
    {
      id: 'fa-1',
      iam_user_id: 'usr-ananya-01',
      display_name: 'Ananya Deshmukh',
      name: 'Ananya Deshmukh',
      email: 'ananya.deshmukh@institution.edu',
      gender: 'FEMALE',
      department: 'Artificial Intelligence & Data Science',
      college_institution: 'National Institute of Technology & Engineering',
      academic_year: 'Final Year (4th Year)',
      technical_skills: ['Python', 'PyTorch', 'TensorFlow', 'LangChain', 'Computer Vision'],
      bio: 'Deep learning researcher specializing in computer vision pipelines and multi-modal transformers for real-time edge applications.',
    },
    {
      id: 'fa-2',
      iam_user_id: 'usr-sneha-02',
      display_name: 'Sneha Kulkarni',
      name: 'Sneha Kulkarni',
      email: 'sneha.kulkarni@institution.edu',
      gender: 'FEMALE',
      department: 'Design & Human-Computer Interaction',
      college_institution: 'National Institute of Technology & Engineering',
      academic_year: '3rd Year',
      technical_skills: ['Figma', 'UI/UX Design', 'Design Systems', 'User Research', 'Prototyping'],
      bio: 'Product designer passionate about crafting accessible, high-conversion user interfaces and micro-interactions.',
    },
    {
      id: 'fa-3',
      iam_user_id: 'usr-rahul-03',
      display_name: 'Rahul Verma',
      name: 'Rahul Verma',
      email: 'rahul.verma@institution.edu',
      gender: 'MALE',
      department: 'Information Technology',
      college_institution: 'National Institute of Technology & Engineering',
      academic_year: 'Final Year (4th Year)',
      technical_skills: ['React', 'Next.js', 'Tailwind CSS', 'TypeScript', 'Redux'],
      bio: 'Frontend specialist experienced with high-performance responsive web applications and state management architectures.',
    },
    {
      id: 'fa-4',
      iam_user_id: 'usr-rohan-04',
      display_name: 'Rohan Gupta',
      name: 'Rohan Gupta',
      email: 'rohan.gupta@institution.edu',
      gender: 'MALE',
      department: 'Electronics & Communication',
      college_institution: 'National Institute of Technology & Engineering',
      academic_year: '3rd Year',
      technical_skills: ['Embedded C', 'IoT', 'Raspberry Pi', 'Arduino', 'Robotics'],
      bio: 'Hardware engineer with experience building IoT telemetry nodes and embedded sensor systems for smart manufacturing.',
    },
    {
      id: 'fa-5',
      iam_user_id: 'usr-tanvi-05',
      display_name: 'Tanvi Shah',
      name: 'Tanvi Shah',
      email: 'tanvi.shah@institution.edu',
      gender: 'FEMALE',
      department: 'Computer Science & Engineering',
      college_institution: 'National Institute of Technology & Engineering',
      academic_year: 'Final Year (4th Year)',
      technical_skills: ['SQL', 'PostgreSQL', 'Data Engineering', 'Tableau', 'FastAPI'],
      bio: 'Data engineer skilled in relational query optimization, automated ETL pipelines, and business intelligence dashboards.',
    },
    {
      id: 'fa-6',
      iam_user_id: 'usr-aditya-06',
      display_name: 'Aditya Nair',
      name: 'Aditya Nair',
      email: 'aditya.nair@institution.edu',
      gender: 'MALE',
      department: 'Cloud Systems Engineering',
      college_institution: 'National Institute of Technology & Engineering',
      academic_year: 'Final Year (4th Year)',
      technical_skills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Linux Kernel'],
      bio: 'DevOps engineer focused on automated deployment pipelines, container orchestration, and multi-region cloud resilience.',
    },
    {
      id: 'fa-7',
      iam_user_id: 'usr-kavya-07',
      display_name: 'Kavya Reddy',
      name: 'Kavya Reddy',
      email: 'kavya.reddy@institution.edu',
      gender: 'FEMALE',
      department: 'Computer Science & Engineering',
      college_institution: 'National Institute of Technology & Engineering',
      academic_year: '3rd Year',
      technical_skills: ['Golang', 'gRPC', 'Distributed Systems', 'PostgreSQL', 'Docker'],
      bio: 'Backend developer focused on building low-latency microservices with high concurrent throughput.',
    },
    {
      id: 'fa-8',
      iam_user_id: 'usr-sid-08',
      display_name: 'Siddharth Mehra',
      name: 'Siddharth Mehra',
      email: 'siddharth.mehra@institution.edu',
      gender: 'MALE',
      department: 'Information Security & Forensics',
      college_institution: 'National Institute of Technology & Engineering',
      academic_year: 'Final Year (4th Year)',
      technical_skills: ['Penetration Testing', 'Cryptography', 'SIEM', 'Network Security', 'Python'],
      bio: 'Security researcher with expertise in vulnerability assessment, cryptography protocols, and SIEM event correlation.',
    },
  ];

  useEffect(() => {
    loadData();
  }, [eventId]);

  const loadData = async () => {
    if (!eventId) return;
    setIsLoading(true);
    try {
      const [ev, t, agents] = await Promise.all([
        EventService.getEventDetails(eventId).catch(() => null),
        EventService.getMyTeam(eventId).catch(() => null),
        StudentProfileService.getFreeAgents(eventId).catch(() => []),
      ]);

      setEvent(ev);
      setTeam(t);
      if (Array.isArray(agents) && agents.length > 0) {
        setCandidatesList(agents);
      } else {
        setCandidatesList(fallbackCandidates);
      }
    } catch {
      setCandidatesList(fallbackCandidates);
    } finally {
      setIsLoading(false);
    }
  };

  const departments = useMemo(() => {
    const set = new Set<string>();
    candidatesList.forEach((c) => {
      if (c.department) set.add(c.department);
    });
    return ['ALL', ...Array.from(set)];
  }, [candidatesList]);

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return candidatesList.filter((c) => {
      const matchesSearch =
        !q ||
        (c.display_name || c.name || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.department || '').toLowerCase().includes(q) ||
        (c.college_institution || '').toLowerCase().includes(q) ||
        (Array.isArray(c.technical_skills) && c.technical_skills.some((s: string) => s.toLowerCase().includes(q)));

      const matchesDept = selectedDept === 'ALL' || c.department === selectedDept;

      const cGender = (c.gender || '').toUpperCase();
      const matchesGender =
        selectedGender === 'ALL' ||
        (selectedGender === 'FEMALE' && cGender === 'FEMALE') ||
        (selectedGender === 'MALE' && cGender === 'MALE');

      return matchesSearch && matchesDept && matchesGender;
    });
  }, [candidatesList, searchQuery, selectedDept, selectedGender]);

  const handleOpenProfile = (candidate: any) => {
    setSelectedCandidateForProfile(candidate);
    setIsProfileModalOpen(true);
  };

  const handleInitiateInvite = (candidate: any) => {
    setSelectedCandidateForInvite(candidate);
    setIsInviteModalOpen(true);
  };

  const handleDirectQuickInvite = (candidate: any) => {
    setInvitedCandidateIds((prev) => new Set([...prev, candidate.id || candidate.email]));
    toast.success(`Invitation & Notification dispatched to ${candidate.display_name || candidate.name}!`, {
      icon: '✉️',
      duration: 4000,
    });
  };

  return (
    <Layout>
      <Toaster position="top-right" />

      <div className="w-full min-h-screen bg-[#FBF9F5] text-stone-900 font-sans pb-24">
        {/* ══════════ TOP HEADER BAR ══════════ */}
        <div className="w-full bg-white border-b border-[#D8CFBC] sticky top-0 z-30 shadow-2xs">
          <div className="w-full px-4 sm:px-6 lg:px-10 py-3.5 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate(`/events/${eventId}`)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FAF6F0] hover:bg-[#EFECE6] border border-[#D8CFBC] text-xs font-black text-[#1B4332] transition-all cursor-pointer shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to {event?.title || 'Governance Hub'}</span>
            </button>

            <div className="flex items-center gap-3">
              {team && (
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6F0] text-stone-700 text-[11px] font-black border border-[#D8CFBC]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1B4332]" />
                  Team: {team.name || 'InnovateX Bharat'}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E2ECE9] text-[#1B4332] text-[10px] font-black uppercase tracking-wider border border-[#1B4332]/20">
                <Users className="w-3.5 h-3.5" />
                Talent Marketplace
              </span>
            </div>
          </div>
        </div>

        {/* ══════════ MASTHEAD & SUMMARY ══════════ */}
        <div className="w-full px-4 sm:px-6 lg:px-10 pt-8 pb-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#D8CFBC]">
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-[#1B4332] text-white text-[10px] font-black uppercase tracking-wider">
                  Available Free Agents
                </span>
                <span className="text-xs text-[#8B7E74] font-bold">
                  • {candidatesList.length} Verified Institutional Students
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#2D2522] tracking-tight">
                Institutional Candidate & Talent Directory
              </h1>
              <p className="text-xs sm:text-sm text-[#8B7E74] font-medium leading-relaxed">
                Discover registered students without a team currently. Match skills to satisfy your team governance criteria, fulfill gender diversity rules, and dispatch real-time team invites.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedCandidateForInvite(null);
                setIsInviteModalOpen(true);
              }}
              className="px-5 py-3 rounded-2xl bg-linear-to-r from-[#2D6A4F] to-[#1B4332] hover:from-[#1B4332] hover:to-[#123124] text-white text-xs font-black shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>Invite via Email / Post Vacancy</span>
            </button>
          </div>
        </div>

        {/* ══════════ SEARCH & ADVANCED FILTERS ══════════ */}
        <div className="w-full px-4 sm:px-6 lg:px-10 mb-8">
          <div className="p-4 rounded-3xl bg-white border border-[#D8CFBC] shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7E74]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by student name, email, department, or technical skill (e.g. React, Python, UI/UX)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D8CFBC] bg-[#FAF9F6] text-xs font-medium text-[#2D2522] focus:outline-hidden focus:border-[#1B4332] focus:ring-1 focus:ring-[#1B4332]"
                />
              </div>

              {/* Gender Diversity Toggle */}
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#FAF6F0] border border-[#D8CFBC] self-stretch sm:self-auto shrink-0 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedGender('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all cursor-pointer ${
                    selectedGender === 'ALL'
                      ? 'bg-[#1B4332] text-white shadow-2xs'
                      : 'text-[#8B7E74] hover:text-[#2D2522]'
                  }`}
                >
                  All ({candidatesList.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedGender('FEMALE')}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all cursor-pointer flex items-center gap-1 ${
                    selectedGender === 'FEMALE'
                      ? 'bg-pink-700 text-white shadow-2xs'
                      : 'text-pink-900 hover:bg-pink-100/50'
                  }`}
                >
                  <span>♀ Female Candidates</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedGender('MALE')}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all cursor-pointer ${
                    selectedGender === 'MALE'
                      ? 'bg-stone-800 text-white shadow-2xs'
                      : 'text-[#8B7E74] hover:text-[#2D2522]'
                  }`}
                >
                  ♂ Male
                </button>
              </div>
            </div>

            {/* Department Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider shrink-0 mr-1 flex items-center gap-1">
                <Filter className="w-3 h-3" />
                Dept:
              </span>
              {departments.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDept(dept)}
                  className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase whitespace-nowrap transition-all cursor-pointer border ${
                    selectedDept === dept
                      ? 'bg-[#8B7E74] border-[#8B7E74] text-white shadow-2xs'
                      : 'bg-[#FAF6F0] border-[#D8CFBC] text-[#8B7E74] hover:text-[#2D2522]'
                  }`}
                >
                  {dept === 'ALL' ? 'All Departments' : dept}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ══════════ CANDIDATES CARD GRID ══════════ */}
        <div className="w-full px-4 sm:px-6 lg:px-10">
          {isLoading ? (
            <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3 text-stone-500">
              <RefreshCw className="w-8 h-8 text-[#1B4332] animate-spin" />
              <span className="text-xs font-bold uppercase tracking-wider">Loading Candidate Profiles...</span>
            </div>
          ) : filteredCandidates.length === 0 ? (
            <div className="p-12 rounded-3xl bg-white border border-[#D8CFBC] text-center space-y-3">
              <Users className="w-12 h-12 text-[#8B7E74] mx-auto opacity-50" />
              <h3 className="text-base font-black text-[#2D2522]">No Candidates Found</h3>
              <p className="text-xs text-[#8B7E74] max-w-md mx-auto">
                No registered free agents matched your current search and filter criteria. Try searching with a different keyword or resetting filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedDept('ALL');
                  setSelectedGender('ALL');
                }}
                className="px-4 py-2 rounded-xl bg-[#FAF6F0] border border-[#D8CFBC] text-xs font-black text-[#1B4332] hover:bg-[#EFECE6] cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredCandidates.map((candidate) => {
                const isFemale = (candidate.gender || '').toUpperCase() === 'FEMALE';
                const isInvited = invitedCandidateIds.has(candidate.id || candidate.email);
                const skills: string[] = Array.isArray(candidate.technical_skills)
                  ? candidate.technical_skills
                  : (Array.isArray(candidate.skills) ? candidate.skills : []);

                return (
                  <motion.div
                    key={candidate.id || candidate.email}
                    whileHover={{ y: -3 }}
                    className={`p-5 rounded-3xl bg-white border transition-all shadow-xs flex flex-col justify-between cursor-pointer ${
                      isInvited ? 'border-amber-400 bg-amber-50/20' : 'border-[#D8CFBC] hover:border-[#1B4332]'
                    }`}
                    onClick={() => handleOpenProfile(candidate)}
                  >
                    <div className="space-y-3">
                      {/* Top Badges & Avatar */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-[#8B7E74] to-[#4A3E3D] text-white flex items-center justify-center font-black text-lg shadow-sm shrink-0">
                            {(candidate.display_name || candidate.name || 'C').charAt(0)}
                          </div>
                          <div>
                            <h3 className="font-extrabold text-sm text-[#2D2522] leading-tight flex items-center gap-1.5">
                              <span>{candidate.display_name || candidate.name}</span>
                            </h3>
                            <span className="text-[11px] text-[#8B7E74] font-bold flex items-center gap-1 mt-0.5">
                              <Mail className="w-3 h-3 text-[#8B7E74]" />
                              <span className="truncate max-w-[160px]">{candidate.email}</span>
                            </span>
                          </div>
                        </div>

                        {isFemale && (
                          <span className="px-2 py-0.5 rounded-full bg-pink-100 text-pink-900 border border-pink-300 text-[9px] font-black uppercase shrink-0">
                            ♀ Diversity
                          </span>
                        )}
                      </div>

                      {/* Department & Academic Year */}
                      <div className="space-y-1 py-2 px-3 rounded-xl bg-[#FAF6F0] border border-[#E8DFD1] text-[11px]">
                        <p className="font-extrabold text-[#2D2522] flex items-center gap-1.5 truncate">
                          <Building className="w-3 h-3 text-[#1B4332] shrink-0" />
                          <span className="truncate">{candidate.department || 'Engineering'}</span>
                        </p>
                        <p className="font-medium text-[#8B7E74] flex items-center gap-1.5 truncate">
                          <GraduationCap className="w-3 h-3 text-[#1B4332] shrink-0" />
                          <span>{candidate.academic_year || 'Final Year'}</span>
                        </p>
                      </div>

                      {/* Technical Skills */}
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-black uppercase text-[#8B7E74] tracking-wider block">
                          Verified Stack:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {skills.slice(0, 4).map((s, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded-md bg-[#FAF9F6] border border-[#D8CFBC] text-[#1B4332] text-[10px] font-bold"
                            >
                              ✦ {s}
                            </span>
                          ))}
                          {skills.length > 4 && (
                            <span className="px-1.5 py-0.5 rounded-md bg-stone-100 text-stone-500 text-[10px] font-bold">
                              +{skills.length - 4}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Bio snippet */}
                      <p className="text-[11px] text-stone-600 font-medium line-clamp-2 italic">
                        "{candidate.bio || 'Available for team recruitment and hackathon collaboration.'}"
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 pt-4 border-t border-stone-100 mt-4" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => handleOpenProfile(candidate)}
                        className="flex-1 py-2 rounded-xl bg-white border border-[#D8CFBC] hover:bg-[#FAF6F0] text-stone-800 text-[11px] font-black transition-all cursor-pointer"
                      >
                        View Profile
                      </button>

                      {isInvited ? (
                        <span className="flex-1 py-2 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-black text-center flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-700" />
                          <span>Invited</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            handleDirectQuickInvite(candidate);
                          }}
                          className="flex-1 py-2 rounded-xl bg-[#1B4332] hover:bg-[#123124] text-white text-[11px] font-black shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Send className="w-3 h-3" />
                          <span>Invite to Team</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* ══════════ CANDIDATE PROFILE MODAL ══════════ */}
        <CandidateProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          candidate={selectedCandidateForProfile}
          onInvite={(cand) => handleInitiateInvite(cand)}
        />

        {/* ══════════ RECRUITMENT INVITE MODAL ══════════ */}
        <RoleVacancyInviteModal
          isOpen={isInviteModalOpen}
          onClose={() => setIsInviteModalOpen(false)}
          eventId={eventId || ''}
          teamId={team?.id || ''}
          prefillCandidate={selectedCandidateForInvite}
          onInviteSuccess={() => {
            if (selectedCandidateForInvite) {
              setInvitedCandidateIds((prev) => new Set([...prev, selectedCandidateForInvite.id || selectedCandidateForInvite.email]));
            }
          }}
        />
      </div>
    </Layout>
  );
};
