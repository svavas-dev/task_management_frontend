import { Plus, BookOpen, FileText, Bookmark, Lightbulb, Search, Filter, ChevronRight, CheckCircle2, Clock, Edit3, Book } from "lucide-react";

interface ProblemDetailsProps {
  onBack: () => void;
}

export default function ProblemDetails({ onBack }: ProblemDetailsProps) {
  const problems = [
    { id: 1, title: "Smart Waste Segregation System", domain: "Sustainability", category: "Environment", source: "Program Based", status: "Approved", added: "12 Oct 2024" },
    { id: 2, title: "Affordable Health Monitoring Device", domain: "Healthcare", category: "Medical", source: "Student Innovation", status: "Approved", added: "11 Oct 2024" },
    { id: 3, title: "AI based Crop Disease Detection", domain: "Agriculture", category: "Technology", source: "Sthitih Curated", status: "Under Review", added: "10 Oct 2024" },
    { id: 4, title: "Low Cost Water Purification Solution", domain: "Sustainability", category: "Water", source: "Program Based", status: "Approved", added: "09 Oct 2024" },
    { id: 5, title: "Assistive Device for Differently Abled", domain: "Healthcare", category: "Assistive Tech", source: "Student Innovation", status: "Approved", added: "08 Oct 2024" },
  ];

  const topDomains = [
    { name: "Sustainability", value: 5 },
    { name: "Healthcare", value: 3 },
    { name: "Technology", value: 2 },
    { name: "Others", value: 2 }
  ];

  const statusOverview = [
    { name: "Approved", value: 8, color: "text-[#435C4A]" },
    { name: "Under Review", value: 2, color: "text-[#E0B984]" },
    { name: "Draft", value: 2, color: "text-[#8B7E74]" }
  ];

  return (
    <div className="space-y-6">
      {/* Header & Breadcrumb */}
      <div className="flex justify-between items-end mb-8 relative">
        <svg className="absolute -right-6 -bottom-6 w-48 h-48 text-[#E0B984] opacity-20 pointer-events-none" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M165.7 151.4C140.2 110.8 126.9 69.1 140.5 28.5L144.3 17C144.3 17 99.4 46.1 94.6 112.5L165.7 151.4Z" fill="currentColor"/>
          <path d="M85.3 118.9C71.5 86.8 69.6 52 82.2 19L84.2 9C84.2 9 44.4 39.5 48.6 98L85.3 118.9Z" fill="currentColor"/>
        </svg>

        <div>
          <div className="flex items-center text-xs text-[#8B7E74] mb-2 font-semibold">
            <button onClick={onBack} className="hover:text-[#3D342E] transition-colors">Overview</button>
            <ChevronRight className="w-3 h-3 mx-1" />
            <span className="text-[#3D342E]">Problem Repository</span>
          </div>
          <h1 className="text-3xl font-black text-[#2A2B2A] tracking-tight relative z-10">Problem Repository</h1>
          <p className="text-sm font-semibold text-[#8B7E74] mt-1 relative z-10">Explore and manage problem statements across the program.</p>
        </div>
        <button className="relative z-10 flex items-center px-4 py-2 bg-[#2D5A4C] text-white text-sm font-bold rounded-xl shadow-sm hover:bg-[#1e3b32] transition-colors">
          <Plus className="w-4 h-4 mr-2" /> Add Statement
        </button>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Statements", value: "12", icon: BookOpen, color: "text-[#688E75]", bg: "bg-[#E8F3EC]" },
          { label: "Program Based", value: "4", icon: FileText, color: "text-[#E0B984]", bg: "bg-[#F5F0E6]" },
          { label: "Sthitih Curated", value: "3", icon: Bookmark, color: "text-[#688E75]", bg: "bg-[#E8F3EC]" },
          { label: "Student Innovation", value: "5", icon: Lightbulb, color: "text-[#C66344]", bg: "bg-[#F9EFEA]" }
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

      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-2xl shadow-sm border border-[#E8DFD1]">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-4 top-1/2 transform -translate-y-1/2 text-[#8B7E74]" />
          <input 
            type="text" 
            placeholder="Search problem statements..." 
            className="w-full pl-10 pr-4 py-2.5 bg-[#FAF8F5] border border-[#E8DFD1] rounded-xl text-sm focus:outline-none focus:border-[#688E75] text-[#3D342E] font-medium"
          />
        </div>
        <div className="flex gap-4">
          <select className="bg-[#FAF8F5] border border-[#E8DFD1] rounded-xl px-4 py-2.5 text-sm font-semibold text-[#6E6259] focus:outline-none focus:border-[#688E75] appearance-none min-w-[140px]">
            <option>All Categories</option>
          </select>
          <select className="bg-[#FAF8F5] border border-[#E8DFD1] rounded-xl px-4 py-2.5 text-sm font-semibold text-[#6E6259] focus:outline-none focus:border-[#688E75] appearance-none min-w-[140px]">
            <option>All Domains</option>
          </select>
          <select className="bg-[#FAF8F5] border border-[#E8DFD1] rounded-xl px-4 py-2.5 text-sm font-semibold text-[#6E6259] focus:outline-none focus:border-[#688E75] appearance-none min-w-[140px]">
            <option>All Status</option>
          </select>
          <button className="flex items-center justify-center px-4 py-2.5 bg-white border border-[#E8DFD1] text-[#3D342E] text-sm font-bold rounded-xl shadow-sm hover:bg-[#FAF8F5] transition-colors">
            <Filter className="w-4 h-4 mr-2 text-[#688E75]" /> Filter
          </button>
        </div>
      </div>

      {/* Problem Statements Table */}
      <div className="bg-white rounded-[24px] shadow-sm border border-[#E8DFD1] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F5] text-[10px] font-bold text-[#8B7E74] uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Problem Title</th>
                <th className="px-6 py-4">Domain</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Source</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Added On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DFD1]">
              {problems.map((problem) => (
                <tr key={problem.id} className="hover:bg-[#FAF8F5] transition-colors">
                  <td className="px-6 py-4 font-bold text-[#3D342E]">{problem.title}</td>
                  <td className="px-6 py-4 text-[#8B7E74] font-semibold text-xs">{problem.domain}</td>
                  <td className="px-6 py-4 text-[#8B7E74] font-semibold text-xs">{problem.category}</td>
                  <td className="px-6 py-4 text-[#3D342E] font-semibold text-xs">{problem.source}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      problem.status === 'Approved' ? 'bg-[#E8F3EC] text-[#435C4A]' : 'bg-[#F5F0E6] text-[#B85C38]'
                    }`}>
                      {problem.status === 'Approved' ? <CheckCircle2 className="w-3 h-3 mr-1" /> : <Clock className="w-3 h-3 mr-1" />}
                      {problem.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-[#8B7E74] font-semibold text-[11px]">{problem.added}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Top Domains */}
        <div className="bg-[#FAF8F5] p-6 rounded-[24px] border border-[#E8DFD1]">
          <div className="flex items-center mb-6">
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center mr-3 shadow-sm">
              <Bookmark className="w-4 h-4 text-[#8B7E74]" />
            </div>
            <h3 className="text-sm font-black text-[#2A2B2A]">Top Domains</h3>
          </div>
          <div className="space-y-4">
            {topDomains.map((domain, i) => (
              <div key={i} className="flex justify-between items-center text-xs">
                <span className="font-semibold text-[#6E6259]">{domain.name}</span>
                <span className="font-black text-[#2A2B2A]">{domain.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Status Overview */}
        <div className="bg-[#FAF8F5] p-6 rounded-[24px] border border-[#E8DFD1]">
          <div className="flex items-center mb-6">
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center mr-3 shadow-sm">
              <Edit3 className="w-4 h-4 text-[#8B7E74]" />
            </div>
            <h3 className="text-sm font-black text-[#2A2B2A]">Status Overview</h3>
          </div>
          <div className="space-y-4">
            {statusOverview.map((status, i) => (
              <div key={i} className="flex justify-between items-center text-xs">
                <span className="font-semibold text-[#6E6259]">{status.name}</span>
                <span className={`font-black ${status.color}`}>{status.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recently Added */}
        <div className="bg-[#FAF8F5] p-6 rounded-[24px] border border-[#E8DFD1]">
          <div className="flex items-center mb-6">
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center mr-3 shadow-sm">
              <Book className="w-4 h-4 text-[#8B7E74]" />
            </div>
            <h3 className="text-sm font-black text-[#2A2B2A]">Recently Added</h3>
          </div>
          <div className="space-y-4">
            {problems.slice(0, 3).map((problem, i) => (
              <div key={i} className="flex justify-between items-start text-xs">
                <span className="font-bold text-[#3D342E] max-w-[70%] truncate pr-2" title={problem.title}>{problem.title}</span>
                <span className="font-semibold text-[#8B7E74] whitespace-nowrap">{problem.added}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
