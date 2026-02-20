// @/pages/ProjectLeader/Dashboard/ResourcesTab/resourcesTab.tsx
import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Cpu, 
  Package, 
  DollarSign,
  TrendingUp,
  PieChart,
  Plus,
  Filter,
  Calendar,
  FileText,
  Upload,
  Download,
  Eye,
  Trash2,
  Save,
  X,
  FilePlus,
  Calculator,
  Receipt,
  BarChart3,
  Wallet,
  TrendingDown,
  Folder,
  ChevronRight,
  Search} from 'lucide-react';

interface Resource {
  id: string;
  name: string;
  type: 'human' | 'equipment' | 'software' | 'budget';
  category: string;
  allocated: number;
  total: number;
  unit: string;
  costPerUnit: number;
  status: 'available' | 'allocated' | 'low' | 'depleted';
  utilization: number;
}

interface Allocation {
  resourceId: string;
  project: string;
  allocated: number;
  startDate: string;
  deadline: string;
}

interface BudgetPlan {
  id: string;
  name: string;
  category: string;
  allocated: number;
  spent: number;
  remaining: number;
  status: 'on_track' | 'over_budget' | 'under_budget';
  lastUpdated: string;
}

interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  receipt?: File;
  status: 'pending' | 'approved' | 'rejected';
}

interface Document {
  id: string;
  name: string;
  type: 'contract' | 'invoice' | 'report' | 'proposal' | 'other';
  size: string;
  uploadedAt: string;
  uploadedBy: string;
  tags: string[];
  url?: string;
}

interface DocumentTemplate {
  id: string;
  name: string;
  type: 'contract' | 'invoice' | 'report' | 'proposal';
  description: string;
  icon: React.ReactNode;
  fields: TemplateField[];
}

interface TemplateField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'textarea' | 'select';
  required: boolean;
  options?: string[];
}

const ResourcesTab: React.FC = () => {
  // Load active tab from localStorage or default to 'overview'
  const [activeTab, setActiveTab] = useState<'overview' | 'budget' | 'documents'>(() => {
    const savedTab = localStorage.getItem('resources_active_tab');
    return (savedTab as 'overview' | 'budget' | 'documents') || 'overview';
  });

  // Save active tab to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('resources_active_tab', activeTab);
  }, [activeTab]);

  const [resources] = useState<Resource[]>([
    { id: '1', name: 'Senior Developers', type: 'human', category: 'Development', allocated: 8, total: 10, unit: 'persons', costPerUnit: 8000, status: 'available', utilization: 80 },
    { id: '2', name: 'AWS Credits', type: 'software', category: 'Infrastructure', allocated: 5000, total: 10000, unit: 'credits', costPerUnit: 1, status: 'low', utilization: 50 },
    { id: '3', name: 'Design Software', type: 'software', category: 'Design', allocated: 12, total: 15, unit: 'licenses', costPerUnit: 1200, status: 'allocated', utilization: 80 },
    { id: '4', name: 'Development Laptops', type: 'equipment', category: 'Hardware', allocated: 15, total: 20, unit: 'units', costPerUnit: 2000, status: 'available', utilization: 75 },
    { id: '5', name: 'Marketing Budget', type: 'budget', category: 'Marketing', allocated: 25000, total: 50000, unit: 'USD', costPerUnit: 1, status: 'available', utilization: 50 },
    { id: '6', name: 'Testing Devices', type: 'equipment', category: 'QA', allocated: 8, total: 10, unit: 'devices', costPerUnit: 800, status: 'allocated', utilization: 80 },
  ]);

  const [allocations] = useState<Allocation[]>([
    { resourceId: '1', project: 'API Project', allocated: 5, startDate: '2024-01-01', deadline: '2024-06-30' },
    { resourceId: '1', project: 'Mobile App', allocated: 3, startDate: '2024-01-15', deadline: '2024-03-31' },
    { resourceId: '5', project: 'Q1 Campaign', allocated: 25000, startDate: '2024-01-01', deadline: '2024-03-31' },
  ]);

  // Budget Planner State
  const [budgetPlans, setBudgetPlans] = useState<BudgetPlan[]>([
    { id: '1', name: 'Q1 Marketing Campaign', category: 'Marketing', allocated: 50000, spent: 32000, remaining: 18000, status: 'on_track', lastUpdated: '2024-02-01' },
    { id: '2', name: 'Development Team', category: 'Personnel', allocated: 120000, spent: 95000, remaining: 25000, status: 'under_budget', lastUpdated: '2024-02-01' },
    { id: '3', name: 'Infrastructure', category: 'IT', allocated: 30000, spent: 28000, remaining: 2000, status: 'over_budget', lastUpdated: '2024-02-01' },
    { id: '4', name: 'Office Supplies', category: 'Operations', allocated: 5000, spent: 4800, remaining: 200, status: 'over_budget', lastUpdated: '2024-02-01' },
  ]);

  // Expenses State
  const [expenses, setExpenses] = useState<Expense[]>([
    { id: '1', description: 'AWS Monthly Bill', amount: 1200, category: 'Infrastructure', date: '2024-02-01', status: 'approved' },
    { id: '2', description: 'Team Lunch', amount: 350, category: 'Team Building', date: '2024-02-01', status: 'pending' },
    { id: '3', description: 'Software Licenses', amount: 2400, category: 'Software', date: '2024-01-28', status: 'approved' },
    { id: '4', description: 'Office Rent', amount: 5000, category: 'Operations', date: '2024-02-01', status: 'approved' },
  ]);

  // Documents State
  const [documents, setDocuments] = useState<Document[]>([
    { id: '1', name: 'Q1 Budget Report.pdf', type: 'report', size: '2.4 MB', uploadedAt: '2024-02-01', uploadedBy: 'John Doe', tags: ['budget', 'quarterly'] },
    { id: '2', name: 'AWS Contract.docx', type: 'contract', size: '1.8 MB', uploadedAt: '2024-01-28', uploadedBy: 'Jane Smith', tags: ['contract', 'aws'] },
    { id: '3', name: 'Team Building Invoice.pdf', type: 'invoice', size: '850 KB', uploadedAt: '2024-01-25', uploadedBy: 'Mike Johnson', tags: ['invoice', 'expense'] },
    { id: '4', name: 'Product Roadmap.pptx', type: 'proposal', size: '5.2 MB', uploadedAt: '2024-01-20', uploadedBy: 'Sarah Wilson', tags: ['roadmap', 'planning'] },
  ]);

  // Document Templates
  const [documentTemplates] = useState<DocumentTemplate[]>([
    {
      id: '1',
      name: 'Employment Contract',
      type: 'contract',
      description: 'Standard employment agreement template',
      icon: <FileText className="text-[#8B4513]" size={32} />,
      fields: [
        { id: '1', label: 'Employee Name', type: 'text', required: true },
        { id: '2', label: 'Position', type: 'text', required: true },
        { id: '3', label: 'Start Date', type: 'date', required: true },
        { id: '4', label: 'Salary', type: 'number', required: true },
        { id: '5', label: 'Contract Duration', type: 'text', required: true },
        { id: '6', label: 'Terms and Conditions', type: 'textarea', required: true },
      ]
    },
    {
      id: '2',
      name: 'Service Agreement',
      type: 'contract',
      description: 'Client service agreement template',
      icon: <FileText className="text-[#D2691E]" size={32} />,
      fields: [
        { id: '1', label: 'Client Name', type: 'text', required: true },
        { id: '2', label: 'Service Description', type: 'textarea', required: true },
        { id: '3', label: 'Service Period', type: 'text', required: true },
        { id: '4', label: 'Payment Terms', type: 'select', required: true, options: ['Net 30', 'Net 60', 'Upfront'] },
        { id: '5', label: 'Total Amount', type: 'number', required: true },
      ]
    },
    {
      id: '3',
      name: 'Invoice Template',
      type: 'invoice',
      description: 'Professional invoice template',
      icon: <Receipt className="text-[#228B22]" size={32} />,
      fields: [
        { id: '1', label: 'Invoice Number', type: 'text', required: true },
        { id: '2', label: 'Client Details', type: 'textarea', required: true },
        { id: '3', label: 'Item Description', type: 'textarea', required: true },
        { id: '4', label: 'Quantity', type: 'number', required: true },
        { id: '5', label: 'Unit Price', type: 'number', required: true },
        { id: '6', label: 'Tax Rate', type: 'number', required: false },
        { id: '7', label: 'Due Date', type: 'date', required: true },
      ]
    },
    {
      id: '4',
      name: 'Project Report',
      type: 'report',
      description: 'Comprehensive project status report',
      icon: <BarChart3 className="text-[#DAA520]" size={32} />,
      fields: [
        { id: '1', label: 'Project Name', type: 'text', required: true },
        { id: '2', label: 'Reporting Period', type: 'text', required: true },
        { id: '3', label: 'Project Status', type: 'select', required: true, options: ['On Track', 'Delayed', 'Completed'] },
        { id: '4', label: 'Key Achievements', type: 'textarea', required: true },
        { id: '5', label: 'Challenges', type: 'textarea', required: false },
        { id: '6', label: 'Next Steps', type: 'textarea', required: true },
        { id: '7', label: 'Budget Status', type: 'text', required: true },
      ]
    },
    {
      id: '5',
      name: 'Budget Proposal',
      type: 'proposal',
      description: 'Detailed budget proposal template',
      icon: <Wallet className="text-[#8B4513]" size={32} />,
      fields: [
        { id: '1', label: 'Proposal Title', type: 'text', required: true },
        { id: '2', label: 'Department', type: 'text', required: true },
        { id: '3', label: 'Proposal Period', type: 'text', required: true },
        { id: '4', label: 'Total Amount Requested', type: 'number', required: true },
        { id: '5', label: 'Justification', type: 'textarea', required: true },
        { id: '6', label: 'Expected ROI', type: 'number', required: false },
        { id: '7', label: 'Implementation Timeline', type: 'textarea', required: true },
      ]
    },
    {
      id: '6',
      name: 'Meeting Minutes',
      type: 'report',
      description: 'Formal meeting minutes template',
      icon: <FileText className="text-[#D2691E]" size={32} />,
      fields: [
        { id: '1', label: 'Meeting Title', type: 'text', required: true },
        { id: '2', label: 'Date and Time', type: 'date', required: true },
        { id: '3', label: 'Attendees', type: 'textarea', required: true },
        { id: '4', label: 'Agenda Items', type: 'textarea', required: true },
        { id: '5', label: 'Decisions Made', type: 'textarea', required: true },
        { id: '6', label: 'Action Items', type: 'textarea', required: true },
        { id: '7', label: 'Next Meeting Date', type: 'date', required: false },
      ]
    },
  ]);

  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [showNewBudgetModal, setShowNewBudgetModal] = useState(false);
  const [showNewExpenseModal, setShowNewExpenseModal] = useState(false);
  const [showUploadDocumentModal, setShowUploadDocumentModal] = useState(false);
  const [showDocumentTemplateModal, setShowDocumentTemplateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<DocumentTemplate | null>(null);
  const [newBudget, setNewBudget] = useState({ name: '', category: '', allocated: 0 });
  const [newExpense, setNewExpense] = useState({ description: '', amount: 0, category: '', date: '' });
  const [documentFormData, setDocumentFormData] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter templates based on search query
  const filteredTemplates = documentTemplates.filter(template =>
    template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getTypeIcon = (type: Resource['type']): React.ReactNode => {
    switch (type) {
      case 'human': return <Users size={20} />;
      case 'equipment': return <Cpu size={20} />;
      case 'software': return <Package size={20} />;
      case 'budget': return <DollarSign size={20} />;
      default: return <Package size={20} />;
    }
  };

  const getTypeColor = (type: Resource['type']): string => {
    switch (type) {
      case 'human': return 'bg-[#8B4513]/20 text-[#8B4513]';
      case 'equipment': return 'bg-[#D2691E]/20 text-[#D2691E]';
      case 'software': return 'bg-[#228B22]/20 text-[#228B22]';
      case 'budget': return 'bg-[#DAA520]/20 text-[#8B4513]';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: Resource['status'] | BudgetPlan['status'] | Expense['status']): string => {
    if (status === 'available' || status === 'on_track' || status === 'approved') return 'bg-[#228B22]/20 text-[#228B22]';
    if (status === 'allocated' || status === 'under_budget' || status === 'pending') return 'bg-[#DAA520]/20 text-[#8B4513]';
    if (status === 'low' || status === 'over_budget' || status === 'rejected') return 'bg-[#B22222]/20 text-[#B22222]';
    if (status === 'depleted') return 'bg-[#B22222]/20 text-[#B22222]';
    return 'bg-gray-100 text-gray-800';
  };

  const calculateTotalCost = (): number => {
    return resources.reduce((sum, resource) => sum + (resource.total * resource.costPerUnit), 0);
  };

  const calculateAllocatedCost = (): number => {
    return resources.reduce((sum, resource) => sum + (resource.allocated * resource.costPerUnit), 0);
  };

  const calculateBudgetMetrics = () => {
    const totalAllocated = budgetPlans.reduce((sum, plan) => sum + plan.allocated, 0);
    const totalSpent = budgetPlans.reduce((sum, plan) => sum + plan.spent, 0);
    const totalRemaining = budgetPlans.reduce((sum, plan) => sum + plan.remaining, 0);
    const utilizationRate = totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0;
    
    return { totalAllocated, totalSpent, totalRemaining, utilizationRate };
  };

  const handleAddBudgetPlan = () => {
    if (newBudget.name && newBudget.category && newBudget.allocated > 0) {
      const newPlan: BudgetPlan = {
        id: Date.now().toString(),
        name: newBudget.name,
        category: newBudget.category,
        allocated: newBudget.allocated,
        spent: 0,
        remaining: newBudget.allocated,
        status: 'on_track',
        lastUpdated: new Date().toISOString().split('T')[0]
      };
      setBudgetPlans([...budgetPlans, newPlan]);
      setNewBudget({ name: '', category: '', allocated: 0 });
      setShowNewBudgetModal(false);
    }
  };

  const handleAddExpense = () => {
    if (newExpense.description && newExpense.amount > 0 && newExpense.category && newExpense.date) {
      const newExpenseItem: Expense = {
        id: Date.now().toString(),
        description: newExpense.description,
        amount: newExpense.amount,
        category: newExpense.category,
        date: newExpense.date,
        status: 'pending'
      };
      setExpenses([...expenses, newExpenseItem]);
      setNewExpense({ description: '', amount: 0, category: '', date: '' });
      setShowNewExpenseModal(false);
    }
  };

  const handleUploadDocument = (files: FileList | null) => {
    if (files) {
      const newDocs: Document[] = Array.from(files).map(file => ({
        id: Date.now().toString() + Math.random(),
        name: file.name,
        type: 'other',
        size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
        uploadedAt: new Date().toISOString().split('T')[0],
        uploadedBy: 'Current User',
        tags: ['uploaded'],
        url: URL.createObjectURL(file)
      }));
      setDocuments([...documents, ...newDocs]);
      setShowUploadDocumentModal(false);
    }
  };

  const handleCreateDocument = (template: DocumentTemplate) => {
    setSelectedTemplate(template);
    setDocumentFormData({});
    setShowDocumentTemplateModal(false);
  };

  const handleSaveDocument = () => {
    if (!selectedTemplate) return;

    const newDoc: Document = {
      id: Date.now().toString(),
      name: `${selectedTemplate.name} - ${new Date().toLocaleDateString()}.docx`,
      type: selectedTemplate.type,
      size: '0 KB',
      uploadedAt: new Date().toISOString().split('T')[0],
      uploadedBy: 'Current User',
      tags: [selectedTemplate.type, 'template', 'filled']
    };

    setDocuments([...documents, newDoc]);
    setSelectedTemplate(null);
    setDocumentFormData({});
  };

  const handleDeleteDocument = (id: string) => {
    setDocuments(documents.filter(doc => doc.id !== id));
  };

  const handleInputChange = (fieldId: string, value: string) => {
    setDocumentFormData(prev => ({
      ...prev,
      [fieldId]: value
    }));
  };

  const renderPieChart = () => {
    const data = [
      { type: 'human', value: resources.filter(r => r.type === 'human').reduce((sum, r) => sum + r.costPerUnit * r.total, 0) },
      { type: 'equipment', value: resources.filter(r => r.type === 'equipment').reduce((sum, r) => sum + r.costPerUnit * r.total, 0) },
      { type: 'software', value: resources.filter(r => r.type === 'software').reduce((sum, r) => sum + r.costPerUnit * r.total, 0) },
      { type: 'budget', value: resources.filter(r => r.type === 'budget').reduce((sum, r) => sum + r.costPerUnit * r.total, 0) },
    ];

    const total = data.reduce((sum, item) => sum + item.value, 0);
    let cumulativeAngle = 0;

    return (
      <div className="relative w-48 h-48">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {data.map((item, idx) => {
            const percentage = (item.value / total) * 100;
            const angle = (percentage / 100) * 360;
            const colors = ['#8B4513', '#D2691E', '#228B22', '#DAA520'];
            
            const largeArcFlag = angle > 180 ? 1 : 0;
            const x1 = 50 + 40 * Math.cos(cumulativeAngle * Math.PI / 180);
            const y1 = 50 + 40 * Math.sin(cumulativeAngle * Math.PI / 180);
            cumulativeAngle += angle;
            const x2 = 50 + 40 * Math.cos(cumulativeAngle * Math.PI / 180);
            const y2 = 50 + 40 * Math.sin(cumulativeAngle * Math.PI / 180);

            return (
              <path
                key={idx}
                d={`M50,50 L${x1},${y1} A40,40 0 ${largeArcFlag},1 ${x2},${y2} Z`}
                fill={colors[idx % colors.length]}
                opacity="0.8"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl font-bold text-[#2C1810]">{Math.round((calculateAllocatedCost() / calculateTotalCost()) * 100)}%</div>
            <div className="text-sm text-[#8B4513]">Utilized</div>
          </div>
        </div>
      </div>
    );
  };

  const renderBudgetTab = () => {
    const metrics = calculateBudgetMetrics();

    return (
      <div className="space-y-6">
        {/* Budget Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Budget', value: `$${metrics.totalAllocated.toLocaleString()}`, icon: <Wallet size={20} />, color: 'from-[#8B4513] to-[#A0522D]' },
            { label: 'Total Spent', value: `$${metrics.totalSpent.toLocaleString()}`, icon: <TrendingDown size={20} />, color: 'from-[#B22222] to-[#DC143C]' },
            { label: 'Remaining', value: `$${metrics.totalRemaining.toLocaleString()}`, icon: <DollarSign size={20} />, color: 'from-[#228B22] to-[#32CD32]' },
            { label: 'Utilization Rate', value: `${metrics.utilizationRate.toFixed(1)}%`, icon: <BarChart3 size={20} />, color: 'from-[#DAA520] to-[#FFD700]' }
          ].map((metric, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white/80 p-4 rounded-xl backdrop-blur-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#8B4513]">{metric.label}</p>
                  <p className="text-2xl font-bold text-[#2C1810]">{metric.value}</p>
                </div>
                <div className={`p-2 rounded-lg bg-gradient-to-br ${metric.color}`}>
                  <div className="text-white">{metric.icon}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Budget Plans */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-[#2C1810]">Budget Plans</h3>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowNewBudgetModal(true)}
                className="px-4 py-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl font-medium"
              >
                <Plus size={20} className="inline mr-2" />
                New Plan
              </motion.button>
            </div>
            <div className="space-y-4">
              {budgetPlans.map((plan) => (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-white/50 rounded-xl"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-bold text-[#2C1810]">{plan.name}</h4>
                      <p className="text-sm text-[#8B4513]">{plan.category}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getStatusColor(plan.status)}`}>
                      {plan.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-[#8B4513]">Spent / Allocated</span>
                      <span className="font-medium">${plan.spent.toLocaleString()} / ${plan.allocated.toLocaleString()}</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(plan.spent / plan.allocated) * 100}%` }}
                        className={`h-full rounded-full ${
                          plan.status === 'over_budget' ? 'bg-[#B22222]' :
                          plan.status === 'under_budget' ? 'bg-[#DAA520]' :
                          'bg-[#228B22]'
                        }`}
                      />
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#228B22] font-medium">Remaining: ${plan.remaining.toLocaleString()}</span>
                      <span className="text-[#8B4513]">Last updated: {plan.lastUpdated}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Expenses */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-[#2C1810]">Recent Expenses</h3>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowNewExpenseModal(true)}
                className="px-4 py-2 bg-gradient-to-r from-[#228B22] to-[#32CD32] text-white rounded-xl font-medium"
              >
                <Plus size={20} className="inline mr-2" />
                Add Expense
              </motion.button>
            </div>
            <div className="space-y-4">
              {expenses.map((expense) => (
                <motion.div
                  key={expense.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-white/50 rounded-xl"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-bold text-[#2C1810]">{expense.description}</h4>
                      <p className="text-sm text-[#8B4513]">{expense.category} • {expense.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-[#2C1810]">${expense.amount.toLocaleString()}</p>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(expense.status)}`}>
                        {expense.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2">
                    <button className="p-1 hover:bg-gray-100 rounded">
                      <Eye size={16} className="text-[#8B4513]" />
                    </button>
                    <button className="p-1 hover:bg-gray-100 rounded">
                      <Receipt size={16} className="text-[#228B22]" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    );
  };

  const renderDocumentsTab = () => {
    return (
      <div className="space-y-6">
        {/* Document Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create Document */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <FilePlus className="text-[#8B4513]" size={24} />
              <h3 className="text-xl font-bold text-[#2C1810]">Create Document</h3>
            </div>
            <div className="space-y-6">
              <p className="text-[#8B4513]">Choose from our professional templates or upload your own documents.</p>
              <div className="flex flex-col gap-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowDocumentTemplateModal(true)}
                  className="px-6 py-4 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl font-medium text-center"
                >
                  <FilePlus className="inline mr-3" size={24} />
                  Browse Templates
                </motion.button>
                <div className="text-center text-sm text-[#8B4513]">
                  or
                </div>
                <div 
                  className="border-2 border-dashed border-[#8B4513]/30 rounded-2xl p-6 text-center hover:border-[#8B4513]/50 cursor-pointer transition-colors"
                  onClick={() => setShowUploadDocumentModal(true)}
                >
                  <Upload className="mx-auto mb-3 text-[#8B4513]" size={32} />
                  <p className="text-[#2C1810] font-medium mb-1">Upload Documents</p>
                  <p className="text-sm text-[#8B4513]">Drag & drop or browse files</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <Folder className="text-[#8B4513]" size={24} />
              <h3 className="text-xl font-bold text-[#2C1810]">Document Stats</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Total Documents', value: documents.length, color: 'from-[#8B4513] to-[#A0522D]' },
                { label: 'Contracts', value: documents.filter(d => d.type === 'contract').length, color: 'from-[#D2691E] to-[#F4A460]' },
                { label: 'Reports', value: documents.filter(d => d.type === 'report').length, color: 'from-[#228B22] to-[#32CD32]' },
                { label: 'Templates Used', value: documentTemplates.length, color: 'from-[#DAA520] to-[#FFD700]' },
              ].map((stat, idx) => (
                <div key={idx} className="bg-white/60 p-4 rounded-xl">
                  <p className="text-sm text-[#8B4513]">{stat.label}</p>
                  <p className="text-2xl font-bold text-[#2C1810]">{stat.value}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-6 border-t border-[#8B4513]/10">
              <p className="text-sm text-[#8B4513] mb-2">Storage Usage</p>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '65%' }}
                  className="h-full bg-gradient-to-r from-[#8B4513] to-[#D2691E] rounded-full"
                />
              </div>
              <div className="flex justify-between text-sm text-[#8B4513] mt-2">
                <span>2.1 GB used</span>
                <span>3.2 GB total</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Document List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Folder className="text-[#8B4513]" size={24} />
              <h3 className="text-xl font-bold text-[#2C1810]">Document Vault</h3>
              <span className="px-3 py-1 bg-[#8B4513]/10 text-[#8B4513] rounded-full text-sm">
                {documents.length} documents
              </span>
            </div>
            <div className="flex gap-2">
              <button className="p-2 hover:bg-gray-100 rounded-lg">
                <Filter size={20} className="text-[#8B4513]" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg">
                <Download size={20} className="text-[#8B4513]" />
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#8B4513]/10">
                  <th className="text-left py-3 px-4 text-[#8B4513] font-medium">Document Name</th>
                  <th className="text-left py-3 px-4 text-[#8B4513] font-medium">Type</th>
                  <th className="text-left py-3 px-4 text-[#8B4513] font-medium">Size</th>
                  <th className="text-left py-3 px-4 text-[#8B4513] font-medium">Uploaded</th>
                  <th className="text-left py-3 px-4 text-[#8B4513] font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <motion.tr
                    key={doc.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border-b border-[#8B4513]/5 hover:bg-white/50"
                  >
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-[#8B4513]/10 rounded-lg">
                          <FileText size={20} className="text-[#8B4513]" />
                        </div>
                        <div>
                          <p className="font-medium text-[#2C1810]">{doc.name}</p>
                          <p className="text-sm text-[#8B4513]">by {doc.uploadedBy}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-lg text-sm font-medium capitalize">
                        {doc.type}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-[#2C1810]">{doc.size}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-[#8B4513]">{doc.uploadedAt}</span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex gap-2">
                        <button className="p-2 hover:bg-gray-100 rounded-lg">
                          <Eye size={18} className="text-[#228B22]" />
                        </button>
                        <button className="p-2 hover:bg-gray-100 rounded-lg">
                          <Download size={18} className="text-[#8B4513]" />
                        </button>
                        <button 
                          className="p-2 hover:bg-gray-100 rounded-lg"
                          onClick={() => handleDeleteDocument(doc.id)}
                        >
                          <Trash2 size={18} className="text-[#B22222]" />
                        </button>
                      </div>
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

  const renderDocumentTemplateModal = () => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden"
      >
        <div className="flex justify-between items-center p-6 border-b border-[#8B4513]/10">
          <div>
            <h3 className="text-2xl font-bold text-[#2C1810]">Document Templates</h3>
            <p className="text-[#8B4513]">Choose a template to get started</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#8B4513]" size={20} />
              <input
                type="text"
                placeholder="Search templates..."
                className="pl-10 pr-4 py-2 bg-white/60 border border-[#8B4513]/20 rounded-xl focus:outline-none focus:border-[#8B4513] w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button 
              onClick={() => setShowDocumentTemplateModal(false)}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <X className="text-[#8B4513]" size={24} />
            </button>
          </div>
        </div>
        
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map((template) => (
              <motion.div
                key={template.id}
                whileHover={{ scale: 1.02, y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleCreateDocument(template)}
                className="bg-white/60 border border-[#8B4513]/10 rounded-2xl p-6 cursor-pointer hover:border-[#8B4513]/30 transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-[#8B4513]/10 to-[#D2691E]/10">
                    {template.icon}
                  </div>
                  <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium capitalize">
                    {template.type}
                  </span>
                </div>
                <h4 className="text-lg font-bold text-[#2C1810] mb-2 group-hover:text-[#8B4513] transition-colors">
                  {template.name}
                </h4>
                <p className="text-[#8B4513] text-sm mb-4">
                  {template.description}
                </p>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs text-gray-500">
                    {template.fields.length} fields
                  </span>
                  <ChevronRight className="text-[#8B4513] group-hover:translate-x-1 transition-transform" size={20} />
                </div>
              </motion.div>
            ))}
          </div>
          
          {filteredTemplates.length === 0 && (
            <div className="text-center py-12">
              <FileText className="mx-auto mb-4 text-[#8B4513]/50" size={64} />
              <p className="text-[#2C1810] font-medium">No templates found</p>
              <p className="text-[#8B4513]">Try a different search term</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );

  const renderDocumentForm = () => {
    if (!selectedTemplate) return null;

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
        >
          <div className="flex justify-between items-center p-6 border-b border-[#8B4513]/10">
            <div>
              <h3 className="text-2xl font-bold text-[#2C1810]">Create {selectedTemplate.name}</h3>
              <p className="text-[#8B4513]">Fill in the details below</p>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setSelectedTemplate(null)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="text-[#8B4513]" size={24} />
              </button>
            </div>
          </div>
          
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {selectedTemplate.fields.map((field) => (
                <div key={field.id} className="space-y-2">
                  <label className="block text-sm font-medium text-[#8B4513]">
                    {field.label}
                    {field.required && <span className="text-[#B22222] ml-1">*</span>}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea
                      className="w-full px-4 py-2 bg-white/60 border border-[#8B4513]/20 rounded-xl focus:outline-none focus:border-[#8B4513] min-h-[100px]"
                      value={documentFormData[field.id] || ''}
                      onChange={(e) => handleInputChange(field.id, e.target.value)}
                      required={field.required}
                    />
                  ) : field.type === 'select' ? (
                    <select
                      className="w-full px-4 py-2 bg-white/60 border border-[#8B4513]/20 rounded-xl focus:outline-none focus:border-[#8B4513]"
                      value={documentFormData[field.id] || ''}
                      onChange={(e) => handleInputChange(field.id, e.target.value)}
                      required={field.required}
                    >
                      <option value="">Select {field.label}</option>
                      {field.options?.map((option, idx) => (
                        <option key={idx} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type}
                      className="w-full px-4 py-2 bg-white/60 border border-[#8B4513]/20 rounded-xl focus:outline-none focus:border-[#8B4513]"
                      value={documentFormData[field.id] || ''}
                      onChange={(e) => handleInputChange(field.id, e.target.value)}
                      required={field.required}
                    />
                  )}
                </div>
              ))}
            </div>
            
            <div className="flex gap-4 mt-8 pt-6 border-t border-[#8B4513]/10">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSaveDocument}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl font-medium"
              >
                <Save className="inline mr-2" size={20} />
                Save Document
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedTemplate(null)}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-800 rounded-xl font-medium"
              >
                Cancel
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  };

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
            <h2 className="text-2xl font-bold text-[#2C1810]">Resource Management</h2>
            <p className="text-[#8B4513]">Monitor and allocate project resources efficiently</p>
          </div>
          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-6 py-3 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl font-medium"
            >
              <Plus size={20} className="inline mr-2" />
              Add Resource
            </motion.button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { id: 'overview', label: 'Overview', icon: <PieChart size={18} /> },
            { id: 'budget', label: 'Budget Planner', icon: <Calculator size={18} /> },
            { id: 'documents', label: 'Documents Vault', icon: <Folder size={18} /> }
          ].map((tab) => (
            <motion.button
              key={tab.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-6 py-3 rounded-xl font-medium flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white'
                  : 'bg-white/60 text-[#2C1810] hover:bg-white/80'
              }`}
            >
              {tab.icon}
              {tab.label}
            </motion.button>
          ))}
        </div>

        {/* Metrics - Only show for overview tab */}
        {activeTab === 'overview' && (
          <>
            {/* Filters */}
            <div className="flex flex-wrap gap-2 mb-6">
              {['all', 'human', 'equipment', 'software', 'budget'].map((filter) => (
                <motion.button
                  key={filter}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-4 py-2 rounded-xl font-medium capitalize ${
                    activeFilter === filter
                      ? 'bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white'
                      : 'bg-white/60 text-[#2C1810] hover:bg-white/80'
                  }`}
                >
                  {filter === 'all' ? 'All Resources' : filter}
                </motion.button>
              ))}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {[
                { label: 'Total Resources', value: resources.length, icon: <Package size={20} />, color: 'from-[#8B4513] to-[#A0522D]' },
                { label: 'Total Budget', value: `$${calculateTotalCost().toLocaleString()}`, icon: <DollarSign size={20} />, color: 'from-[#228B22] to-[#32CD32]' },
                { label: 'Allocated Budget', value: `$${calculateAllocatedCost().toLocaleString()}`, icon: <TrendingUp size={20} />, color: 'from-[#D2691E] to-[#F4A460]' },
                { label: 'Utilization Rate', value: `${Math.round((calculateAllocatedCost() / calculateTotalCost()) * 100)}%`, icon: <PieChart size={20} />, color: 'from-[#DAA520] to-[#FFD700]' }
              ].map((metric, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white/50 p-4 rounded-xl backdrop-blur-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-[#8B4513]">{metric.label}</p>
                      <p className="text-2xl font-bold text-[#2C1810]">{metric.value}</p>
                    </div>
                    <div className={`p-2 rounded-lg bg-gradient-to-br ${metric.color}`}>
                      <div className="text-white">{metric.icon}</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </motion.div>

      {/* Content based on active tab */}
      {activeTab === 'overview' ? (
        <>
          {/* Resource Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Pie Chart */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-1 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-[#2C1810]">Resource Distribution</h3>
                <PieChart className="text-[#8B4513]" size={24} />
              </div>
              <div className="flex justify-center">
                {renderPieChart()}
              </div>
              <div className="grid grid-cols-2 gap-3 mt-6">
                {[
                  { type: 'human', color: '#8B4513', count: resources.filter(r => r.type === 'human').length },
                  { type: 'equipment', color: '#D2691E', count: resources.filter(r => r.type === 'equipment').length },
                  { type: 'software', color: '#228B22', count: resources.filter(r => r.type === 'software').length },
                  { type: 'budget', color: '#DAA520', count: resources.filter(r => r.type === 'budget').length },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-[#2C1810] capitalize">{item.type}</span>
                    <span className="text-sm text-[#8B4513] ml-auto">{item.count}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Resource List */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-2 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-[#2C1810]">Resource Details</h3>
                <Filter className="text-[#8B4513]" size={24} />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#8B4513]/10">
                      <th className="text-left py-3 px-4 text-[#8B4513] font-medium">Resource</th>
                      <th className="text-left py-3 px-4 text-[#8B4513] font-medium">Type</th>
                      <th className="text-left py-3 px-4 text-[#8B4513] font-medium">Allocation</th>
                      <th className="text-left py-3 px-4 text-[#8B4513] font-medium">Status</th>
                      <th className="text-left py-3 px-4 text-[#8B4513] font-medium">Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resources
                      .filter(resource => activeFilter === 'all' || resource.type === activeFilter)
                      .map((resource) => (
                        <motion.tr
                          key={resource.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="border-b border-[#8B4513]/5 hover:bg-white/50"
                        >
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg ${getTypeColor(resource.type)}`}>
                                {getTypeIcon(resource.type)}
                              </div>
                              <div>
                                <p className="font-medium text-[#2C1810]">{resource.name}</p>
                                <p className="text-sm text-[#8B4513]">{resource.category}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className={`px-3 py-1 rounded-lg text-sm font-medium capitalize ${getTypeColor(resource.type)}`}>
                              {resource.type}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="space-y-1">
                              <div className="flex justify-between text-sm">
                                <span className="text-[#8B4513]">Allocated</span>
                                <span className="font-medium">{resource.allocated}/{resource.total}</span>
                              </div>
                              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${resource.utilization}%` }}
                                  className={`h-full rounded-full ${
                                    resource.utilization >= 80 ? 'bg-[#B22222]' :
                                    resource.utilization >= 50 ? 'bg-[#DAA520]' :
                                    'bg-[#228B22]'
                                  }`}
                                />
                              </div>
                              <div className="text-right">
                                <span className="text-xs font-medium text-[#8B4513]">
                                  {resource.utilization}%
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getStatusColor(resource.status)}`}>
                              {resource.status}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <div>
                              <p className="font-medium text-[#2C1810]">
                                ${(resource.allocated * resource.costPerUnit).toLocaleString()}
                              </p>
                              <p className="text-sm text-[#8B4513]">
                                of ${(resource.total * resource.costPerUnit).toLocaleString()}
                              </p>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>

          {/* Allocation Timeline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-[#2C1810]">Allocation Timeline</h3>
              <Calendar className="text-[#8B4513]" size={24} />
            </div>
            <div className="overflow-x-auto">
              <div className="min-w-[800px]">
                <div className="relative h-32">
                  <div className="absolute inset-0 grid grid-cols-12 gap-px">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div key={i} className="h-full border-r border-[#8B4513]/10">
                        <div className="text-xs text-[#8B4513] mt-2 text-center">
                          {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i]}
                        </div>
                      </div>
                    ))}
                  </div>
                  {allocations.map((allocation, idx) => {
                    const resource = resources.find(r => r.id === allocation.resourceId);
                    if (!resource) return null;
                    
                    const startMonth = new Date(allocation.startDate).getMonth();
                    const endMonth = new Date(allocation.deadline).getMonth();
                    const width = ((endMonth - startMonth + 1) / 12) * 100;
                    
                    return (
                      <motion.div
                        key={idx}
                        initial={{ width: 0 }}
                        animate={{ width: `${width}%` }}
                        className="absolute h-8 rounded-lg shadow-md"
                        style={{
                          left: `${(startMonth / 12) * 100}%`,
                          background: `linear-gradient(90deg, ${getTypeColor(resource.type).split(' ')[0]?.replace('bg-', '#') || '#8B4513'}80, ${getTypeColor(resource.type).split(' ')[0]?.replace('bg-', '#') || '#8B4513'}dd)`,
                          top: `${idx * 32 + 40}px`
                        }}
                      >
                        <div className="absolute inset-0 flex items-center px-3">
                          <span className="text-white text-sm font-medium truncate">
                            {resource.name} - {allocation.project}
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Utilization Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { 
                title: 'Human Resources', 
                value: '82%', 
                trend: '+5%', 
                data: [65, 70, 75, 78, 80, 82],
                color: 'from-[#8B4513] to-[#A0522D]'
              },
              { 
                title: 'Equipment', 
                value: '75%', 
                trend: '+2%', 
                data: [60, 65, 68, 70, 72, 75],
                color: 'from-[#D2691E] to-[#F4A460]'
              },
              { 
                title: 'Budget', 
                value: '68%', 
                trend: '+8%', 
                data: [45, 50, 55, 60, 65, 68],
                color: 'from-[#228B22] to-[#32CD32]'
              }
            ].map((metric, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-sm text-[#8B4513]">{metric.title}</p>
                    <p className="text-2xl font-bold text-[#2C1810] mt-2">{metric.value}</p>
                  </div>
                  <span className="text-sm text-[#228B22] font-medium">{metric.trend}</span>
                </div>
                <div className="h-24">
                  <div className="relative h-full">
                    <div className="absolute inset-0 flex items-end gap-1">
                      {metric.data.map((value, dataIdx) => (
                        <motion.div
                          key={dataIdx}
                          initial={{ height: 0 }}
                          animate={{ height: `${value}%` }}
                          transition={{ delay: dataIdx * 0.1 }}
                          className={`flex-1 rounded-t-lg bg-gradient-to-t ${metric.color}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex justify-center mt-4">
                  <span className="text-sm text-[#8B4513]">Last 6 months trend</span>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      ) : activeTab === 'budget' ? (
        renderBudgetTab()
      ) : (
        renderDocumentsTab()
      )}

      {/* Modals */}
      {showNewBudgetModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-6 w-full max-w-md"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-[#2C1810]">Create Budget Plan</h3>
              <button onClick={() => setShowNewBudgetModal(false)}>
                <X className="text-[#8B4513]" size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#8B4513] mb-2">Plan Name</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 bg-white/60 border border-[#8B4513]/20 rounded-xl focus:outline-none focus:border-[#8B4513]"
                  value={newBudget.name}
                  onChange={(e) => setNewBudget({ ...newBudget, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#8B4513] mb-2">Category</label>
                <select
                  className="w-full px-4 py-2 bg-white/60 border border-[#8B4513]/20 rounded-xl focus:outline-none focus:border-[#8B4513]"
                  value={newBudget.category}
                  onChange={(e) => setNewBudget({ ...newBudget, category: e.target.value })}
                >
                  <option value="">Select Category</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Development">Development</option>
                  <option value="Operations">Operations</option>
                  <option value="Infrastructure">Infrastructure</option>
                  <option value="Personnel">Personnel</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#8B4513] mb-2">Allocated Amount ($)</label>
                <input
                  type="number"
                  className="w-full px-4 py-2 bg-white/60 border border-[#8B4513]/20 rounded-xl focus:outline-none focus:border-[#8B4513]"
                  value={newBudget.allocated}
                  onChange={(e) => setNewBudget({ ...newBudget, allocated: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleAddBudgetPlan}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl font-medium"
                >
                  <Save size={20} className="inline mr-2" />
                  Save Plan
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowNewBudgetModal(false)}
                  className="flex-1 px-6 py-3 bg-gray-100 text-gray-800 rounded-xl font-medium"
                >
                  Cancel
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {showNewExpenseModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-6 w-full max-w-md"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-[#2C1810]">Add New Expense</h3>
              <button onClick={() => setShowNewExpenseModal(false)}>
                <X className="text-[#8B4513]" size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#8B4513] mb-2">Description</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 bg-white/60 border border-[#8B4513]/20 rounded-xl focus:outline-none focus:border-[#8B4513]"
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#8B4513] mb-2">Amount ($)</label>
                <input
                  type="number"
                  className="w-full px-4 py-2 bg-white/60 border border-[#8B4513]/20 rounded-xl focus:outline-none focus:border-[#8B4513]"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({ ...newExpense, amount: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#8B4513] mb-2">Category</label>
                <select
                  className="w-full px-4 py-2 bg-white/60 border border-[#8B4513]/20 rounded-xl focus:outline-none focus:border-[#8B4513]"
                  value={newExpense.category}
                  onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                >
                  <option value="">Select Category</option>
                  <option value="Infrastructure">Infrastructure</option>
                  <option value="Software">Software</option>
                  <option value="Team Building">Team Building</option>
                  <option value="Operations">Operations</option>
                  <option value="Marketing">Marketing</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#8B4513] mb-2">Date</label>
                <input
                  type="date"
                  className="w-full px-4 py-2 bg-white/60 border border-[#8B4513]/20 rounded-xl focus:outline-none focus:border-[#8B4513]"
                  value={newExpense.date}
                  onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleAddExpense}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-[#228B22] to-[#32CD32] text-white rounded-xl font-medium"
                >
                  <Save size={20} className="inline mr-2" />
                  Save Expense
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowNewExpenseModal(false)}
                  className="flex-1 px-6 py-3 bg-gray-100 text-gray-800 rounded-xl font-medium"
                >
                  Cancel
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {showUploadDocumentModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-6 w-full max-w-md"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-[#2C1810]">Upload Documents</h3>
              <button onClick={() => setShowUploadDocumentModal(false)}>
                <X className="text-[#8B4513]" size={24} />
              </button>
            </div>
            <div 
              className="border-2 border-dashed border-[#8B4513]/30 rounded-2xl p-8 text-center hover:border-[#8B4513]/50 cursor-pointer transition-colors mb-4"
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                multiple
                onChange={(e) => handleUploadDocument(e.target.files)}
              />
              <Upload className="mx-auto mb-4 text-[#8B4513]" size={48} />
              <p className="text-[#2C1810] font-medium mb-2">Click to select files</p>
              <p className="text-sm text-[#8B4513] mb-4">or drag and drop here</p>
              <p className="text-xs text-gray-500">Supports PDF, DOCX, PPTX, XLSX up to 50MB</p>
            </div>
            <div className="flex gap-3 pt-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowUploadDocumentModal(false)}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-xl font-medium"
              >
                Done
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowUploadDocumentModal(false)}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-800 rounded-xl font-medium"
              >
                Cancel
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Document Template Modal */}
      {showDocumentTemplateModal && renderDocumentTemplateModal()}

      {/* Document Form Modal */}
      {selectedTemplate && renderDocumentForm()}
    </div>
  );
};

export default ResourcesTab;