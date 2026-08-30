import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { EventService } from '@/services/event.service';
import { StudentProfileService } from '@/services/studentProfile.service';
import { Event } from '@/types';
import Layout from '@/components/layout';
import { ArrowLeft, Compass, Search } from 'lucide-react';

export const ProblemStatementsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { eventId: routeEventId } = useParams<{ eventId?: string }>();
  const eventId = routeEventId || searchParams.get('eventId') || searchParams.get('id');

  const [event, setEvent] = useState<Event | null>(null);
  const [problemStatements, setProblemStatements] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    if (eventId) {
      EventService.getEventDetails(eventId).then((data) => {
        if (data) setEvent(data);
      });

      StudentProfileService.getProblemStatements(eventId)
        .then((data) => {
          const published = (data || []).filter((ps: any) =>
            ps.status === 'published' || ps.status === 'approved' || ps.is_published === true || !ps.status
          );
          setProblemStatements(published.length > 0 ? published : data || []);
        })
        .catch((err) => {
          console.error('Failed to fetch problem statements:', err);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [eventId]);

  const filteredPS = problemStatements.filter((ps) => {
    const q = searchTerm.toLowerCase();
    const title = (ps.title || ps.name || '').toLowerCase();
    const desc = (ps.description || '').toLowerCase();
    const domain = (ps.domain || ps.category || '').toLowerCase();
    const psId = (ps.ps_id || '').toLowerCase();
    return title.includes(q) || desc.includes(q) || domain.includes(q) || psId.includes(q);
  });

  return (
    <Layout>
      <div className="w-full min-h-screen bg-[#FAF6F0] text-stone-900 font-sans pb-16">
        
        {/* ══════════ TOP HEADER BAR ══════════ */}
        <div className="w-full bg-white border-b border-[#D8CFBC] sticky top-0 z-30 shadow-2xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate(eventId ? `/events/${eventId}/details` : '/event-details')}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FAF6F0] hover:bg-[#EFECE6] border border-[#D8CFBC] text-xs font-black text-[#1B4332] transition-all cursor-pointer shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Event Overview</span>
            </button>

            <div className="flex items-center gap-3">
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E2ECE9] text-[#1B4332] text-[10px] font-black uppercase tracking-wider border border-[#1B4332]/20">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1B4332]" />
                Official Challenges
              </span>
              <span className="text-xs font-bold text-[#8B5A2B]">
                {event?.name || 'Hackathon Event'}
              </span>
            </div>
          </div>
        </div>

        {/* ══════════ MAIN CONTENT: PROBLEM STATEMENTS TABLE ══════════ */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
          
          {/* Page Heading & Search Strip */}
          <div className="bg-white border border-[#D8CFBC] rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase text-[#8B5A2B] tracking-wider">
                RESPONSIBILITY NO. 4 // CHALLENGE MANAGEMENT
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-[#1B4332]">
                Published Problem Statements
              </h1>
              <p className="text-xs text-stone-500 font-medium max-w-xl">
                Review official hackathon problem statements, challenge specifications, domain tracks, and allowed submission quotas.
              </p>
            </div>

            {/* Search Input */}
            <div className="w-full md:w-72">
              <div className="relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search problem statements..."
                  className="w-full px-4 py-2.5 pl-9 rounded-2xl border border-[#D8CFBC] bg-[#FAF6F0] text-xs font-medium text-stone-800 focus:ring-2 focus:ring-[#1B4332] focus:bg-white focus:outline-none transition-all shadow-2xs"
                />
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white border border-[#D8CFBC] rounded-3xl overflow-hidden shadow-xs">
            {loading ? (
              <div className="p-16 text-center text-xs text-stone-500 font-bold animate-pulse">
                Loading official problem statements...
              </div>
            ) : filteredPS.length === 0 ? (
              <div className="p-16 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#FAF6F0] border border-[#D8CFBC] text-[#8B5A2B] flex items-center justify-center mx-auto">
                  <Compass className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-black text-stone-800">No Published Problem Statements Found</h4>
                <p className="text-xs text-stone-500 max-w-md mx-auto">
                  The event committee has not yet published problem statements for this event or no statements match your search criteria.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#1B4332] text-white text-[11px] font-black uppercase tracking-wider border-b border-[#1B4332]">
                      <th className="py-4 px-6 w-28">PS Code</th>
                      <th className="py-4 px-6 min-w-[280px]">Title & Description</th>
                      <th className="py-4 px-6 w-44">Domain / Track</th>
                      <th className="py-4 px-6 w-44">Allowed Submissions</th>
                      <th className="py-4 px-6 w-36 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D8CFBC]/60 text-xs font-medium text-stone-700">
                    {filteredPS.map((ps, index) => {
                      const psCode = ps.ps_id || `PS-${String(index + 1).padStart(2, '0')}`;
                      const domain = ps.domain || ps.category || 'General Engineering';
                      const maxSubs = ps.max_submissions || ps.allowed_submissions || '1 Per Team';
                      const maxTeams = ps.max_teams ? `Max ${ps.max_teams} Teams` : null;

                      return (
                        <tr key={ps.id || index} className="hover:bg-[#FAF6F0]/60 transition-colors">
                          {/* PS Code */}
                          <td className="py-4 px-6 align-top">
                            <span className="font-mono font-black text-xs text-[#1B4332] bg-[#E2ECE9] px-2.5 py-1 rounded-lg border border-[#1B4332]/20 inline-block">
                              {psCode}
                            </span>
                          </td>

                          {/* Title & Description */}
                          <td className="py-4 px-6 align-top space-y-1">
                            <h4 className="font-black text-stone-900 text-sm break-words [overflow-wrap:anywhere]">
                              {ps.title || ps.name || 'Untitled Problem Statement'}
                            </h4>
                            <p className="text-stone-600 text-xs leading-relaxed break-words [overflow-wrap:anywhere]">
                              {ps.description || 'No detailed description provided by the organizing committee.'}
                            </p>
                          </td>

                          {/* Domain / Track */}
                          <td className="py-4 px-6 align-top">
                            <span className="px-3 py-1 rounded-full bg-[#FAF6F0] border border-[#D8CFBC] text-[11px] font-bold text-[#8B5A2B] inline-block">
                              {domain}
                            </span>
                          </td>

                          {/* Allowed Submissions */}
                          <td className="py-4 px-6 align-top space-y-1">
                            <span className="font-bold text-stone-800 block">
                              {maxSubs}
                            </span>
                            {maxTeams && (
                              <span className="text-[10px] font-bold text-stone-500 block">
                                {maxTeams}
                              </span>
                            )}
                          </td>

                          {/* Status */}
                          <td className="py-4 px-6 align-top text-center">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-black uppercase">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                              Published
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

      </div>
    </Layout>
  );
};

export default ProblemStatementsPage;
