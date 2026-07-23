import { Download, Users, Target, UserX, ChevronRight, Activity, PauseCircle } from "lucide-react";

interface TeamsDetailsProps {
  onBack: () => void;
}

export default function TeamsDetails({ onBack }: TeamsDetailsProps) {
  const recentTeams = [
    { id: 1, name: "InnovateX", domain: "AI & ML", leader: "Rohan Verma", members: 6, status: "Active", formed: "12 Oct 2024" },
    { id: 2, name: "EcoBuild", domain: "Sustainability", leader: "Sneha Kulkarni", members: 7, status: "In Progress", formed: "10 Oct 2024" },
    { id: 3, name: "MedTech Pioneers", domain: "Healthcare", leader: "Aditya Singh", members: 6, status: "Active", formed: "08 Oct 2024" }
  ];

  const domains = [
    { name: "AI & ML", value: 4, width: "100%" },
    { name: "Sustainability", value: 3, width: "75%" },
    { name: "Healthcare", value: 2, width: "50%" },
    { name: "Robotics", value: 2, width: "50%" },
    { name: "Other", value: 1, width: "25%" }
  ];

  return (
    <div className="space-y-6">
      {/* Header & Breadcrumb */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <div className="flex items-center text-xs text-[#8B7E74] mb-2 font-semibold">
            <button onClick={onBack} className="hover:text-[#3D342E] transition-colors">Overview</button>
            <ChevronRight className="w-3 h-3 mx-1" />
            <span className="text-[#3D342E]">Teams Formed</span>
          </div>
          <h1 className="text-3xl font-black text-[#2A2B2A] tracking-tight">Teams Formed</h1>
          <p className="text-sm font-semibold text-[#8B7E74] mt-1">Overview of all teams formed under the PBL program.</p>
        </div>
        <button className="flex items-center px-4 py-2 bg-white border border-[#E8DFD1] text-[#3D342E] text-sm font-bold rounded-xl shadow-sm hover:bg-[#FAF8F5] transition-colors">
          <Download className="w-4 h-4 mr-2 text-[#688E75]" /> Export
        </button>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Active Teams", value: "12", icon: Users, color: "text-[#688E75]", bg: "bg-[#E8F3EC]" },
          { label: "Total Members", value: "78", icon: Users, color: "text-[#C66344]", bg: "bg-[#F9EFEA]" },
          { label: "Average Team Size", value: "6.5", icon: Target, color: "text-[#E0B984]", bg: "bg-[#F5F0E6]" },
          { label: "Unassigned Students", value: "180", icon: UserX, color: "text-[#C66344]", bg: "bg-[#F9EFEA]" }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1] flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-[#8B7E74] mb-1">{stat.label}</span>
              <span className="text-2xl font-black text-[#2A2B2A]">{stat.value}</span>
            </div>
            <div className={`w-12 h-12 rounded-full ${stat.bg} flex items-center justify-center`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Middle Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Team Status (Donut) */}
        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1]">
          <h3 className="text-sm font-black text-[#2A2B2A] mb-6">Team Status</h3>
          <div className="flex items-center justify-between">
            <div className="relative w-28 h-28">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path className="text-[#435C4A]" strokeWidth="4" stroke="currentColor" fill="none" strokeDasharray="60, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className="text-[#E0B984]" strokeWidth="4" stroke="currentColor" fill="none" strokeDasharray="25, 100" strokeDashoffset="-60" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className="text-[#8B7E74]" strokeWidth="4" stroke="currentColor" fill="none" strokeDasharray="10, 100" strokeDashoffset="-85" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className="text-[#C66344]" strokeWidth="4" stroke="currentColor" fill="none" strokeDasharray="5, 100" strokeDashoffset="-95" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-black text-[#2A2B2A]">12</span>
                <span className="text-[9px] font-bold text-[#8B7E74]">Total</span>
              </div>
            </div>
            
            <div className="space-y-3 flex-1 ml-4">
              {[
                { name: "Active", val: "12 (60%)", color: "bg-[#435C4A]" },
                { name: "In Progress", val: "5 (25%)", color: "bg-[#E0B984]" },
                { name: "On Hold", val: "2 (10%)", color: "bg-[#8B7E74]" },
                { name: "Completed", val: "1 (5%)", color: "bg-[#C66344]" }
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center text-[10px] font-semibold text-[#3D342E]">
                  <div className="flex items-center">
                    <span className={`w-1.5 h-1.5 rounded-full mr-2 ${item.color}`}></span>
                    {item.name}
                  </div>
                  <span>{item.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Formation Progress (Ring) */}
        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1]">
          <h3 className="text-sm font-black text-[#2A2B2A] mb-6">Formation Progress</h3>
          <div className="flex items-center justify-between">
            <div className="relative w-28 h-28">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path className="text-[#F0EBE1]" strokeWidth="4" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className="text-[#435C4A]" strokeWidth="4" strokeLinecap="round" strokeDasharray="25, 100" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-black text-[#2A2B2A]">25%</span>
              </div>
            </div>
            
            <div className="space-y-4 flex-1 ml-6">
              <div className="flex justify-between items-center text-[10px] font-bold text-[#8B7E74]">
                <div className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-[#435C4A] mr-2"></span>Teams Formed</div>
                <span className="text-[#2A2B2A]">12</span>
              </div>
              <div className="flex justify-between items-center text-[10px] font-bold text-[#8B7E74]">
                <div className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-[#688E75] mr-2"></span>Target Teams</div>
                <span className="text-[#2A2B2A]">48</span>
              </div>
              <div className="flex justify-between items-center text-[10px] font-bold text-[#8B7E74]">
                <div className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-[#E0B984] mr-2"></span>Remaining</div>
                <span className="text-[#2A2B2A]">36</span>
              </div>
            </div>
          </div>
        </div>

        {/* Team Distribution by Domain (Bars) */}
        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1]">
          <h3 className="text-sm font-black text-[#2A2B2A] mb-6">Team Distribution by Domain</h3>
          <div className="space-y-4 mt-2">
            {domains.map((domain, i) => (
              <div key={i} className="flex items-center text-[10px] font-semibold">
                <span className="w-[45%] text-[#8B7E74] truncate pr-2">{domain.name}</span>
                <div className="flex-1 bg-[#F0EBE1] h-1.5 rounded-full overflow-hidden mr-3">
                  <div className="bg-[#C66344] h-full rounded-full" style={{ width: domain.width }}></div>
                </div>
                <span className="text-[#3D342E] w-6 text-right font-black">{domain.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Teams */}
      <div className="bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] overflow-hidden">
        <div className="p-6 border-b border-[#E8DFD1] flex justify-between items-center">
          <h3 className="text-sm font-black text-[#2A2B2A]">Recent Teams</h3>
          <button className="text-xs font-bold text-[#688E75] hover:text-[#435C4A] transition-colors">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F5] text-[10px] font-bold text-[#8B7E74] uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Team Name</th>
                <th className="px-6 py-4">Domain</th>
                <th className="px-6 py-4">Team Leader</th>
                <th className="px-6 py-4">Members</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Formed On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DFD1]">
              {recentTeams.map((team) => (
                <tr key={team.id} className="hover:bg-[#FAF8F5] transition-colors">
                  <td className="px-6 py-4 font-bold text-[#3D342E]">{team.name}</td>
                  <td className="px-6 py-4 text-[#8B7E74] font-semibold text-xs">{team.domain}</td>
                  <td className="px-6 py-4 text-[#3D342E] font-semibold text-xs">{team.leader}</td>
                  <td className="px-6 py-4 text-[#8B7E74] font-bold text-xs">{team.members}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      team.status === 'Active' ? 'bg-[#E8F3EC] text-[#435C4A]' : 'bg-[#F5F0E6] text-[#B85C38]'
                    }`}>
                      {team.status === 'Active' ? <Activity className="w-3 h-3 mr-1" /> : <PauseCircle className="w-3 h-3 mr-1" />}
                      {team.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-[#8B7E74] font-semibold text-[11px]">{team.formed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
