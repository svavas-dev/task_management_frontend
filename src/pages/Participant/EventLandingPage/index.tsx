import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, useParams } from 'react-router-dom';
import { EventService } from '@/services/event.service';
import { Event } from '@/types';
import Layout from '@/components/layout';
import { Toaster } from 'react-hot-toast';
import {
  ArrowLeft, Calendar, Layers, MapPin, Users,
  Compass, FileText, ArrowRight, BookOpen, UserCheck
} from 'lucide-react';

export const EventLandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { eventId: routeEventId } = useParams<{ eventId?: string }>();
  const eventIdParam = routeEventId || searchParams.get('eventId') || searchParams.get('id');

  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchEvent = async () => {
      setIsLoading(true);
      try {
        if (eventIdParam) {
          const data = await EventService.getEventDetails(eventIdParam);
          if (data) setEvent(data);
        } else {
          const events = await EventService.getEvents();
          if (Array.isArray(events) && events.length > 0) {
            const detail = await EventService.getEventDetails(events[0].id);
            setEvent(detail || events[0]);
          }
        }
      } catch (err) {
        console.error('Failed to load event details:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEvent();
  }, [eventIdParam]);

  const formatDateTime = (dateStr?: string) => {
    if (!dateStr) return null;
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return null;
      const day = String(d.getDate()).padStart(2, '0');
      const month = d.toLocaleDateString('en-US', { month: 'short' });
      const year = d.getFullYear();
      const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      return `${day} ${month} ${year}, ${time}`;
    } catch {
      return null;
    }
  };

  const startDateStr = formatDateTime(event?.start_date) || (event?.start_date ? event.start_date.slice(0, 10) : 'To be announced');
  const endDateStr = formatDateTime(event?.end_date) || (event?.end_date ? event.end_date.slice(0, 10) : 'To be announced');
  const instituteName = event?.institution_name || (event as any)?.college_institution || (event as any)?.organizer_name || null;
  const eventModeDisplay = event?.event_mode
    ? (event.event_mode === 'online' ? 'Online Execution' : event.event_mode === 'offline' ? 'Offline Execution' : 'Hybrid Execution')
    : 'Offline Execution';
  const eventTypeDisplay = event?.type ? event.type.replace(/_/g, ' ').toUpperCase() : 'HACKATHON';

  const minTeamSize = (event as any)?.min_team_size || 2;
  const maxTeamSize = (event as any)?.max_team_size || 6;
  const teamSizeDisplay = minTeamSize === maxTeamSize ? `${minTeamSize} Members` : `${minTeamSize} to ${maxTeamSize} Members`;

  if (isLoading && !event) {
    return (
      <Layout>
        <div className="w-full min-h-screen bg-[#FAF6F0] flex items-center justify-center p-8">
          <div className="p-8 rounded-3xl bg-white border border-[#D8CFBC] text-center space-y-3 shadow-xl max-w-sm w-full">
            <div className="w-12 h-12 rounded-full border-4 border-[#1B4332] border-t-transparent animate-spin mx-auto" />
            <h4 className="text-sm font-black text-[#1B4332] uppercase tracking-wider">Loading Event Details</h4>
            <p className="text-xs text-stone-500 font-medium">Fetching published parameters...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Toaster position="top-right" />

      {/* ══════════ LANDSCAPE EVENT OVERVIEW CANVAS ══════════ */}
      <div className="w-full min-h-screen bg-[#FAF6F0] text-stone-900 font-sans p-4 sm:p-6 lg:p-8 flex flex-col justify-start items-center select-none">
        
        {/* Main Landscape Container */}
        <div className="w-full max-w-[1440px] bg-white rounded-3xl border border-[#D8CFBC] shadow-lg overflow-hidden flex flex-col space-y-6 p-6 sm:p-8 lg:p-10">
          
          {/* ══════════ 1. TOP HEADER & BACK NAVIGATION ══════════ */}
          <div className="flex items-center justify-between border-b border-[#D8CFBC]/60 pb-5">
            <button
              type="button"
              onClick={() => navigate(event?.id ? `/events/${event.id}/team-settings` : '/participant-dashboard')}
              className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#FAF6F0] hover:bg-[#EFECE6] border border-[#D8CFBC] text-xs font-black text-[#1B4332] transition-all cursor-pointer shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </button>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E2ECE9] text-[#1B4332] text-[10px] font-black uppercase tracking-wider border border-[#1B4332]/20">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1B4332]" />
                Event Overview Portal
              </span>
            </div>
          </div>

          {/* ══════════ 2. EVENT HERO DETAILS BANNER ══════════ */}
          <div className="bg-[#FAF6F0] border border-[#D8CFBC] rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            
            <div className="flex items-start gap-5 min-w-0 flex-1">
              {/* Event Logo */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-[#1B4332] border border-[#1B4332] flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
                {(event as any)?.event_logo || (event as any)?.logo_url ? (
                  <img src={(event as any).event_logo || (event as any).logo_url} alt={event?.name || 'Event'} className="w-full h-full object-contain bg-white p-1" />
                ) : (
                  <span className="text-white font-black text-3xl uppercase tracking-wider">
                    {event?.name ? event.name.slice(0, 2) : 'EV'}
                  </span>
                )}
              </div>

              {/* Headline Details */}
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-black uppercase text-[#1B4332] bg-[#E2ECE9] px-2.5 py-0.5 rounded-md border border-[#1B4332]/20">
                    {eventTypeDisplay}
                  </span>
                  <span className="text-[10px] font-black uppercase text-amber-900 bg-amber-50 px-2.5 py-0.5 rounded-md border border-amber-200">
                    Published Edition
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#1B4332] tracking-tight uppercase break-words [overflow-wrap:anywhere]">
                  {event?.name || 'Grand Innovation Hackathon'}
                </h1>

                {instituteName && (
                  <div className="flex items-center gap-2 text-xs font-bold text-[#8B5A2B] pt-0.5">
                    <span className="text-stone-500 font-medium">Organized by</span>
                    {(event as any)?.institute_logo && (
                      <img src={(event as any).institute_logo} alt={instituteName} className="w-4 h-4 rounded-full object-contain" />
                    )}
                    <span className="text-[#1B4332] font-black break-words [overflow-wrap:anywhere]">{instituteName}</span>
                  </div>
                )}

                {event?.description && (
                  <p className="text-xs sm:text-sm text-stone-600 font-medium pt-1 leading-relaxed max-w-3xl break-words [overflow-wrap:anywhere]">
                    {event.description}
                  </p>
                )}
              </div>
            </div>

            {/* Quick Metrics Column */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0 lg:w-96">
              <div className="p-3.5 rounded-2xl bg-white border border-[#D8CFBC] space-y-1 shadow-2xs">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase text-stone-400">
                  <Calendar className="w-3.5 h-3.5 text-[#8B5A2B]" />
                  <span>Timeline</span>
                </div>
                <span className="text-xs font-black text-stone-800 truncate block">
                  {startDateStr} – {endDateStr}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-[#D8CFBC] space-y-1 shadow-2xs">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase text-stone-400">
                  <Layers className="w-3.5 h-3.5 text-[#1B4332]" />
                  <span>Format</span>
                </div>
                <span className="text-xs font-black text-stone-800 truncate block">
                  {eventModeDisplay}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-[#D8CFBC] space-y-1 shadow-2xs">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase text-stone-400">
                  <Users className="w-3.5 h-3.5 text-[#8B5A2B]" />
                  <span>Team Size</span>
                </div>
                <span className="text-xs font-black text-stone-800 truncate block">
                  {teamSizeDisplay}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-[#D8CFBC] space-y-1 shadow-2xs">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase text-stone-400">
                  <MapPin className="w-3.5 h-3.5 text-[#1B4332]" />
                  <span>Venue</span>
                </div>
                <span className="text-xs font-black text-stone-800 truncate block">
                  {event?.venue_name || event?.venue_city || 'Campus Arena'}
                </span>
              </div>
            </div>

          </div>

          {/* ══════════ 3. THREE CORE OPERATIONAL SECTIONS ══════════ */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            
            {/* ──────────────── SECTION A: RULEBOOKS & GOVERNANCE (RESPONSIBILITY NO. 2) ──────────────── */}
            <div className="rounded-3xl bg-[#FAF6F0] border border-[#D8CFBC] p-6 sm:p-7 flex flex-col justify-between space-y-5 shadow-xs">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#D8CFBC]/60 pb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#8B5A2B]" />
                    <h3 className="text-sm font-black uppercase text-[#1B4332] tracking-wider">
                      Rulebooks & Governance
                    </h3>
                  </div>
                  <span className="text-[10px] font-black uppercase text-[#8B5A2B] bg-white px-2.5 py-0.5 rounded border border-[#D8CFBC]">
                    RESP. #2
                  </span>
                </div>

                <div className="space-y-3">
                  {event?.rules || (event as any)?.guidelines ? (
                    <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] space-y-2">
                      <h4 className="text-xs font-black text-stone-900 uppercase">Published Participant & Mentor Guidelines</h4>
                      <div className="text-xs text-stone-600 font-medium leading-relaxed max-h-48 overflow-y-auto pr-1 break-words [overflow-wrap:anywhere]">
                        {event?.rules || (event as any)?.guidelines}
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 rounded-2xl bg-white border border-[#D8CFBC] text-center space-y-2">
                      <FileText className="w-8 h-8 text-stone-400 mx-auto" />
                      <h5 className="text-xs font-black text-stone-800">No Rulebooks Published Yet</h5>
                      <p className="text-[11px] text-stone-500 max-w-xs mx-auto">
                        The Rules & Governance committee has not yet published an official rulebook document.
                      </p>
                    </div>
                  )}

                  {/* Standard Compliance Note */}
                  <div className="p-3.5 rounded-2xl bg-white border border-[#D8CFBC] flex items-center gap-3">
                    <div className="w-6 h-6 rounded-md bg-[#1B4332] text-white flex items-center justify-center text-[10px] font-black shrink-0">
                      ✓
                    </div>
                    <p className="text-xs text-stone-700 font-bold leading-tight">
                      All teams must comply with institutional code of conduct and mentor advisory directives.
                    </p>
                  </div>
                </div>
              </div>

              <div className="text-[10px] font-black uppercase text-stone-400">
                ● Regulated by Responsibility No. 2 Committee
              </div>
            </div>

            {/* ──────────────── SECTION B: PROBLEM STATEMENTS & CHALLENGES (RESPONSIBILITY NO. 4) ──────────────── */}
            <div className="rounded-3xl bg-[#FAF6F0] border border-[#D8CFBC] p-6 sm:p-7 flex flex-col justify-between space-y-5 shadow-xs">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#D8CFBC]/60 pb-3">
                  <div className="flex items-center gap-2">
                    <Compass className="w-5 h-5 text-[#1B4332]" />
                    <h3 className="text-sm font-black uppercase text-[#1B4332] tracking-wider">
                      Problem Statements
                    </h3>
                  </div>
                  <span className="text-[10px] font-black uppercase text-[#1B4332] bg-[#E2ECE9] px-2.5 py-0.5 rounded border border-[#1B4332]/20">
                    RESP. #4
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] space-y-2">
                    <h4 className="text-xs font-black text-stone-900 uppercase">Official Hackathon Challenges</h4>
                    <p className="text-xs text-stone-600 font-medium leading-relaxed">
                      Review all verified and approved problem statements published by the Challenge Management committee. Check challenge specifications and submission quotas.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#1B4332] text-white space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300">CATALOG ACCESS</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    </div>
                    <p className="text-xs text-emerald-100 font-medium leading-relaxed">
                      Click below to view the dedicated problem statements table with allowed submissions.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate(event?.id ? `/events/${event.id}/problem-statements` : '/event-problem-statements')}
                      className="w-full py-2.5 px-4 rounded-xl bg-white text-[#1B4332] hover:bg-emerald-50 text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      <span>View Problem Statements</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="text-[10px] font-black uppercase text-stone-400">
                ● Regulated by Responsibility No. 4 Committee
              </div>
            </div>

            {/* ──────────────── SECTION C: INSTITUTIONAL LEADERSHIP & SPOC ──────────────── */}
            <div className="rounded-3xl bg-[#FAF6F0] border border-[#D8CFBC] p-6 sm:p-7 flex flex-col justify-between space-y-5 shadow-xs">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#D8CFBC]/60 pb-3">
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-[#8B5A2B]" />
                    <h3 className="text-sm font-black uppercase text-[#1B4332] tracking-wider">
                      Event Leadership & SPOC
                    </h3>
                  </div>
                  <span className="text-[10px] font-black uppercase text-stone-500 bg-white px-2.5 py-0.5 rounded border border-[#D8CFBC]">
                    ORGANIZER
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-white border border-[#D8CFBC] space-y-2">
                    <span className="text-[10px] font-black uppercase text-[#8B5A2B] tracking-wider">
                      PRIMARY EVENT CHAIR / SPOC
                    </span>
                    <h4 className="text-sm font-black text-stone-900 break-words [overflow-wrap:anywhere]">
                      {event?.spoc_name || 'Designated Event Coordinator'}
                    </h4>
                    <p className="text-xs font-bold text-stone-600 break-words [overflow-wrap:anywhere]">
                      {event?.spoc_designation || instituteName || 'Academic Department Coordinator'}
                    </p>

                    {(event?.spoc_email || event?.spoc_phone) ? (
                      <div className="pt-2 border-t border-[#D8CFBC]/60 space-y-1 text-xs font-bold text-[#1B4332]">
                        {event?.spoc_email && (
                          <div className="truncate">📧 {event.spoc_email}</div>
                        )}
                        {event?.spoc_phone && (
                          <div className="truncate">📞 {event.spoc_phone}</div>
                        )}
                      </div>
                    ) : (
                      <div className="pt-2 border-t border-[#D8CFBC]/60 text-[11px] text-stone-400 italic">
                        Contact details available in Team Workspace after registration.
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white border border-[#D8CFBC] flex items-center justify-between text-xs font-bold text-stone-700">
                    <span>Event Verification ID:</span>
                    <span className="font-mono font-black text-[#1B4332]">{event?.id?.slice(0, 10) || 'EVT-STH-2026'}</span>
                  </div>
                </div>
              </div>

              <div className="text-[10px] font-black uppercase text-stone-400">
                ● Sthitih Verified Institutional Event
              </div>
            </div>

          </div>

        </div>

      </div>
    </Layout>
  );
};

export default EventLandingPage;
