import React, { useState } from 'react';
import { Search, Filter, Clock, CheckCircle2, XCircle, FileText, Download, ShieldCheck } from 'lucide-react';

const mockTimeline = [
  { month: 'August 2026', items: [
    { type: 'Registration', title: 'Cohort Registration Finalized', date: 'Aug 15', tag: 'System', missing: false },
    { type: 'Team Formation', title: 'All Teams Approved', date: 'Aug 22', tag: 'Approval', missing: false }
  ]},
  { month: 'September 2026', items: [
    { type: 'Review 1', title: 'Problem Understanding Rubrics', date: 'Sep 10', tag: 'Assessment', missing: false },
    { type: 'Submission', title: 'Initial Architecture Docs', date: 'Sep 15', tag: 'Student Artifact', missing: true }
  ]},
  { month: 'October 2026', items: [
    { type: 'Meeting', title: 'Industry Mentor Minutes', date: 'Oct 05', tag: 'Mentoring', missing: false },
    { type: 'Review 2', title: 'Mid-Term Presentations', date: 'Oct 20', tag: 'Assessment', missing: true }
  ]}
];

const mockCompleteness = [
  { name: 'Team Alpha', proposal: true, proto: true, industry: false, attend: true, rubric: true, demo: false },
  { name: 'Team Beta', proposal: true, proto: false, industry: false, attend: true, rubric: true, demo: false },
  { name: 'Team Gamma', proposal: true, proto: true, industry: true, attend: true, rubric: true, demo: true },
  { name: 'Team Delta', proposal: false, proto: false, industry: false, attend: false, rubric: false, demo: false },
];

const EvidenceRepository: React.FC = () => {
  const [view, setView] = useState<'timeline' | 'matrix'>('timeline');

  return (
    <div className="w-full h-full flex flex-col bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] overflow-hidden">
      
      {/* Header & Smart Search */}
      <div className="p-6 border-b border-[#E8DFD1] bg-[#F9F8F6]">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-black text-[#2A2B2A]">Evidence Library</h2>
            <p className="text-[#6E6259] text-sm mt-1">Automated collection and smart-tagging for accreditation audits.</p>
          </div>
          <div className="flex gap-2 bg-[#F4F1EA] p-1 rounded-xl">
            <button 
              onClick={() => setView('timeline')}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${view === 'timeline' ? 'bg-white shadow-sm text-[#2A2B2A]' : 'text-[#8B7E74]'}`}
            >
              Chronological Timeline
            </button>
            <button 
              onClick={() => setView('matrix')}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${view === 'matrix' ? 'bg-white shadow-sm text-[#2A2B2A]' : 'text-[#8B7E74]'}`}
            >
              Completeness Matrix
            </button>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[#8B7E74]" />
            <input 
              type="text" 
              placeholder="Smart Search: e.g. 'PO3 2026 Prototype' or 'Missing Industry Feedback'" 
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-[#E8DFD1] outline-none focus:border-[#688E75] transition-colors font-semibold"
            />
          </div>
          <button className="bg-white border border-[#E8DFD1] px-4 py-3 rounded-xl flex items-center gap-2 font-bold text-[#6E6259] hover:bg-[#F4F1EA]">
            <Filter className="w-4 h-4" /> Filters
          </button>
        </div>
        
        {/* Smart Tags */}
        <div className="flex gap-2 mt-4">
          <span className="text-[10px] font-bold text-[#8B7E74] uppercase tracking-wider py-1">Quick Filters:</span>
          {['PO Attainment', 'Missing Rubrics', 'Industry Reviews', 'NAAC Mandatory'].map(tag => (
            <button key={tag} className="px-3 py-1 bg-white border border-[#E8DFD1] text-[#6E6259] text-xs font-bold rounded-full hover:border-[#688E75] hover:text-[#435C4A]">
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content View */}
      <div className="flex-1 overflow-y-auto p-6 bg-[#F4F1EA]/30">
        
        {view === 'timeline' && (
          <div className="max-w-3xl mx-auto space-y-8 py-4">
            {mockTimeline.map((block, idx) => (
              <div key={idx} className="relative">
                <div className="sticky top-0 bg-[#F4F1EA]/90 backdrop-blur-sm z-10 py-2 inline-block px-4 rounded-full text-sm font-black text-[#8B7E74] border border-[#E8DFD1] mb-6">
                  {block.month}
                </div>
                
                <div className="space-y-4 pl-6 border-l-2 border-[#E8DFD1] ml-4">
                  {block.items.map((item, i) => (
                    <div key={i} className="relative pl-6">
                      <div className={`absolute -left-[31px] top-4 w-4 h-4 rounded-full border-4 border-white ${item.missing ? 'bg-[#C66344]' : 'bg-[#688E75]'}`} />
                      <div className={`p-4 rounded-xl border ${item.missing ? 'bg-[#FFF5F2] border-[#F2D7D0]' : 'bg-white border-[#E8DFD1]'} flex justify-between items-center group`}>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-[#8B7E74] uppercase tracking-wider">{item.type}</span>
                            <span className="text-[10px] bg-[#F4F1EA] px-2 py-0.5 rounded text-[#6E6259] font-bold">{item.tag}</span>
                          </div>
                          <h4 className={`font-bold ${item.missing ? 'text-[#C66344]' : 'text-[#2A2B2A]'}`}>{item.title}</h4>
                          <div className="flex items-center gap-2 mt-2 text-xs text-[#8B7E74]">
                            <Clock className="w-3 h-3" /> Collected: {item.date}
                          </div>
                        </div>
                        {item.missing ? (
                          <button className="bg-[#C66344] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-[#A84A2E]">
                            Request Submission
                          </button>
                        ) : (
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button className="p-2 text-[#8B7E74] hover:bg-[#F4F1EA] rounded-lg" title="View Audit Trail">
                              <ShieldCheck className="w-4 h-4" />
                            </button>
                            <button className="p-2 text-[#688E75] hover:bg-[#E3EFE8] rounded-lg" title="Download Artifact">
                              <Download className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {view === 'matrix' && (
          <div className="bg-white rounded-2xl border border-[#E8DFD1] overflow-hidden">
            <div className="p-4 bg-[#F9F8F6] border-b border-[#E8DFD1] flex justify-between items-center">
              <h3 className="font-bold text-[#2A2B2A]">Evidence Completeness Audit</h3>
              <button className="text-sm font-bold text-[#688E75] hover:text-[#435C4A]">Send Reminders to Defaulters</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-center">
                <thead>
                  <tr className="border-b border-[#E8DFD1] text-[10px] uppercase tracking-wider text-[#8B7E74] bg-white">
                    <th className="p-4 text-left font-bold border-r border-[#E8DFD1] sticky left-0 bg-white z-10">Entity Name</th>
                    <th className="p-4 font-bold">Proposal PDF</th>
                    <th className="p-4 font-bold">Prototype Images</th>
                    <th className="p-4 font-bold">Industry Review</th>
                    <th className="p-4 font-bold">Attendance Log</th>
                    <th className="p-4 font-bold">Evaluation Rubric</th>
                    <th className="p-4 font-bold">Final Presentation</th>
                  </tr>
                </thead>
                <tbody>
                  {mockCompleteness.map((row, i) => (
                    <tr key={i} className="border-b border-[#E8DFD1] hover:bg-[#F9F8F6]">
                      <td className="p-4 text-left font-bold text-[#2A2B2A] border-r border-[#E8DFD1] sticky left-0 bg-white group-hover:bg-[#F9F8F6]">{row.name}</td>
                      <td className="p-4">{row.proposal ? <CheckCircle2 className="w-5 h-5 text-[#688E75] mx-auto" /> : <XCircle className="w-5 h-5 text-[#E8DFD1] mx-auto" />}</td>
                      <td className="p-4">{row.proto ? <CheckCircle2 className="w-5 h-5 text-[#688E75] mx-auto" /> : <XCircle className="w-5 h-5 text-[#C66344] mx-auto" />}</td>
                      <td className="p-4">{row.industry ? <CheckCircle2 className="w-5 h-5 text-[#688E75] mx-auto" /> : <XCircle className="w-5 h-5 text-[#C66344] mx-auto" />}</td>
                      <td className="p-4">{row.attend ? <CheckCircle2 className="w-5 h-5 text-[#688E75] mx-auto" /> : <XCircle className="w-5 h-5 text-[#E8DFD1] mx-auto" />}</td>
                      <td className="p-4">{row.rubric ? <CheckCircle2 className="w-5 h-5 text-[#688E75] mx-auto" /> : <XCircle className="w-5 h-5 text-[#E8DFD1] mx-auto" />}</td>
                      <td className="p-4">{row.demo ? <CheckCircle2 className="w-5 h-5 text-[#688E75] mx-auto" /> : <XCircle className="w-5 h-5 text-[#C66344] mx-auto" />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 bg-[#F9F8F6] text-xs text-[#8B7E74] flex gap-6">
              <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#688E75]" /> Collected</div>
              <div className="flex items-center gap-2"><XCircle className="w-4 h-4 text-[#C66344]" /> Missing (Mandatory)</div>
              <div className="flex items-center gap-2"><XCircle className="w-4 h-4 text-[#E8DFD1]" /> Not Applicable / Not Started</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EvidenceRepository;
