import { Download, Users, UserCheck, FileClock, Percent, ChevronRight } from "lucide-react";

interface StudentDetailsProps {
  onBack: () => void;
}

export default function StudentDetails({ onBack }: StudentDetailsProps) {
  const recentRegistrations = [
    { id: 1, name: "Rohan Verma", dept: "Computer Science", time: "2 hours ago" },
    { id: 2, name: "Sneha Kulkarni", dept: "Electronics", time: "5 hours ago" },
    { id: 3, name: "Aditya Singh", dept: "Mechanical", time: "1 day ago" }
  ];

  const topDepartments = [
    { name: "Computer Science", value: 90, width: "100%" },
    { name: "Electronics", value: 60, width: "66%" },
    { name: "Mechanical", value: 45, width: "50%" },
    { name: "Civil", value: 25, width: "27%" },
    { name: "Other", value: 20, width: "22%" }
  ];

  return (
    <div className="space-y-6">
      {/* Header & Breadcrumb */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <div className="flex items-center text-xs text-[#8B7E74] mb-2 font-semibold">
            <button onClick={onBack} className="hover:text-[#3D342E] transition-colors">Overview</button>
            <ChevronRight className="w-3 h-3 mx-1" />
            <span className="text-[#3D342E]">Student Pipeline</span>
          </div>
          <h1 className="text-3xl font-black text-[#2A2B2A] tracking-tight">Student Pipeline</h1>
          <p className="text-sm font-semibold text-[#8B7E74] mt-1">Track and manage the student pipeline and registrations.</p>
        </div>
        <button className="flex items-center px-4 py-2 bg-white border border-[#E8DFD1] text-[#3D342E] text-sm font-bold rounded-xl shadow-sm hover:bg-[#FAF8F5] transition-colors">
          <Download className="w-4 h-4 mr-2 text-[#688E75]" /> Export
        </button>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Uploaded", value: "240", icon: Users, color: "text-[#688E75]", bg: "bg-[#E8F3EC]" },
          { label: "Registered", value: "195", icon: UserCheck, color: "text-[#688E75]", bg: "bg-[#E8F3EC]" },
          { label: "Pending", value: "45", icon: FileClock, color: "text-[#C66344]", bg: "bg-[#F9EFEA]" },
          { label: "Conversion Rate", value: "81%", icon: Percent, color: "text-[#435C4A]", bg: "bg-[#EAEAEA]" }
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pipeline Funnel */}
        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1]">
          <h3 className="text-sm font-black text-[#2A2B2A] mb-8">Pipeline Funnel</h3>
          <div className="flex items-center justify-center gap-6">
            <div className="relative w-48 h-48">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <polygon points="0,0 100,0 85,20 15,20" fill="#435C4A" />
                <polygon points="15,22 85,22 70,42 30,42" fill="#688E75" />
                <polygon points="30,44 70,44 60,64 40,64" fill="#E0B984" />
                <polygon points="40,66 60,66 52,86 48,86" fill="#C66344" />
                <polygon points="48,88 52,88 50,100 50,100" fill="#8B7E74" />
                
                <text x="50" y="14" fill="white" fontSize="8" fontWeight="bold" textAnchor="middle">240</text>
                <text x="50" y="36" fill="white" fontSize="8" fontWeight="bold" textAnchor="middle">195</text>
                <text x="50" y="58" fill="white" fontSize="8" fontWeight="bold" textAnchor="middle">130</text>
                <text x="50" y="80" fill="white" fontSize="6" fontWeight="bold" textAnchor="middle">78</text>
                <text x="50" y="96" fill="white" fontSize="5" fontWeight="bold" textAnchor="middle">45</text>
              </svg>
            </div>
            <div className="space-y-4">
              {[
                { label: "Uploaded", color: "bg-[#435C4A]" },
                { label: "Registered", color: "bg-[#688E75]" },
                { label: "Profile Completed", color: "bg-[#E0B984]" },
                { label: "Shortlisted", color: "bg-[#C66344]" },
                { label: "Pending", color: "bg-[#8B7E74]" }
              ].map((item, i) => (
                <div key={i} className="flex items-center text-[10px] font-bold text-[#8B7E74]">
                  <span className={`w-1.5 h-1.5 rounded-full mr-2 ${item.color}`}></span>
                  {item.label}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Registrations Over Time */}
        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-black text-[#2A2B2A]">Registrations Over Time</h3>
            <div className="flex gap-4">
              <div className="flex items-center text-[10px] font-bold text-[#8B7E74]">
                <span className="w-1.5 h-1.5 rounded-full mr-2 bg-[#688E75]"></span> Registered
              </div>
              <div className="flex items-center text-[10px] font-bold text-[#8B7E74]">
                <span className="w-1.5 h-1.5 rounded-full mr-2 bg-[#C66344]"></span> Pending
              </div>
            </div>
          </div>
          
          <div className="relative h-48 w-full mt-4">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[9px] text-[#C3B39C] font-semibold">
              <div className="flex items-center border-b border-[#F0EBE1] w-full pb-1"><span>80</span></div>
              <div className="flex items-center border-b border-[#F0EBE1] w-full pb-1"><span>60</span></div>
              <div className="flex items-center border-b border-[#F0EBE1] w-full pb-1"><span>40</span></div>
              <div className="flex items-center border-b border-[#F0EBE1] w-full pb-1"><span>20</span></div>
              <div className="flex items-center border-b border-[#F0EBE1] w-full pb-1"><span>0</span></div>
            </div>
            
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pt-2 pb-6 pl-6 overflow-visible">
              <path d="M0,80 L20,60 L40,50 L60,45 L80,30 L100,25" fill="none" stroke="#688E75" strokeWidth="2" strokeLinejoin="round" />
              <path d="M0,90 L20,80 L40,85 L60,70 L80,65 L100,50" fill="none" stroke="#C66344" strokeWidth="2" strokeLinejoin="round" />
              
              <circle cx="0" cy="80" r="1.5" fill="#688E75" />
              <circle cx="20" cy="60" r="1.5" fill="#688E75" />
              <circle cx="40" cy="50" r="1.5" fill="#688E75" />
              <circle cx="60" cy="45" r="1.5" fill="#688E75" />
              <circle cx="80" cy="30" r="1.5" fill="#688E75" />
              <circle cx="100" cy="25" r="1.5" fill="#688E75" />
              
              <circle cx="0" cy="90" r="1.5" fill="#C66344" />
              <circle cx="20" cy="80" r="1.5" fill="#C66344" />
              <circle cx="40" cy="85" r="1.5" fill="#C66344" />
              <circle cx="60" cy="70" r="1.5" fill="#C66344" />
              <circle cx="80" cy="65" r="1.5" fill="#C66344" />
              <circle cx="100" cy="50" r="1.5" fill="#C66344" />
            </svg>
            
            <div className="absolute bottom-0 left-6 right-0 flex justify-between text-[9px] text-[#8B7E74] font-bold px-2">
              <span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Departments */}
        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1]">
          <h3 className="text-sm font-black text-[#2A2B2A] mb-6">Top Departments</h3>
          <div className="space-y-4">
            {topDepartments.map((dept, i) => (
              <div key={i} className="flex items-center text-xs font-semibold">
                <span className="w-1/3 text-[#8B7E74] truncate pr-2">{dept.name}</span>
                <div className="w-1/2 bg-[#F0EBE1] h-1.5 rounded-full overflow-hidden mr-3">
                  <div className="bg-[#435C4A] h-full rounded-full" style={{ width: dept.width }}></div>
                </div>
                <span className="text-[#3D342E] w-8 text-right font-black">{dept.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Registrations */}
        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1]">
          <h3 className="text-sm font-black text-[#2A2B2A] mb-6">Recent Registrations</h3>
          <div className="space-y-5">
            {recentRegistrations.map((user) => (
              <div key={user.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#F9EFEA] flex items-center justify-center text-xs font-bold text-[#C66344]">
                    {user.name.charAt(0)}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-[#3D342E]">{user.name}</span>
                    <span className="text-[10px] font-semibold text-[#8B7E74]">{user.dept}</span>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-[#C3B39C]">{user.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
