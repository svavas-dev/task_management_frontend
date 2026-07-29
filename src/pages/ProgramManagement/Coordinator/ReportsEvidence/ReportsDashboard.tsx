import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar 
} from 'recharts';
import { FileText, Users, Target, Activity, Award, Download, DownloadCloud } from 'lucide-react';

const mockActivityProgress = [
  { name: 'Dept Mini Project', progress: 95 },
  { name: 'Innovation Challenge', progress: 40 },
  { name: 'Capstone (LY)', progress: 20 },
  { name: 'Industry PBL', progress: 80 },
];

const mockOutcomes = [
  { subject: 'PO1: Engineering Knowledge', A: 85, fullMark: 100 },
  { subject: 'PO2: Problem Analysis', A: 78, fullMark: 100 },
  { subject: 'PO3: Design/Development', A: 92, fullMark: 100 },
  { subject: 'PO4: Investigations', A: 65, fullMark: 100 },
  { subject: 'PO5: Modern Tool Usage', A: 88, fullMark: 100 },
  { subject: 'PO6: Engineer & Society', A: 70, fullMark: 100 },
];

const ReportsDashboard: React.FC = () => {
  const [activeReport, setActiveReport] = useState<'overview' | 'student' | 'faculty' | 'outcome' | 'export'>('overview');

  return (
    <div className="w-full h-full flex gap-6">
      {/* Sidebar Navigation */}
      <div className="w-64 bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] p-4 flex flex-col">
        <h3 className="text-xs font-black text-[#A39A8D] uppercase tracking-wider mb-4 px-2">Report Categories</h3>
        <div className="space-y-1">
          {[
            { id: 'overview', label: 'Overview Dashboard', icon: Activity },
            { id: 'student', label: 'Student Reports', icon: Users },
            { id: 'faculty', label: 'Faculty Reports', icon: Users },
            { id: 'outcome', label: 'Outcome Analytics', icon: Target },
            { id: 'export', label: 'Export Centre', icon: DownloadCloud },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveReport(item.id as any)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm font-semibold ${
                activeReport === item.id
                  ? 'bg-[#E3EFE8] text-[#435C4A]'
                  : 'text-[#6E6259] hover:bg-[#F4F1EA] hover:text-[#2A2B2A]'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-[#E8DFD1] flex justify-between items-center bg-[#F9F8F6]">
          <div>
            <h2 className="text-2xl font-black text-[#2A2B2A] capitalize">
              {activeReport === 'overview' && 'PBL Overview Dashboard'}
              {activeReport === 'student' && 'Student Performance Reports'}
              {activeReport === 'faculty' && 'Faculty Workload & Quality'}
              {activeReport === 'outcome' && 'Outcome Attainment Analytics'}
              {activeReport === 'export' && 'Accreditation Export Centre'}
            </h2>
            <p className="text-[#6E6259] text-sm mt-1">Real-time analytics and business intelligence for your PBL programs.</p>
          </div>
          <button className="bg-[#688E75] hover:bg-[#435C4A] text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-colors flex items-center gap-2">
            <Download className="w-4 h-4" /> Export Report
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#F4F1EA]/30">
          
          {activeReport === 'overview' && (
            <div className="space-y-6">
              {/* KPI Cards */}
              <div className="grid grid-cols-4 gap-4">
                {[
                  { label: 'Active PBL Activities', value: '24', icon: Activity },
                  { label: 'Total Students', value: '1,842', icon: Users },
                  { label: 'Completion Rate', value: '97%', icon: Target },
                  { label: 'Avg PO Attainment', value: '84%', icon: Award },
                ].map((kpi, i) => (
                  <div key={i} className="bg-white p-5 rounded-2xl border border-[#E8DFD1]">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#8B7E74]">{kpi.label}</span>
                      <kpi.icon className="w-5 h-5 text-[#688E75]" />
                    </div>
                    <div className="text-3xl font-black text-[#2A2B2A]">{kpi.value}</div>
                  </div>
                ))}
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-[#E8DFD1]">
                  <h3 className="font-bold text-[#2A2B2A] mb-4">Activity Progress</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={mockActivityProgress} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E8DFD1" />
                        <XAxis type="number" domain={[0, 100]} tick={{ fill: '#8B7E74', fontSize: 12 }} />
                        <YAxis dataKey="name" type="category" width={120} tick={{ fill: '#6E6259', fontSize: 12, fontWeight: 'bold' }} />
                        <RechartsTooltip cursor={{ fill: '#F9F8F6' }} contentStyle={{ borderRadius: '12px', border: '1px solid #E8DFD1' }} />
                        <Bar dataKey="progress" fill="#688E75" radius={[0, 4, 4, 0]} barSize={20} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-[#E8DFD1]">
                  <h3 className="font-bold text-[#2A2B2A] mb-4">PO Attainment Radar</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={mockOutcomes}>
                        <PolarGrid stroke="#E8DFD1" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#6E6259', fontSize: 10, fontWeight: 'bold' }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#8B7E74', fontSize: 10 }} />
                        <Radar name="Attainment" dataKey="A" stroke="#C66344" fill="#C66344" fillOpacity={0.3} />
                        <RechartsTooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E8DFD1' }} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeReport === 'student' && (
            <div className="bg-white rounded-2xl border border-[#E8DFD1] p-6">
              <div className="flex gap-4 mb-6">
                <select className="form-select border border-[#E8DFD1] rounded-lg px-3 py-2 text-sm font-semibold bg-[#F9F8F6] text-[#2A2B2A]">
                  <option>Academic Year: 2026</option>
                </select>
                <select className="form-select border border-[#E8DFD1] rounded-lg px-3 py-2 text-sm font-semibold bg-[#F9F8F6] text-[#2A2B2A]">
                  <option>Programme: B.Tech CSE</option>
                </select>
                <select className="form-select border border-[#E8DFD1] rounded-lg px-3 py-2 text-sm font-semibold bg-[#F9F8F6] text-[#2A2B2A]">
                  <option>Semester: 5</option>
                </select>
              </div>

              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#E8DFD1] text-[11px] uppercase tracking-wider text-[#8B7E74]">
                    <th className="pb-3 font-bold">Student Name</th>
                    <th className="pb-3 font-bold">PRN</th>
                    <th className="pb-3 font-bold">Projects</th>
                    <th className="pb-3 font-bold">Attendance</th>
                    <th className="pb-3 font-bold">Avg Score</th>
                    <th className="pb-3 font-bold">Industry Rank</th>
                  </tr>
                </thead>
                <tbody className="text-sm font-semibold text-[#2A2B2A]">
                  {[
                    { name: 'John Doe', prn: '10123', projects: 2, attendance: '96%', score: '84%', rank: '4.6/5' },
                    { name: 'Jane Smith', prn: '10124', projects: 2, attendance: '92%', score: '88%', rank: '4.8/5' },
                    { name: 'Alice Johnson', prn: '10125', projects: 1, attendance: '100%', score: '91%', rank: '4.9/5' },
                  ].map((student, i) => (
                    <tr key={i} className="border-b border-[#E8DFD1] last:border-0 hover:bg-[#F9F8F6] transition-colors">
                      <td className="py-4">{student.name}</td>
                      <td className="py-4 text-[#8B7E74]">{student.prn}</td>
                      <td className="py-4">{student.projects}</td>
                      <td className="py-4 text-[#688E75]">{student.attendance}</td>
                      <td className="py-4">{student.score}</td>
                      <td className="py-4">{student.rank}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeReport === 'export' && (
            <div className="max-w-2xl mx-auto space-y-6 pt-8">
              <div className="bg-white rounded-2xl border border-[#E8DFD1] p-8 text-center">
                <div className="w-16 h-16 bg-[#F4F1EA] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="w-8 h-8 text-[#D4B57E]" />
                </div>
                <h3 className="text-xl font-black text-[#2A2B2A] mb-2">Accreditation Wizard</h3>
                <p className="text-[#6E6259] text-sm mb-8 max-w-md mx-auto">Generate one-click comprehensive reports fully formatted for NAAC SSR, NBA, or NIRF submission requirements.</p>
                
                <div className="grid grid-cols-2 gap-4">
                  <button className="p-4 border border-[#E8DFD1] rounded-xl hover:border-[#688E75] hover:bg-[#E3EFE8] transition-all text-left group">
                    <h4 className="font-bold text-[#2A2B2A] group-hover:text-[#435C4A]">NAAC SSR Evidence</h4>
                    <p className="text-xs text-[#8B7E74] mt-1">Criteria 1.3 & 2.3 Documentation</p>
                  </button>
                  <button className="p-4 border border-[#E8DFD1] rounded-xl hover:border-[#688E75] hover:bg-[#E3EFE8] transition-all text-left group">
                    <h4 className="font-bold text-[#2A2B2A] group-hover:text-[#435C4A]">NBA Outcome Report</h4>
                    <p className="text-xs text-[#8B7E74] mt-1">CO-PO Attainment Matrices</p>
                  </button>
                  <button className="p-4 border border-[#E8DFD1] rounded-xl hover:border-[#688E75] hover:bg-[#E3EFE8] transition-all text-left group">
                    <h4 className="font-bold text-[#2A2B2A] group-hover:text-[#435C4A]">NIRF Innovation</h4>
                    <p className="text-xs text-[#8B7E74] mt-1">Patents, Startups, & Papers</p>
                  </button>
                  <button className="p-4 border border-[#E8DFD1] rounded-xl hover:border-[#688E75] hover:bg-[#E3EFE8] transition-all text-left group">
                    <h4 className="font-bold text-[#2A2B2A] group-hover:text-[#435C4A]">Custom IQAC Report</h4>
                    <p className="text-xs text-[#8B7E74] mt-1">Internal Quality Audits</p>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Placeholder for other reports */}
          {(activeReport === 'faculty' || activeReport === 'outcome') && (
            <div className="flex items-center justify-center h-64 bg-white rounded-2xl border border-[#E8DFD1] border-dashed">
              <div className="text-center">
                <FileText className="w-8 h-8 text-[#C3B39C] mx-auto mb-3" />
                <h3 className="font-bold text-[#2A2B2A]">Report Module Currently in Data Collection Mode</h3>
                <p className="text-[#8B7E74] text-sm mt-1">Sufficient data will be available after the first academic cycle.</p>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default ReportsDashboard;
