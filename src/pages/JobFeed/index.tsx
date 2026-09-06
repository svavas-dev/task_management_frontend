import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/layout';
import { StudentProfileService } from '@/services/studentProfile.service';
import { toast, Toaster } from 'react-hot-toast';
import { 
  Briefcase, Search, Filter, Layers, Code, 
  Send
} from 'lucide-react';
import { motion } from 'framer-motion';

// Mock Project Vacancies for UI Section 2 Preview
const MOCK_PROJECT_POSTS = [
  {
    id: 'proj-1',
    role_title: 'Full-Stack Developer (React & Node.js)',
    project_title: 'Autonomous Campus Navigation System',
    department: 'Computer Science & Engineering',
    team_name: 'RoboNav Squad',
    posted_by: 'Alex Morgan (4th Year)',
    required_skills: ['React', 'Node.js', 'PostgreSQL', 'WebSockets'],
    eligibility: 'Open to 2nd, 3rd, and 4th Year B.Tech students',
    preference: 'Prior experience building REST APIs & real-time UI components',
    created_at: '2026-08-25T10:00:00Z',
    status: 'open'
  },
  {
    id: 'proj-2',
    role_title: 'AI / Machine Learning Engineer',
    project_title: 'Smart Agri-Yield Prediction Platform',
    department: 'Artificial Intelligence & Data Science',
    team_name: 'AgriTech Vision',
    posted_by: 'Priya Sharma (3rd Year)',
    required_skills: ['Python', 'PyTorch', 'Computer Vision', 'FastAPI'],
    eligibility: 'Knowledge of Machine Learning fundamentals & Scikit-Learn',
    preference: 'Experience handling satellite imagery dataset is a huge plus',
    created_at: '2026-08-24T14:30:00Z',
    status: 'open'
  },
  {
    id: 'proj-3',
    role_title: 'UI/UX & Product Designer',
    project_title: 'Student Health & Wellness Tracker',
    department: 'Information Technology',
    team_name: 'PulseCare',
    posted_by: 'Rahul Verma (3rd Year)',
    required_skills: ['Figma', 'User Research', 'Prototyping', 'Design Systems'],
    eligibility: 'Portfolio demonstrating web or mobile UI wireframes',
    preference: 'Ability to create interactive micro-animations in Figma',
    created_at: '2026-08-23T09:15:00Z',
    status: 'open'
  }
];

const JobFeed: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSection = searchParams.get('section') === 'project' ? 'project' : 'event';

  const [activeSection, setActiveSection] = useState<'event' | 'project'>(initialSection);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSkill, setSelectedSkill] = useState<string>('All');
  const [eventPosts, setEventPosts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Application Modal state
  const [selectedPostForApply, setSelectedPostForApply] = useState<any | null>(null);
  const [applyNote, setApplyNote] = useState<string>('');
  const [isSubmittingApp, setIsSubmittingApp] = useState<boolean>(false);

  useEffect(() => {
    const inviteToken = searchParams.get('inviteToken');
    if (inviteToken) {
      const section = searchParams.get('section') || 'event';
      navigate(`/participant-dashboard?section=${section}&inviteToken=${inviteToken}&openInvites=true`, { replace: true });
      return;
    }
    fetchEventJobPosts();
  }, [searchParams, navigate]);

  const fetchEventJobPosts = async () => {
    try {
      setIsLoading(true);
      const data = await StudentProfileService.getJobPosts({ post_type: 'event' });
      setEventPosts(data || []);
    } catch (err) {
      console.warn("Could not fetch event job posts:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPostForApply) return;

    setIsSubmittingApp(true);
    try {
      if (activeSection === 'event') {
        await StudentProfileService.applyToJobPost(selectedPostForApply.id, applyNote);
      }
      toast.success(`Application sent to team leader for "${selectedPostForApply.role_title}"!`);
      setSelectedPostForApply(null);
      setApplyNote('');
    } catch (err) {
      toast.error('Failed to submit application.');
    } finally {
      setIsSubmittingApp(false);
    }
  };

  // Filtered Event Posts
  const filteredEventPosts = useMemo(() => {
    return eventPosts.filter((post) => {
      const query = searchQuery.toLowerCase();
      const titleMatch = (post.role_title || '').toLowerCase().includes(query);
      const eventName = (post.Event?.name || '').toLowerCase().includes(query);
      const teamName = (post.Team?.name || '').toLowerCase().includes(query);
      const skillsMatch = Array.isArray(post.required_skills) && post.required_skills.some((s: string) => s.toLowerCase().includes(query));
      
      const skillFilterMatch = selectedSkill === 'All' || 
        (Array.isArray(post.required_skills) && post.required_skills.includes(selectedSkill));

      return (titleMatch || eventName || teamName || skillsMatch) && skillFilterMatch;
    });
  }, [eventPosts, searchQuery, selectedSkill]);

  // Filtered Project Posts
  const filteredProjectPosts = useMemo(() => {
    return MOCK_PROJECT_POSTS.filter((post) => {
      const query = searchQuery.toLowerCase();
      const titleMatch = (post.role_title || '').toLowerCase().includes(query);
      const projName = (post.project_title || '').toLowerCase().includes(query);
      const skillsMatch = post.required_skills.some((s: string) => s.toLowerCase().includes(query));
      
      const skillFilterMatch = selectedSkill === 'All' || post.required_skills.includes(selectedSkill);

      return (titleMatch || projName || skillsMatch) && skillFilterMatch;
    });
  }, [searchQuery, selectedSkill]);

  return (
    <Layout>
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 min-h-[85vh]">
        {/* Top Header Banner */}
        <div className="p-6 rounded-3xl bg-gradient-to-r from-[#2D5A27] via-[#1B4332] to-[#3B2F2F] text-white shadow-lg space-y-3 relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-black backdrop-blur-md border border-white/20">
                <Briefcase className="w-3.5 h-3.5 text-amber-200" /> College Job & Role Vacancy Feed
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Institutional Opportunity Hub
              </h1>
              <p className="text-xs sm:text-sm text-amber-100/90 max-w-xl">
                Explore student team vacancies across hackathons, events, and innovation projects within your college network.
              </p>
            </div>

            <div className="flex items-center gap-2 bg-white/10 p-1.5 rounded-2xl border border-white/15 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setActiveSection('event')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${
                  activeSection === 'event' 
                    ? 'bg-amber-300 text-stone-900 shadow-md' 
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                <Code className="w-4 h-4" />
                <span>Event Posts ({eventPosts.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('project')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${
                  activeSection === 'project' 
                    ? 'bg-amber-300 text-stone-900 shadow-md' 
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Project Posts ({MOCK_PROJECT_POSTS.length})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Search & Skill Filters */}
        <div className="p-4 rounded-2xl bg-[#FDFBF7] border border-[#E8DFD1] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#6C5F56]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by role title, skill (e.g. React), event or team..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523] focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-xs font-bold text-[#6C5F56] flex items-center gap-1 shrink-0">
              <Filter className="w-3.5 h-3.5 text-[#2D5A27]" /> Skill Filter:
            </span>
            {['All', 'React', 'Python', 'Node.js', 'Machine Learning', 'Figma'].map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => setSelectedSkill(skill)}
                className={`px-3 py-1 rounded-lg text-[11px] font-black transition-all shrink-0 ${
                  selectedSkill === skill
                    ? 'bg-[#2D5A27] text-white shadow-sm'
                    : 'bg-white text-[#6C5F56] border border-[#E8DFD1] hover:bg-[#FAF6F0]'
                }`}
              >
                {skill}
              </button>
            ))}
          </div>
        </div>

        {/* SECTION 1: EVENT POSTS */}
        {activeSection === 'event' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-[#2C2523] flex items-center gap-2">
                <Code className="w-5 h-5 text-[#2D5A27]" />
                <span>Hackathon & Event Team Vacancies</span>
              </h2>
              <span className="text-xs text-[#6C5F56] font-bold">
                Showing {filteredEventPosts.length} post(s)
              </span>
            </div>

            {isLoading ? (
              <div className="p-12 text-center rounded-2xl bg-[#FDFBF7] border border-[#E8DFD1]">
                <p className="text-[#6C5F56] text-xs font-bold animate-pulse">Loading college vacancy posts...</p>
              </div>
            ) : filteredEventPosts.length === 0 ? (
              <div className="p-12 text-center rounded-2xl bg-[#FDFBF7] border border-[#E8DFD1] space-y-3">
                <Briefcase className="w-10 h-10 text-[#6C5F56]/40 mx-auto" />
                <h3 className="text-base font-extrabold text-[#2C2523]">No Event Vacancies Found</h3>
                <p className="text-xs text-[#6C5F56] max-w-md mx-auto">
                  There are no active hackathon team posts matching your search. Team leaders can create team posts directly inside their event workspace!
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/user-dashboard')}
                  className="px-5 py-2 rounded-xl bg-[#2D5A27] text-white text-xs font-bold shadow-sm hover:bg-[#1F401B] transition-colors"
                >
                  Explore Event Workspace →
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEventPosts.map((post) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 rounded-2xl bg-[#FDFBF7] border border-[#E8DFD1] space-y-4 hover:border-[#2D5A27] hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#FAF6F0] text-[#2D5A27] border border-[#E8DFD1]">
                          {post.Event?.name || 'Hackathon Event'}
                        </span>
                        <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                          {post.status || 'open'}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-black text-lg text-[#2C2523] leading-snug">{post.role_title}</h3>
                        <p className="text-xs text-[#6C5F56] font-extrabold mt-1">
                          Team: <span className="text-[#2D5A27]">{post.Team?.name || 'Event Team'}</span>
                        </p>
                      </div>

                      {post.poster && (
                        <p className="text-[11px] text-[#6C5F56] font-bold flex items-center gap-1">
                          👤 Posted by {post.poster.display_name || post.poster.name} ({post.poster.department || 'Student'})
                        </p>
                      )}

                      {Array.isArray(post.required_skills) && post.required_skills.length > 0 && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-[#6C5F56] uppercase">Required Skills</span>
                          <div className="flex flex-wrap gap-1">
                            {post.required_skills.map((skill: string) => (
                              <span key={skill} className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#FAF6F0] text-[#2D5A27] border border-[#E8DFD1]">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {post.eligibility && (
                        <div className="p-3 rounded-xl bg-white border border-[#E8DFD1] text-xs">
                          <span className="font-bold text-[#2C2523] block text-[10px] uppercase">Eligibility:</span>
                          <p className="text-[#6C5F56] text-[11px] mt-0.5">{post.eligibility}</p>
                        </div>
                      )}

                      {post.preference && (
                        <div className="p-3 rounded-xl bg-white border border-[#E8DFD1] text-xs">
                          <span className="font-bold text-[#2C2523] block text-[10px] uppercase">Preference:</span>
                          <p className="text-[#6C5F56] text-[11px] mt-0.5">{post.preference}</p>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedPostForApply(post)}
                      className="w-full py-2.5 bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold rounded-xl transition-colors shadow-sm flex items-center justify-center gap-1.5 mt-3"
                    >
                      <Send className="w-3.5 h-3.5" /> Apply for Role
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SECTION 2: PROJECT POSTS (UI PREVIEW) */}
        {activeSection === 'project' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-[#2C2523] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#2D5A27]" />
                <span>Project Role Vacancies (PIS & General Projects)</span>
              </h2>
              <span className="text-xs text-[#6C5F56] font-bold">
                Showing {filteredProjectPosts.length} post(s)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjectPosts.map((post) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 rounded-2xl bg-[#FDFBF7] border border-[#E8DFD1] space-y-4 hover:border-[#2D5A27] hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#F4EFE6] text-[#4A3B32] border border-[#E8DFD1]">
                        {post.project_title}
                      </span>
                      <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {post.status}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-black text-lg text-[#2C2523] leading-snug">{post.role_title}</h3>
                      <p className="text-xs text-[#6C5F56] font-extrabold mt-1">
                        Team: <span className="text-[#2D5A27]">{post.team_name}</span> • {post.department}
                      </p>
                    </div>

                    <p className="text-[11px] text-[#6C5F56] font-bold flex items-center gap-1">
                      👤 Posted by {post.posted_by}
                    </p>

                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-[#6C5F56] uppercase">Required Tech Stack</span>
                      <div className="flex flex-wrap gap-1">
                        {post.required_skills.map((skill: string) => (
                          <span key={skill} className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#FAF6F0] text-[#2D5A27] border border-[#E8DFD1]">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-[#E8DFD1] text-xs">
                      <span className="font-bold text-[#2C2523] block text-[10px] uppercase">Eligibility:</span>
                      <p className="text-[#6C5F56] text-[11px] mt-0.5">{post.eligibility}</p>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-[#E8DFD1] text-xs">
                      <span className="font-bold text-[#2C2523] block text-[10px] uppercase">Preference:</span>
                      <p className="text-[#6C5F56] text-[11px] mt-0.5">{post.preference}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedPostForApply(post)}
                    className="w-full py-2.5 bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold rounded-xl transition-colors shadow-sm flex items-center justify-center gap-1.5 mt-3"
                  >
                    <Send className="w-3.5 h-3.5" /> Apply for Project Role
                  </button>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* APPLICATION MODAL */}
        {selectedPostForApply && (
          <div
            onClick={() => setSelectedPostForApply(null)}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#FDFBF7] rounded-3xl shadow-2xl border border-[#E8DFD1] overflow-hidden"
            >
              <div className="bg-[#2D5A27] p-5 text-white flex justify-between items-center">
                <div>
                  <h3 className="font-black text-base">Apply for Role</h3>
                  <p className="text-xs text-amber-200">{selectedPostForApply.role_title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPostForApply(null)}
                  className="text-white/80 hover:text-white text-lg font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleApplySubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#6C5F56] uppercase mb-1">
                    Introduce Yourself & Relevant Experience
                  </label>
                  <textarea
                    value={applyNote}
                    onChange={(e) => setApplyNote(e.target.value)}
                    placeholder="Briefly state your technical background, GitHub link, or why you're a great fit for this role..."
                    rows={4}
                    className="w-full p-3 text-xs rounded-xl border border-[#E8DFD1] bg-white text-[#2C2523] resize-none"
                    required
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPostForApply(null)}
                    className="flex-1 py-2.5 bg-[#F4EFE6] hover:bg-[#E8DFD1] text-[#2C2523] text-xs font-bold rounded-xl border border-[#E8DFD1]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingApp}
                    className="flex-1 py-2.5 bg-[#2D5A27] hover:bg-[#1F401B] text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                  >
                    {isSubmittingApp ? 'Submitting...' : 'Submit Application'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default JobFeed;
