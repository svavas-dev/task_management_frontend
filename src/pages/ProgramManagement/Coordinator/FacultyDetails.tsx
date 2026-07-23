import { Download, Users, UserCheck, FileClock, Building2, ChevronRight, UserPlus, FileSignature, LogIn } from "lucide-react";

interface FacultyDetailsProps {
  onBack: () => void;
}

export default function FacultyDetails({ onBack }: FacultyDetailsProps) {
  const recentFaculty = [
    { id: 1, name: "Dr. Ananya Sharma", dept: "Computer Science", status: "Active" },
    { id: 2, name: "Prof. Vikram Patil", dept: "Electronics", status: "Active" },
    { id: 3, name: "Dr. Meera Joshi", dept: "Mechanical", status: "Pending" },
    { id: 4, name: "Prof. Rahul Deshmukh", dept: "Civil", status: "Active" }
  ];

  return (
    <div className="space-y-6">
      {/* Header & Breadcrumb */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <div className="flex items-center text-xs text-[#8B7E74] mb-2 font-semibold">
            <button onClick={onBack} className="hover:text-[#3D342E] transition-colors">Overview</button>
            <ChevronRight className="w-3 h-3 mx-1" />
            <span className="text-[#3D342E]">Faculty & Mentors</span>
          </div>
          <h1 className="text-3xl font-black text-[#2A2B2A] tracking-tight">Faculty & Mentors</h1>
          <p className="text-sm font-semibold text-[#8B7E74] mt-1">Manage and monitor all faculty and mentors in the program.</p>
        </div>
        <button className="flex items-center px-4 py-2 bg-white border border-[#E8DFD1] text-[#3D342E] text-sm font-bold rounded-xl shadow-sm hover:bg-[#FAF8F5] transition-colors">
          <Download className="w-4 h-4 mr-2 text-[#688E75]" /> Export
        </button>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Enrolled", value: "45", icon: Users, color: "text-[#688E75]", bg: "bg-[#E8F3EC]" },
          { label: "Active", value: "38", icon: UserCheck, color: "text-[#688E75]", bg: "bg-[#E8F3EC]" },
          { label: "Pending Approval", value: "7", icon: FileClock, color: "text-[#C66344]", bg: "bg-[#F9EFEA]" },
          { label: "Departments", value: "12", icon: Building2, color: "text-[#435C4A]", bg: "bg-[#EAEAEA]" }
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
        {/* Faculty by Department */}
        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1]">
          <h3 className="text-sm font-black text-[#2A2B2A] mb-6">Faculty by Department</h3>
          <div className="flex items-center justify-between px-4">
            <div className="relative w-36 h-36">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path className="text-[#F0EBE1]" strokeWidth="6" stroke="currentColor" fill="none" strokeDasharray="100, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className="text-[#435C4A]" strokeWidth="6" stroke="currentColor" fill="none" strokeDasharray="40, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className="text-[#688E75]" strokeWidth="6" stroke="currentColor" fill="none" strokeDasharray="22, 100" strokeDashoffset="-40" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className="text-[#C66344]" strokeWidth="6" stroke="currentColor" fill="none" strokeDasharray="18, 100" strokeDashoffset="-62" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className="text-[#E0B984]" strokeWidth="6" stroke="currentColor" fill="none" strokeDasharray="11, 100" strokeDashoffset="-80" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-black text-[#2A2B2A]">45</span>
                <span className="text-[10px] font-bold text-[#8B7E74]">Total</span>
              </div>
            </div>
            
            <div className="space-y-3 w-1/2">
              {[
                { name: "Computer Science", val: "18 (40%)", color: "bg-[#435C4A]" },
                { name: "Electronics", val: "10 (22%)", color: "bg-[#688E75]" },
                { name: "Mechanical", val: "8 (18%)", color: "bg-[#C66344]" },
                { name: "Civil", val: "5 (11%)", color: "bg-[#E0B984]" },
                { name: "Other", val: "4 (9%)", color: "bg-[#F0EBE1]" },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center text-xs font-semibold text-[#3D342E]">
                  <div className="flex items-center">
                    <span className={`w-2 h-2 rounded-full mr-2 ${item.color}`}></span>
                    {item.name}
                  </div>
                  <span>{item.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Faculty */}
        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1] flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-black text-[#2A2B2A]">Recent Faculty</h3>
            <button className="text-xs font-bold text-[#688E75] hover:text-[#435C4A] transition-colors">View All</button>
          </div>
          <div className="flex-1 space-y-4">
            {recentFaculty.map((fac) => (
              <div key={fac.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#E8F3EC] flex items-center justify-center text-xs font-bold text-[#435C4A]">
                    {fac.name.charAt(4)}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-[#3D342E]">{fac.name}</span>
                    <span className="text-[10px] font-semibold text-[#8B7E74]">{fac.dept}</span>
                  </div>
                </div>
                <div className="flex items-center text-[10px] font-bold text-[#8B7E74]">
                  <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${fac.status === 'Active' ? 'bg-[#688E75]' : 'bg-[#C66344]'}`}></span>
                  {fac.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section: Mentor Engagement Overview */}
      <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E8DFD1] relative overflow-hidden">
        <svg className="absolute -right-12 -bottom-12 w-64 h-64 text-[#C3B39C] opacity-20 pointer-events-none" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M165.7 151.4C140.2 110.8 126.9 69.1 140.5 28.5L144.3 17C144.3 17 99.4 46.1 94.6 112.5L165.7 151.4Z" fill="currentColor"/>
          <path d="M85.3 118.9C71.5 86.8 69.6 52 82.2 19L84.2 9C84.2 9 44.4 39.5 48.6 98L85.3 118.9Z" fill="currentColor"/>
          <path d="M22.9 144.5C23.1 110 33.7 75.8 57.6 47.9L64.8 39.5C64.8 39.5 15.6 74.3 0 134L22.9 144.5Z" fill="currentColor"/>
        </svg>

        <h3 className="text-sm font-black text-[#2A2B2A] mb-6 relative z-10">Mentor Engagement Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative z-10">
          <div className="flex items-center p-4 bg-[#FAF8F5] rounded-2xl border border-[#E8DFD1]">
            <div className="w-10 h-10 rounded-full bg-[#E8F3EC] flex items-center justify-center mr-4">
              <FileSignature className="w-5 h-5 text-[#688E75]" />
            </div>
            <div>
              <span className="block text-xl font-black text-[#2A2B2A]">84%</span>
              <span className="text-[10px] font-bold text-[#8B7E74]">Average Engagement</span>
            </div>
          </div>
          <div className="flex items-center p-4 bg-[#FAF8F5] rounded-2xl border border-[#E8DFD1]">
            <div className="w-10 h-10 rounded-full bg-[#E8F3EC] flex items-center justify-center mr-4">
              <Users className="w-5 h-5 text-[#688E75]" />
            </div>
            <div>
              <span className="block text-xl font-black text-[#2A2B2A]">28</span>
              <span className="text-[10px] font-bold text-[#8B7E74]">Active Mentors</span>
            </div>
          </div>
          <div className="flex items-center p-4 bg-[#FAF8F5] rounded-2xl border border-[#E8DFD1]">
            <div className="w-10 h-10 rounded-full bg-[#F9EFEA] flex items-center justify-center mr-4">
              <LogIn className="w-5 h-5 text-[#C66344]" />
            </div>
            <div>
              <span className="block text-xl font-black text-[#2A2B2A]">12</span>
              <span className="text-[10px] font-bold text-[#8B7E74]">Mentors on Leave</span>
            </div>
          </div>
          <div className="flex items-center p-4 bg-[#FAF8F5] rounded-2xl border border-[#E8DFD1]">
            <div className="w-10 h-10 rounded-full bg-[#EAEAEA] flex items-center justify-center mr-4">
              <UserPlus className="w-5 h-5 text-[#435C4A]" />
            </div>
            <div>
              <span className="block text-xl font-black text-[#2A2B2A]">5</span>
              <span className="text-[10px] font-bold text-[#8B7E74]">New This Month</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
