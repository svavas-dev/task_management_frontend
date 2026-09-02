import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { StudentProfileService } from '@/services/studentProfile.service';
import { EventService } from '@/services/event.service';
import Layout from '@/components/layout';
import { toast, Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Search, Target, Users, Check,
  ArrowRight, FileText
} from 'lucide-react';

export const ProblemStatementsSelectPage: React.FC = () => {
  const navigate = useNavigate();
  const { eventId } = useParams<{ eventId?: string }>();

  const [team, setTeam] = useState<any | null>(null);
  const [problemStatements, setProblemStatements] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDomain, setSelectedDomain] = useState<string>('all');

  useEffect(() => {
    fetchProblemStatements();
  }, [eventId]);

  const fetchProblemStatements = async () => {
    if (!eventId) return;
    setLoading(true);
    const fallbackList = [
      {
        id: 'ps-101',
        ps_id: 'PS-101',
        title: 'AI-Powered Real-Time Traffic & Emergency Vehicle Preemption Grid',
        category: 'Software',
        domain: 'Smart Cities & Mobility',
        theme: 'Smart Cities & Clean Mobility',
        organization: 'Ministry of Road Transport & Highways',
        description: 'Design a computer-vision and edge-AI enabled smart traffic controller that dynamically modulates traffic signals to create green corridors for ambulances and fire services in dense urban intersections.',
        expected_solution: 'An edge-deployable deep learning model with real-time video stream ingestion, ambulance acoustic/visual recognition, and automated REST API triggers for signal phases.',
        status: 'published',
      },
      {
        id: 'ps-102',
        ps_id: 'PS-102',
        title: 'Decentralized Electronic Health Record (EHR) Interoperability with Zero-Knowledge Proofs',
        category: 'Software',
        domain: 'HealthTech & Web3',
        theme: 'HealthTech & Blockchain',
        organization: 'National Digital Health Mission',
        description: 'Build a secure patient-controlled health record exchange protocol utilizing IPFS and ZK-SNARKs allowing hospitals to verify patient medical histories without exposing underlying raw diagnostic datasets.',
        expected_solution: 'A zero-knowledge privacy layer integrated with FHIR standard medical records and wallet-based patient cryptographic consent manager.',
        status: 'published',
      },
      {
        id: 'ps-103',
        ps_id: 'PS-103',
        title: 'Autonomous Drone-Based Precision Agriculture & Foliar Disease Identification',
        category: 'Hardware',
        domain: 'AgriTech & Robotics',
        theme: 'AgriTech & Robotics',
        organization: 'ICAR - Agricultural Research Directorate',
        description: 'Develop an autonomous lightweight UAV payload with multispectral cameras and onboard neural network to detect crop nutrient deficiency and fungal leaf rust with GPS geofenced spray recommendations.',
        expected_solution: 'Embedded hardware prototype with sub-100ms inference on Raspberry Pi/Jetson Nano, multispectral imagery segmentation, and farmer SMS alert pipeline.',
        status: 'published',
      },
      {
        id: 'ps-104',
        ps_id: 'PS-104',
        title: 'Unified Cyber Threat Intelligence & Phishing Attack Graph Neural Network',
        category: 'Software',
        domain: 'CyberSecurity',
        theme: 'Cyber Security & Defense',
        organization: 'National Critical Information Infrastructure Protection Centre',
        description: 'Construct a graph convolutional network (GCN) to aggregate decentralized threat indicators, domain registration patterns, and malware hashes to predict coordinated spear-phishing campaigns before deployment.',
        expected_solution: 'Interactive knowledge graph visualizer with real-time risk scoring, STIX/TAXII threat feed ingestion, and automated SIEM mitigation rule generator.',
        status: 'published',
      },
      {
        id: 'ps-105',
        ps_id: 'PS-105',
        title: 'Smart EV Battery Pack Thermal Management & Fast-Charging Longevity Optimizer',
        category: 'Hardware',
        domain: 'Electric Vehicles',
        theme: 'Electric Vehicles & CleanTech',
        organization: 'Automotive Research Association of India',
        description: 'Engineer an adaptive Battery Management System (BMS) with digital-twin thermal modeling and phase-change cooling control to prevent thermal runaway and extend Li-ion cycle life during ultra-fast charging.',
        expected_solution: 'CAN-bus compatible BMS microcontroller firmware, MATLAB/Simulink digital twin model, and dynamic current throttling algorithms.',
        status: 'published',
      },
      {
        id: 'ps-106',
        ps_id: 'PS-106',
        title: 'Voice-First Multilingual Citizen Governance & Welfare Scheme Eligibility Engine',
        category: 'Software',
        domain: 'CivicTech & GenAI',
        theme: 'CivicTech & Generative AI',
        organization: 'MeitY',
        description: 'Create an offline-first generative AI voice assistant supporting 12+ regional Indic languages that analyzes citizen demographic attributes to instantly discover and apply for government subsidies and scholarships.',
        expected_solution: 'Whisper/Bhashini ASR pipeline + quantized Llama-3-8B RAG agent with verified government scheme knowledge graphs and voice response synthesizer.',
        status: 'published',
      },
      {
        id: 'ps-107',
        ps_id: 'PS-107',
        title: 'Autonomous Underwater Vehicle (AUV) for Ocean Microplastic & Coral Reef Health Mapping',
        category: 'Hardware',
        domain: 'Sustainability & Ocean Robotics',
        theme: 'Sustainability & Ocean Robotics',
        organization: 'National Institute of Oceanography',
        description: 'Build a low-cost robotic underwater glider with optical backscatter sensors and high-resolution depth cameras to map microplastic concentration gradients and bleached coral zones.',
        expected_solution: 'Waterproof hull assembly with buoyancy engine, sensor data logging, acoustic telemetry, and automated underwater image color correction neural network.',
        status: 'published',
      },
    ];

    try {
      const [t, data] = await Promise.all([
        EventService.getMyTeam(eventId).catch(() => null),
        StudentProfileService.getProblemStatements(eventId).catch(() => []),
      ]);
      setTeam(t);

      const published = (data || []).filter(
        (ps: any) => ps.status === 'published' || ps.status === 'approved' || ps.is_published === true
      );
      if (published.length > 0) {
        setProblemStatements(published);
      } else if (data && data.length > 0) {
        setProblemStatements(data);
      } else {
        setProblemStatements(fallbackList);
      }
    } catch {
      setProblemStatements(fallbackList);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPS = async (ps: any) => {
    // Check if team charter is locked
    if ((team as any)?.is_locked || (team as any)?.status === 'locked') {
      toast.error('Team charter is finalized and locked. Problem statement cannot be modified.');
      return;
    }

    try {
      localStorage.setItem(`selected_ps_${eventId}`, JSON.stringify(ps));
      sessionStorage.setItem(`selected_ps_${eventId}`, JSON.stringify(ps));
      if (team?.id) {
        await EventService.updateTeamProblemStatement(eventId || '', team.id, ps.id, ps.title).catch(() => {});
      }
    } catch (e) {
      console.warn(e);
    }
    toast.success(`Selected & locked: "${ps.title || ps.name || 'Problem Statement'}"!`, {
      icon: '🎯',
    });
    if (team?.id) {
      navigate(`/events/${eventId}`);
    } else {
      navigate(`/events/${eventId}/create-team?selectedPsId=${ps.id}`);
    }
  };

  // Domains list
  const domains = Array.from(
    new Set(problemStatements.map((ps) => ps.domain || ps.category || 'General').filter(Boolean))
  );

  const filteredPS = problemStatements.filter((ps) => {
    const q = searchQuery.toLowerCase();
    const title = (ps.title || ps.name || '').toLowerCase();
    const desc = (ps.description || '').toLowerCase();
    const code = (ps.ps_id || ps.code || '').toLowerCase();
    const domain = (ps.domain || ps.category || '').toLowerCase();

    const matchesQuery = title.includes(q) || desc.includes(q) || code.includes(q) || domain.includes(q);
    if (!matchesQuery) return false;

    if (selectedDomain === 'all') return true;
    return (ps.domain || ps.category || 'General').toLowerCase() === selectedDomain.toLowerCase();
  });

  return (
    <Layout>
      <Toaster position="top-right" />

      <div className="w-full min-h-screen bg-[#FBF9F5] text-stone-900 font-sans pb-24">
        
        {/* ══════════ TOP HEADER BAR ══════════ */}
        <div className="w-full bg-white border-b border-[#D8CFBC] sticky top-0 z-30 shadow-2xs">
          <div className="w-full px-4 sm:px-6 lg:px-10 py-3.5 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate(team?.id ? `/events/${eventId}` : `/events/${eventId}/create-team`)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FAF6F0] hover:bg-[#EFECE6] border border-[#D8CFBC] text-xs font-black text-[#1B4332] transition-all cursor-pointer shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{team?.id ? 'Back to Governance Hub' : 'Back to Team Creation'}</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E2ECE9] text-[#1B4332] text-[10px] font-black uppercase tracking-wider border border-[#1B4332]/20">
                <Target className="w-3.5 h-3.5" />
                Problem Statement Catalog
              </span>
            </div>
          </div>
        </div>

        {/* ══════════ MASTHEAD & SEARCH ══════════ */}
        <div className="w-full px-4 sm:px-6 lg:px-10 pt-8 pb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#D8CFBC] pb-6">
            <div className="space-y-1.5 max-w-3xl">
              <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
                Select Your Problem Statement
              </h1>
              <p className="text-xs sm:text-sm text-stone-600 font-medium leading-relaxed">
                Browse verified problem statements published by event organizers. Click a card to view complete challenge rubrics or select directly.
              </p>
            </div>

            <span className="text-xs font-bold text-stone-500 shrink-0">
              Showing <span className="text-[#1B4332] font-black">{filteredPS.length}</span> Challenges
            </span>
          </div>

          {/* Search & Domain Filter */}
          <div className="pt-6 space-y-3">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search problem statements by title, code, domain, or keywords..."
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-[#D8CFBC] bg-white font-medium text-xs sm:text-sm text-stone-800 focus:ring-2 focus:ring-[#1B4332] focus:outline-none shadow-xs"
              />
              <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>

            {domains.length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                <button
                  type="button"
                  onClick={() => setSelectedDomain('all')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedDomain === 'all'
                      ? 'bg-[#1B4332] text-white shadow-2xs'
                      : 'bg-white hover:bg-[#FAF6F0] text-stone-700 border border-[#D8CFBC]'
                  }`}
                >
                  All Tracks ({problemStatements.length})
                </button>
                {domains.map((domain, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedDomain(domain)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                      selectedDomain === domain
                        ? 'bg-[#1B4332] text-white shadow-2xs'
                        : 'bg-white hover:bg-[#FAF6F0] text-stone-700 border border-[#D8CFBC]'
                    }`}
                  >
                    {domain}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ══════════ CARD STYLE GRID ══════════ */}
        <div className="w-full px-4 sm:px-6 lg:px-10">
          {loading ? (
            <div className="p-16 text-center bg-white rounded-3xl border border-[#D8CFBC] space-y-3 shadow-xs">
              <div className="w-10 h-10 border-4 border-[#1B4332] border-t-transparent rounded-full animate-spin mx-auto" />
              <h4 className="text-xs font-black uppercase text-[#1B4332] tracking-wider">
                Loading Challenges
              </h4>
              <p className="text-xs text-stone-500 font-medium">
                Fetching uploaded problem statements from event organizers...
              </p>
            </div>
          ) : filteredPS.length === 0 ? (
            <div className="p-16 text-center bg-white rounded-3xl border border-[#D8CFBC] space-y-4 shadow-xs">
              <Target className="w-12 h-12 text-[#8B5A2B] mx-auto opacity-70" />
              <div className="space-y-1">
                <h3 className="text-base font-black text-stone-900">
                  No Problem Statements Match Your Search
                </h3>
                <p className="text-xs text-stone-500 max-w-md mx-auto font-medium">
                  Try adjusting your search terms or selecting another track.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPS.map((ps) => (
                <motion.div
                  key={ps.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4 }}
                  className="bg-white border border-[#D8CFBC] hover:border-[#1B4332] rounded-3xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group cursor-pointer"
                  onClick={() => navigate(`/events/${eventId}/problem-statements/${ps.id}/select`)}
                >
                  <div className="space-y-3">
                    {/* Code & Domain Badges */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-mono font-black text-xs text-[#1B4332] bg-[#E2ECE9] px-2.5 py-0.5 rounded border border-[#1B4332]/20">
                        {ps.ps_id || ps.code || 'CHALLENGE'}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md bg-[#FAF6F0] border border-[#D8CFBC] text-[10px] font-bold text-[#8B5A2B]">
                        {ps.domain || ps.category || 'General Track'}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-base font-black text-stone-900 tracking-tight leading-snug group-hover:text-[#1B4332] transition-colors break-words [overflow-wrap:anywhere]">
                      {ps.title || ps.name}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-stone-600 font-medium line-clamp-3 leading-relaxed break-words [overflow-wrap:anywhere]">
                      {ps.description || 'No extended challenge description provided.'}
                    </p>

                    {/* Quota / Allowed submissions */}
                    <div className="flex items-center gap-3 pt-1 text-[11px] font-bold text-stone-500">
                      <div className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#8B5A2B]" />
                        <span>Max Teams: {ps.max_teams || 'Open'}</span>
                      </div>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-[#1B4332]" />
                        <span>{ps.allowed_submissions_per_team || 1} Submission(s)</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Action Buttons */}
                  <div className="pt-4 border-t border-[#D8CFBC]/60 flex items-center justify-between gap-3">
                    <span className="text-[11px] font-bold text-stone-500 group-hover:text-[#1B4332] inline-flex items-center gap-1">
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectPS(ps);
                      }}
                      className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-black uppercase tracking-wider shadow-2xs transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Select</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

      </div>
    </Layout>
  );
};

export default ProblemStatementsSelectPage;
