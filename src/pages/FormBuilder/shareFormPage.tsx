// @/pages/FormBuilder/shareFormPage.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Share2, Users, User, Mail, Search, Copy, 
  Globe, Link, ArrowLeft, UserCheck, Loader2
} from 'lucide-react';
import { colors, Form, TeamMember } from '@/pages/FormBuilder/types';

const ShareFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { formId } = useParams(); // Removed projectId from params
  
  const [form, setForm] = useState<Form | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'members' | 'link'>('members');

  // Fetch form and team members
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Mock API calls
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Mock form data - updated to use projectIds array
        const mockForm: Form = {
          id: formId || '1',
          title: 'Project Feedback Form',
          description: 'Help us improve our project delivery',
          questions: [],
          createdAt: '2024-01-15',
          updatedAt: '2024-01-15',
          createdBy: 'user1',
          createdByName: 'John Doe',
          projectIds: ['proj1', 'proj2'], // Using projectIds array instead of single projectId
          settings: {
            collectEmail: true,
            limitOneResponse: false,
            allowEdit: true,
            showProgressBar: true,
            confirmationMessage: 'Thank you for your feedback!',
            requiresLogin: false
          },
          status: 'published',
          shareableLink: 'https://forms.example.com/form/123',
          responseCount: 45,
          sharedWith: ['1', '3']
        };
        
        // Mock team members
        const mockMembers: TeamMember[] = [
          {
            id: '1',
            name: 'John Doe',
            email: 'john@example.com',
            role: 'Project Manager',
          },
          {
            id: '2',
            name: 'Jane Smith',
            email: 'jane@example.com',
            role: 'Developer',
          },
          {
            id: '3',
            name: 'Bob Johnson',
            email: 'bob@example.com',
            role: 'Designer',
          },
          {
            id: '4',
            name: 'Alice Brown',
            email: 'alice@example.com',
            role: 'QA Engineer',
          }
        ];
        
        setForm(mockForm);
        setTeamMembers(mockMembers);
        setSelectedMembers(mockForm.sharedWith || []);
      } catch (error) {
        console.error('Failed to fetch data:', error);
        toast.error('Failed to load data');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [formId]); // Removed projectId dependency

  const filteredMembers = useMemo(() => {
    return teamMembers.filter(member => 
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.role.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [teamMembers, searchQuery]);

  const handleToggleMember = (memberId: string) => {
    setSelectedMembers(prev => 
      prev.includes(memberId) 
        ? prev.filter(id => id !== memberId) 
        : [...prev, memberId]
    );
  };

  const handleSelectAll = () => {
    if (selectedMembers.length === filteredMembers.length) {
      setSelectedMembers([]);
    } else {
      setSelectedMembers(filteredMembers.map(member => member.id));
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // API call to save sharing settings
      await new Promise(resolve => setTimeout(resolve, 500));
      toast.success('Form sharing updated successfully!');
      navigate('/forms'); // Navigate to Form Builder home page
    } catch (error) {
      console.error('Failed to update sharing:', error);
      toast.error('Failed to update sharing');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyLink = () => {
    if (form?.shareableLink) {
      navigator.clipboard.writeText(form.shareableLink);
      toast.success('Link copied to clipboard!');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background }}>
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="w-10 h-10 mx-auto mb-4 rounded-full border-2 border-t-transparent"
            style={{ borderColor: `${colors.primary}40`, borderTopColor: colors.primary }}
          />
          <p className="text-sm" style={{ color: colors.textSecondary }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background }}>
        <div className="text-center">
          <p className="text-sm" style={{ color: colors.textSecondary }}>Form not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
      {/* Header */}
      <div className="sticky top-0 z-10" style={{ backgroundColor: colors.surface, borderBottom: `1px solid ${colors.border}` }}>
        <div className="max-w-3xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: colors.background }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/forms')} // Navigate to Form Builder home
                className="p-2 rounded-lg transition-all"
                style={{ border: `1px solid ${colors.border}`, color: colors.textSecondary }}
              >
                <ArrowLeft size={18} />
              </motion.button>
              
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
                >
                  <Share2 size={20} color={colors.primary} />
                </div>
                <div>
                  <h1 className="text-xl font-semibold tracking-tight" style={{ color: colors.textPrimary }}>
                    Share Form
                  </h1>
                  <p className="text-xs mt-1 truncate max-w-md" style={{ color: colors.textSecondary }}>
                    {form.title}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-3xl mx-auto px-6 py-8">
        <div 
          className="rounded-xl overflow-hidden"
          style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
        >
          {/* Tabs */}
          <div className="p-6 border-b" style={{ borderColor: colors.divider }}>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('members')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all`}
                style={{
                  backgroundColor: activeTab === 'members' ? colors.primary : colors.background,
                  color: activeTab === 'members' ? 'white' : colors.textSecondary
                }}
              >
                Share with Team
              </button>
              <button
                onClick={() => setActiveTab('link')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all`}
                style={{
                  backgroundColor: activeTab === 'link' ? colors.primary : colors.background,
                  color: activeTab === 'link' ? 'white' : colors.textSecondary
                }}
              >
                Shareable Link
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'members' ? (
              <>
                {/* Search and Select All */}
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="relative flex-1">
                      <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2" color={colors.textTertiary} />
                      <input
                        type="text"
                        placeholder="Search team members..."
                        className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg outline-none transition-all"
                        style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textPrimary }}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleSelectAll}
                      className="px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap"
                      style={{ 
                        backgroundColor: selectedMembers.length === filteredMembers.length && filteredMembers.length > 0 ? colors.background : colors.primary,
                        border: `1px solid ${colors.border}`,
                        color: selectedMembers.length === filteredMembers.length && filteredMembers.length > 0 ? colors.textSecondary : 'white',
                      }}
                    >
                      {selectedMembers.length === filteredMembers.length && filteredMembers.length > 0 ? 'Deselect All' : 'Select All'}
                    </motion.button>
                  </div>

                  <div className="flex items-center gap-2">
                    <Users size={14} color={colors.textTertiary} />
                    <span className="text-sm" style={{ color: colors.textSecondary }}>
                      {selectedMembers.length} of {filteredMembers.length} members selected
                    </span>
                  </div>
                </div>

                {/* Members List */}
                <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                  {filteredMembers.length === 0 ? (
                    <div className="py-12 text-center">
                      <div 
                        className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3"
                        style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
                      >
                        <Users size={24} color={colors.textTertiary} />
                      </div>
                      <p className="text-sm font-medium mb-1" style={{ color: colors.textPrimary }}>
                        No members found
                      </p>
                      <p className="text-xs" style={{ color: colors.textSecondary }}>
                        {searchQuery ? 'Try a different search term' : 'No team members available'}
                      </p>
                    </div>
                  ) : (
                    filteredMembers.map((member) => {
                      const isSelected = selectedMembers.includes(member.id);
                      return (
                        <motion.div
                          key={member.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          whileHover={{ backgroundColor: isSelected ? `${colors.primary}10` : colors.background }}
                          className="flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all"
                          style={{ 
                            backgroundColor: isSelected ? `${colors.primary}08` : 'transparent',
                            border: `1px solid ${isSelected ? `${colors.primary}20` : colors.border}`,
                          }}
                          onClick={() => handleToggleMember(member.id)}
                        >
                          <div className="flex items-center gap-3 flex-1">
                            <div 
                              className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden"
                              style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
                            >
                              {member.avatar ? (
                                <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                              ) : (
                                <User size={18} color={colors.primary} />
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate" style={{ color: colors.textPrimary }}>
                                {member.name}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs" style={{ color: colors.textTertiary }}>
                                  {member.role}
                                </span>
                                <span className="w-1 h-1 rounded-full" style={{ backgroundColor: colors.divider }} />
                                <div className="flex items-center gap-1">
                                  <Mail size={10} color={colors.textTertiary} />
                                  <span className="text-xs truncate" style={{ color: colors.textTertiary }}>
                                    {member.email}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span 
                              className="px-2.5 py-1 rounded-md text-xs font-medium"
                              style={{ 
                                backgroundColor: isSelected ? `${colors.success}15` : colors.background,
                                color: isSelected ? colors.success : colors.textTertiary,
                                border: `1px solid ${isSelected ? `${colors.success}20` : colors.border}`,
                              }}
                            >
                              {isSelected ? 'Has Access' : 'No Access'}
                            </span>

                            <div 
                              className="w-5 h-5 rounded-md flex items-center justify-center cursor-pointer transition-all"
                              style={{ 
                                backgroundColor: isSelected ? colors.primary : 'transparent',
                                border: `2px solid ${isSelected ? colors.primary : colors.border}`,
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleMember(member.id);
                              }}
                            >
                              {isSelected && <UserCheck size={12} color="white" />}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </div>
              </>
            ) : (
              /* Shareable Link Tab */
              <div className="py-8">
                <div className="text-center mb-6">
                  <div 
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                    style={{ background: colors.gradientSubtle, border: `1px solid ${colors.border}` }}
                  >
                    <Link size={24} color={colors.primary} />
                  </div>
                  <h4 className="text-base font-medium mb-2" style={{ color: colors.textPrimary }}>
                    Shareable Link
                  </h4>
                  <p className="text-sm mb-4" style={{ color: colors.textSecondary }}>
                    Anyone with this link can access the form
                  </p>
                </div>

                <div className="flex items-center gap-2 p-2 rounded-lg" style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}` }}>
                  <input
                    type="text"
                    value={form.shareableLink || 'https://forms.example.com/form/123'}
                    readOnly
                    className="flex-1 bg-transparent border-none outline-none text-sm p-2"
                    style={{ color: colors.textPrimary }}
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleCopyLink}
                    className="p-2 rounded-lg"
                    style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
                  >
                    <Copy size={16} color={colors.primary} />
                  </motion.button>
                </div>

                <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: `${colors.info}10`, border: `1px solid ${colors.info}20` }}>
                  <p className="text-xs" style={{ color: colors.info }}>
                    <Globe size={12} className="inline mr-1" />
                    This link is publicly accessible. Anyone with the link can submit responses.
                  </p>
                </div>
              </div>
            )}

            {/* Actions */}
            {activeTab === 'members' && (
              <div className="flex gap-3 pt-6 mt-6" style={{ borderTop: `1px solid ${colors.divider}` }}>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex-1 px-6 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ background: colors.gradientPrimary, color: 'white', boxShadow: `0 4px 12px ${colors.primary}30` }}
                >
                  {isSaving ? (
                    <>
                      <Loader2 size={16} className="animate-spin" color="white" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Share2 size={16} color="white" />
                      <span>Save Changes</span>
                    </>
                  )}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/forms')} // Navigate to Form Builder home
                  disabled={isSaving}
                  className="flex-1 px-6 py-3 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
                  style={{ backgroundColor: colors.background, border: `1px solid ${colors.border}`, color: colors.textSecondary }}
                >
                  Cancel
                </motion.button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareFormPage;