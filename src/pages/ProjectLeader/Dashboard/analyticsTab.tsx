import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  PieChart,
  AlertTriangle,
  Target,
  Download,
  Filter} from 'lucide-react';

interface Metric {
  name: string;
  current: number;
  target: number;
  change: number;
  data: number[];
}

interface Risk {
  id: string;
  name: string;
  category: string;
  probability: number;
  impact: number;
  status: 'identified' | 'mitigated' | 'monitoring' | 'resolved';
  mitigation: string;
  owner: string;
}

interface KPI {
  name: string;
  current: number;
  target: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
}

const AnalyticsTab: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter'>('month');
//   const [selectedMetric, setSelectedMetric] = useState<string>('all');

  const metrics: Metric[] = [
    { name: 'Task Completion', current: 85, target: 90, change: 5.2, data: [78, 82, 85, 80, 83, 85, 87] },
    { name: 'Budget Utilization', current: 65, target: 75, change: -2.1, data: [45, 52, 58, 62, 64, 65, 67] },
    { name: 'Team Productivity', current: 88, target: 85, change: 3.8, data: [82, 84, 86, 85, 87, 88, 89] },
    { name: 'Quality Score', current: 92, target: 95, change: 1.5, data: [88, 90, 91, 91, 92, 92, 93] },
  ];

  const risks: Risk[] = [
    { id: '1', name: 'Scope Creep', category: 'Scope', probability: 4, impact: 5, status: 'monitoring', mitigation: 'Regular scope review meetings', owner: 'David Chen' },
    { id: '2', name: 'Resource Shortage', category: 'Resources', probability: 3, impact: 4, status: 'identified', mitigation: 'Cross-training team members', owner: 'Alex Johnson' },
    { id: '3', name: 'Technical Debt', category: 'Technical', probability: 5, impact: 3, status: 'mitigated', mitigation: 'Dedicated refactoring sprints', owner: 'Maria Garcia' },
    { id: '4', name: 'Schedule Delay', category: 'Schedule', probability: 2, impact: 5, status: 'resolved', mitigation: 'Accelerated testing process', owner: 'Sarah Wilson' },
    { id: '5', name: 'Budget Overrun', category: 'Cost', probability: 3, impact: 4, status: 'monitoring', mitigation: 'Weekly budget reviews', owner: 'John Smith' },
  ];

  const kpis: KPI[] = [
    { name: 'On-time Delivery', current: 85, target: 90, unit: '%', trend: 'up' },
    { name: 'Budget Adherence', current: 92, target: 95, unit: '%', trend: 'stable' },
    { name: 'Customer Satisfaction', current: 4.5, target: 4.7, unit: '/5', trend: 'up' },
    { name: 'Team Velocity', current: 42, target: 45, unit: 'points', trend: 'down' },
    { name: 'Defect Density', current: 0.8, target: 0.5, unit: '/KLOC', trend: 'stable' },
    { name: 'Resource Utilization', current: 78, target: 85, unit: '%', trend: 'up' },
  ];

  const getRiskScore = (probability: number, impact: number): number => probability * impact;
  
  const getRiskColor = (score: number): string => {
    if (score >= 20) return 'bg-[#B22222] text-white';
    if (score >= 12) return 'bg-[#DAA520] text-[#2C1810]';
    if (score >= 6) return 'bg-[#F4A460] text-white';
    return 'bg-[#228B22] text-white';
  };

  const getStatusColor = (status: Risk['status']): string => {
    switch (status) {
      case 'identified': return 'bg-[#B22222]/20 text-[#B22222]';
      case 'monitoring': return 'bg-[#DAA520]/20 text-[#8B4513]';
      case 'mitigated': return 'bg-[#D2691E]/20 text-[#D2691E]';
      case 'resolved': return 'bg-[#228B22]/20 text-[#228B22]';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTrendIcon = (trend: KPI['trend']): React.ReactNode => {
    switch (trend) {
      case 'up': return <TrendingUp className="text-[#228B22]" size={16} />;
      case 'down': return <TrendingDown className="text-[#B22222]" size={16} />;
      case 'stable': return <div className="w-4 h-1 bg-[#DAA520] rounded"></div>;
      default: return null;
    }
  };

  const renderLineChart = (metric: Metric) => (
    <div className="h-32">
      <div className="relative h-full">
        <div className="absolute inset-0 flex items-end gap-1">
          {metric.data.map((value, idx) => {
            const maxValue = Math.max(...metric.data);
            const height = (value / maxValue) * 100;
            
            return (
              <motion.div
                key={idx}
                initial={{ height: 0 }}
                animate={{ height: `${height}%` }}
                transition={{ delay: idx * 0.05 }}
                className="flex-1"
              >
                <div className="h-full bg-gradient-to-t from-[#8B4513] to-[#D2691E] rounded-t-lg opacity-80 hover:opacity-100 transition-opacity"></div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderRiskMatrix = () => (
    <div className="relative w-full h-64">
      <div className="absolute inset-0 grid grid-cols-5 grid-rows-5 gap-px bg-gray-100 rounded-lg overflow-hidden">
        {Array.from({ length: 25 }).map((_, i) => {
          const row = Math.floor(i / 5);
          const col = i % 5;
          const score = (row + 1) * (col + 1);
          
          return (
            <div
              key={i}
              className={`
                ${score >= 20 ? 'bg-[#B22222]' :
                  score >= 12 ? 'bg-[#DAA520]' :
                  score >= 6 ? 'bg-[#F4A460]' :
                  'bg-[#228B22]'
                } opacity-20
              `}
            />
          );
        })}
      </div>
      
      {risks.map((risk, idx) => {
        const x = (risk.probability - 1) * 20;
        const y = (5 - risk.impact) * 20;
        
        return (
          <motion.div
            key={risk.id}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className={`absolute w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
              getRiskColor(getRiskScore(risk.probability, risk.impact))
            } shadow-lg`}
            style={{
              left: `${x}%`,
              bottom: `${y}%`,
              transform: 'translate(-50%, 50%)'
            }}
            title={`${risk.name}: P${risk.probability} I${risk.impact}`}
          >
            {risk.name.charAt(0)}
          </motion.div>
        );
      })}
      
      <div className="absolute -bottom-6 left-0 right-0 flex justify-between text-xs text-[#8B4513]">
        <span>Low Probability</span>
        <span>High Probability</span>
      </div>
      <div className="absolute -left-8 top-0 bottom-0 flex flex-col justify-between text-xs text-[#8B4513]">
        <span>High Impact</span>
        <span>Low Impact</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-[#2C1810]">Project Analytics</h2>
            <p className="text-[#8B4513]">Comprehensive insights and performance metrics</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
              {(['week', 'month', 'quarter'] as const).map((range) => (
                <motion.button
                  key={range}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setTimeRange(range)}
                  className={`px-4 py-2 rounded-xl font-medium capitalize ${
                    timeRange === range
                      ? 'bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white'
                      : 'bg-white/60 text-[#2C1810] hover:bg-white/80'
                  }`}
                >
                  {range}
                </motion.button>
              ))}
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-2 bg-white/60 text-[#2C1810] rounded-xl hover:bg-white/80 flex items-center gap-2"
            >
              <Download size={18} />
              Export
            </motion.button>
          </div>
        </div>

        {/* Health Score */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="md:col-span-2">
            <div className="bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 p-6 rounded-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-[#2C1810]">Project Health Score</h3>
                <Target className="text-[#8B4513]" size={24} />
              </div>
              <div className="flex items-center gap-6">
                <div className="relative w-48 h-48">
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="#FAEBD7" strokeWidth="8" />
                    <motion.circle
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      stroke="url(#gradient)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      initial={{ strokeDasharray: '0 283' }}
                      animate={{ strokeDasharray: '235 283' }}
                      transition={{ duration: 1.5 }}
                      transform="rotate(-90 50 50)"
                    />
                    <defs>
                      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#8B4513" />
                        <stop offset="100%" stopColor="#D2691E" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold text-[#2C1810]">87%</span>
                    <span className="text-sm text-[#8B4513]">Excellent</span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-[#8B4513]">Target</span>
                      <span className="font-medium text-[#2C1810]">90%</span>
                    </div>
                    <div className="w-48 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#228B22] to-[#32CD32] rounded-full" style={{ width: '90%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-[#8B4513]">Current</span>
                      <span className="font-medium text-[#2C1810]">87%</span>
                    </div>
                    <div className="w-48 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#8B4513] to-[#D2691E] rounded-full" style={{ width: '87%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-[#8B4513]">Industry Avg.</span>
                      <span className="font-medium text-[#2C1810]">78%</span>
                    </div>
                    <div className="w-48 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#DAA520] to-[#FFD700] rounded-full" style={{ width: '78%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Quick Stats */}
          <div className="space-y-4">
            {[
              { label: 'On Track', value: '8/10', icon: <TrendingUp size={20} />, color: 'bg-[#228B22]/20 text-[#228B22]' },
              { label: 'At Risk', value: '2/10', icon: <AlertTriangle size={20} />, color: 'bg-[#DAA520]/20 text-[#8B4513]' },
              { label: 'Behind', value: '0/10', icon: <TrendingDown size={20} />, color: 'bg-[#B22222]/20 text-[#B22222]' },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white/50 p-4 rounded-xl backdrop-blur-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[#8B4513]">{stat.label}</p>
                    <p className="text-2xl font-bold text-[#2C1810]">{stat.value}</p>
                  </div>
                  <div className={`p-2 rounded-lg ${stat.color.split(' ')[0]}`}>
                    <div className={stat.color.split(' ')[1]}>{stat.icon}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Metrics */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-[#2C1810]">Performance Metrics</h3>
            <BarChart3 className="text-[#8B4513]" size={24} />
          </div>
          <div className="space-y-6">
            {metrics.map((metric, idx) => (
              <div key={idx} className="space-y-3">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-[#2C1810]">{metric.name}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-[#2C1810]">{metric.current}%</span>
                      <span className={`text-sm ${metric.change >= 0 ? 'text-[#228B22]' : 'text-[#B22222]'}`}>
                        {metric.change >= 0 ? '+' : ''}{metric.change}%
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-[#8B4513]">Target</p>
                    <p className="font-medium text-[#2C1810]">{metric.target}%</p>
                  </div>
                </div>
                {renderLineChart(metric)}
              </div>
            ))}
          </div>
        </motion.div>

        {/* KPI Dashboard */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-[#2C1810]">Key Performance Indicators</h3>
            <Target className="text-[#8B4513]" size={24} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            {kpis.map((kpi, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white/50 p-4 rounded-xl"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium text-[#2C1810]">{kpi.name}</span>
                  {getTrendIcon(kpi.trend)}
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-end">
                    <span className="text-2xl font-bold text-[#2C1810]">
                      {kpi.current}
                      <span className="text-sm text-[#8B4513] ml-1">{kpi.unit}</span>
                    </span>
                    <span className="text-sm text-[#8B4513]">
                      Target: {kpi.target}{kpi.unit}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        kpi.current >= kpi.target ? 'bg-gradient-to-r from-[#228B22] to-[#32CD32]' :
                        'bg-gradient-to-r from-[#8B4513] to-[#D2691E]'
                      }`}
                      style={{ width: `${(kpi.current / kpi.target) * 100}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Risk Management */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Matrix */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-[#2C1810]">Risk Assessment Matrix</h3>
            <AlertTriangle className="text-[#8B4513]" size={24} />
          </div>
          <div className="h-64">
            {renderRiskMatrix()}
          </div>
          <div className="grid grid-cols-4 gap-4 mt-6">
            {[
              { level: 'Critical', count: risks.filter(r => getRiskScore(r.probability, r.impact) >= 20).length, color: '#B22222' },
              { level: 'High', count: risks.filter(r => getRiskScore(r.probability, r.impact) >= 12 && getRiskScore(r.probability, r.impact) < 20).length, color: '#DAA520' },
              { level: 'Medium', count: risks.filter(r => getRiskScore(r.probability, r.impact) >= 6 && getRiskScore(r.probability, r.impact) < 12).length, color: '#F4A460' },
              { level: 'Low', count: risks.filter(r => getRiskScore(r.probability, r.impact) < 6).length, color: '#228B22' },
            ].map((level, idx) => (
              <div key={idx} className="text-center">
                <div className="text-2xl font-bold text-[#2C1810]">{level.count}</div>
                <div className="text-sm text-[#8B4513]">{level.level}</div>
                <div className="w-full h-1 mt-1 rounded-full" style={{ backgroundColor: level.color }}></div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Risk Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-[#2C1810]">Risk Status</h3>
            <PieChart className="text-[#8B4513]" size={24} />
          </div>
          <div className="space-y-4">
            {[
              { status: 'Identified', count: risks.filter(r => r.status === 'identified').length, color: '#B22222' },
              { status: 'Monitoring', count: risks.filter(r => r.status === 'monitoring').length, color: '#DAA520' },
              { status: 'Mitigated', count: risks.filter(r => r.status === 'mitigated').length, color: '#D2691E' },
              { status: 'Resolved', count: risks.filter(r => r.status === 'resolved').length, color: '#228B22' },
            ].map((item, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-sm text-[#2C1810]">{item.status}</span>
                  </div>
                  <span className="text-sm font-medium text-[#2C1810]">{item.count}</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full"
                    style={{ 
                      width: `${(item.count / risks.length) * 100}%`,
                      backgroundColor: item.color
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 p-4 bg-gradient-to-r from-[#8B4513]/10 to-[#D2691E]/10 rounded-xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#8B4513]">Total Risks</p>
                <p className="text-2xl font-bold text-[#2C1810]">{risks.length}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-[#8B4513]">Coverage</p>
                <p className="text-2xl font-bold text-[#2C1810]">
                  {Math.round((risks.filter(r => r.status === 'mitigated' || r.status === 'resolved').length / risks.length) * 100)}%
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Active Risks */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-[#2C1810]">Active Risks</h3>
          <Filter className="text-[#8B4513]" size={24} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#8B4513]/10">
                <th className="text-left py-3 px-4 text-[#8B4513] font-medium">Risk</th>
                <th className="text-left py-3 px-4 text-[#8B4513] font-medium">Category</th>
                <th className="text-left py-3 px-4 text-[#8B4513] font-medium">Score</th>
                <th className="text-left py-3 px-4 text-[#8B4513] font-medium">Status</th>
                <th className="text-left py-3 px-4 text-[#8B4513] font-medium">Owner</th>
                <th className="text-left py-3 px-4 text-[#8B4513] font-medium">Mitigation</th>
              </tr>
            </thead>
            <tbody>
              {risks.map((risk) => (
                <motion.tr
                  key={risk.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="border-b border-[#8B4513]/5 hover:bg-white/50"
                >
                  <td className="py-4 px-4">
                    <p className="font-medium text-[#2C1810]">{risk.name}</p>
                  </td>
                  <td className="py-4 px-4">
                    <span className="px-3 py-1 bg-[#FAEBD7] text-[#8B4513] rounded-lg text-sm">
                      {risk.category}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getRiskColor(getRiskScore(risk.probability, risk.impact))}`}>
                      P{risk.probability}×I{risk.impact} = {getRiskScore(risk.probability, risk.impact)}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getStatusColor(risk.status)}`}>
                      {risk.status}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-[#2C1810]">{risk.owner}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm text-[#8B4513]">{risk.mitigation}</span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default AnalyticsTab;