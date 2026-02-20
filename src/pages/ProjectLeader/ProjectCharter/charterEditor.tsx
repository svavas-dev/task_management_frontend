import React, { useState } from 'react';
import { X, Plus, Trash2, Save, AlertCircle } from 'lucide-react';
import { CharterEditorProps, Stakeholder, CriticalSuccessFactor } from '@/pages/ProjectLeader/ProjectCharter/types';
import CSFTable from '@/pages/ProjectLeader/ProjectCharter/CSFTable';

const CharterEditor: React.FC<CharterEditorProps> = ({ 
  initialData, 
  userRole, 
  isCreatingNewVersion = false,
  onSubmit, 
  onCancel 
}) => {
  const [step, setStep] = useState(1);
  
  // Initialize formData with risksAndChallenges instead of risks
  const [formData, setFormData] = useState({
    projectAim: initialData?.projectAim || '',
    sponsor: initialData?.sponsor || '',
    approvalDate: initialData?.approvalDate || '',
    risksAndChallenges: initialData?.risksAndChallenges || '', // Changed from risks array
    stakeholders: initialData?.stakeholders || [],
    successFactors: initialData?.successFactors || []
  });

  // For UI, we'll keep risks as an array but transform it to/from text
  const [risks, setRisks] = useState<string[]>(
    initialData?.risksAndChallenges 
      ? initialData.risksAndChallenges.split('\n').filter(r => r.trim() !== '')
      : ['']
  );

  const [newStakeholder, setNewStakeholder] = useState<Partial<Stakeholder>>({
    name: '',
    role: '',
    email: '',
    organization: ''
  });

  const isLeader = userRole === 'LEADER' || userRole === 'CO_LEADER';

  if (!isLeader) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center">
        <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Access Denied</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Only project leaders can create or edit charters.
        </p>
        <button
          onClick={onCancel}
          className="px-6 py-3 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          Go Back
        </button>
      </div>
    );
  }

  const handleAddStakeholder = () => {
    if (!newStakeholder.name || !newStakeholder.role || !newStakeholder.email) return;
    
    setFormData(prev => ({
      ...prev,
      stakeholders: [...prev.stakeholders, {
        ...newStakeholder as Stakeholder,
        id: Date.now().toString()
      }]
    }));
    
    setNewStakeholder({
      name: '',
      role: '',
      email: '',
      organization: ''
    });
  };

  const handleRemoveStakeholder = (id: string) => {
    setFormData(prev => ({
      ...prev,
      stakeholders: prev.stakeholders.filter(s => s.id !== id)
    }));
  };

  const handleAddRisk = () => {
    setRisks(prev => [...prev, '']);
  };

  const handleUpdateRisk = (index: number, value: string) => {
    const newRisks = [...risks];
    newRisks[index] = value;
    setRisks(newRisks);
  };

  const handleRemoveRisk = (index: number) => {
    setRisks(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpdateCSFs = (csfs: CriticalSuccessFactor[]) => {
    setFormData(prev => ({ ...prev, successFactors: csfs }));
  };

  const handleSubmit = () => {
    // Clean up empty risks and convert array to text
    const cleanedRisks = risks.filter(risk => risk.trim() !== '');
    const risksText = cleanedRisks.join('\n'); // Convert array to text with newlines
    
    // Transform data to match backend expectations
    const transformedData = {
      projectAim: formData.projectAim,
      sponsor: formData.sponsor,
      approvalDate: formData.approvalDate,
      risksAndChallenges: risksText, // Send as text string
      stakeholders: formData.stakeholders,
      csfs: formData.successFactors.map(csf => ({
        objective: csf.objective,
        targetOutcome: csf.keyDeliverables,
        weight: csf.weight,
        projectedTRL: csf.trl,
        projectedTimeline: `${csf.startDate} to ${csf.deadline}`,
        projectedBudget: csf.budget
      }))
    };
    
    onSubmit(transformedData);
  };

  const totalWeight = formData.successFactors.reduce((sum, csf) => sum + csf.weight, 0);
  const totalBudget = formData.successFactors.reduce((sum, csf) => sum + csf.budget, 0);
  
  // Format budget in Indian Rupees
  const formatBudget = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const isWeightValid = totalWeight === 100;
  const isFormValid = formData.projectAim.trim() !== '' && 
                     formData.sponsor.trim() !== '' && 
                     formData.stakeholders.length > 0 && 
                     isWeightValid;

  // Determine the editor title based on the context
  const getEditorTitle = () => {
    if (isCreatingNewVersion) {
      return 'Create New Charter Version';
    }
    if (initialData) {
      return initialData.status === 'DRAFT' ? 'Edit Draft Charter' : 'Edit Charter';
    }
    return 'Create Project Charter';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {getEditorTitle()}
          </h2>
          {isCreatingNewVersion && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Creating a new version based on the accepted charter
            </p>
          )}
        </div>
        <button
          onClick={onCancel}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center justify-center mb-8">
        {[1, 2, 3].map((num) => (
          <div key={num} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              step >= num 
                ? 'bg-indigo-500 text-white' 
                : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
            }`}>
              {num}
            </div>
            {num < 3 && (
              <div className={`w-12 h-0.5 mx-2 ${step > num ? 'bg-indigo-500' : 'bg-gray-300 dark:bg-gray-600'}`}></div>
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Charter Metadata */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Project Aim *
            </label>
            <textarea
              value={formData.projectAim}
              onChange={(e) => setFormData(prev => ({ ...prev, projectAim: e.target.value }))}
              className="w-full h-40 p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Describe the project's purpose, objectives, and expected outcomes..."
            />
            <p className="mt-1 text-sm text-gray-500">~100 words recommended</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Sponsor *
            </label>
            <input
              type="text"
              value={formData.sponsor}
              onChange={(e) => setFormData(prev => ({ ...prev, sponsor: e.target.value }))}
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., CTO Office, Product Department"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Approval Date
            </label>
            <input
              type="date"
              value={formData.approvalDate}
              onChange={(e) => setFormData(prev => ({ ...prev, approvalDate: e.target.value }))}
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Stakeholders *
              </label>
              <span className="text-sm text-gray-500">
                {formData.stakeholders.length} added
              </span>
            </div>
            
            <div className="space-y-3 mb-4">
              {formData.stakeholders.map((stakeholder) => (
                <div key={stakeholder.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">{stakeholder.name}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">{stakeholder.role} • {stakeholder.organization}</div>
                  </div>
                  <button
                    onClick={() => handleRemoveStakeholder(stakeholder.id)}
                    className="p-1 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
              <input
                type="text"
                value={newStakeholder.name}
                onChange={(e) => setNewStakeholder(prev => ({ ...prev, name: e.target.value }))}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                placeholder="Name *"
              />
              <input
                type="text"
                value={newStakeholder.role}
                onChange={(e) => setNewStakeholder(prev => ({ ...prev, role: e.target.value }))}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                placeholder="Role *"
              />
              <input
                type="email"
                value={newStakeholder.email}
                onChange={(e) => setNewStakeholder(prev => ({ ...prev, email: e.target.value }))}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                placeholder="Email *"
              />
              <input
                type="text"
                value={newStakeholder.organization}
                onChange={(e) => setNewStakeholder(prev => ({ ...prev, organization: e.target.value }))}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                placeholder="Organization"
              />
              <button
                onClick={handleAddStakeholder}
                className="col-span-2 p-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:shadow-lg transition-shadow flex items-center justify-center"
                disabled={!newStakeholder.name || !newStakeholder.role || !newStakeholder.email}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Stakeholder
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Risks & Challenges
              </label>
              <button
                onClick={handleAddRisk}
                className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
              >
                <Plus className="w-4 h-4 inline mr-1" />
                Add Risk
              </button>
            </div>
            
            <div className="space-y-3">
              {risks.map((risk: string, index: number) => (
                <div key={index} className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={risk}
                    onChange={(e) => handleUpdateRisk(index, e.target.value)}
                    className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                    placeholder="Describe a potential risk or challenge..."
                  />
                  {risks.length > 1 && (
                    <button
                      onClick={() => handleRemoveRisk(index)}
                      className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 2: CSFs Editor */}
      {step === 2 && (
        <div>
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Critical Success Factors</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Define the measurable factors critical to project success. Total weight must equal 100%.
            </p>
          </div>
          
          <CSFTable 
            successFactors={formData.successFactors} 
            readOnly={false}
            onUpdate={handleUpdateCSFs}
          />
          
          <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800/30 rounded-lg">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mr-2 mt-0.5" />
              <div>
                <h4 className="font-medium text-yellow-800 dark:text-yellow-300">TRL Guidelines</h4>
                <ul className="mt-1 text-sm text-yellow-700 dark:text-yellow-400 space-y-1">
                  <li>• TRL 1-3: Basic research & proof of concept</li>
                  <li>• TRL 4-6: Technology development & validation</li>
                  <li>• TRL 7-9: System demonstration & deployment</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Review & Submit */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="p-6 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Review Summary</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg border">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{formData.stakeholders.length}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Stakeholders</div>
              </div>
              
              <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg border">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{formData.successFactors.length}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">CSFs</div>
              </div>
              
              <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg border">
                <div className={`text-2xl font-bold ${isWeightValid ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {totalWeight}%
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Total Weight</div>
              </div>
            </div>
            
            <div className="mt-6 space-y-4">
              <div>
                <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Weight Distribution</h4>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  {formData.successFactors.map((csf, index) => (
                    <div
                      key={csf.id}
                      className="h-full inline-block"
                      style={{ 
                        width: `${csf.weight}%`,
                        backgroundColor: `hsl(${index * 60}, 70%, 50%)`
                      }}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.successFactors.map((csf, _index) => (
                    <div key={csf.id} className="text-xs">
                      <span className="font-medium">{csf.keyDeliverables}: </span>
                      <span>{csf.weight}%</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Budget Summary</h4>
                <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400">Total Budget:</span>
                    <span className="text-xl font-bold text-gray-900 dark:text-white">
                      {formatBudget(totalBudget)}
                    </span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">TRL Distribution</h4>
                <div className="space-y-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(trl => {
                    const count = formData.successFactors.filter(csf => csf.trl === trl).length;
                    return count > 0 && (
                      <div key={trl} className="flex items-center">
                        <span className="w-12 text-sm text-gray-600 dark:text-gray-400">TRL {trl}</span>
                        <div className="flex-1 h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-500"
                            style={{ width: `${(count / formData.successFactors.length) * 100}%` }}
                          />
                        </div>
                        <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
          
          {!isFormValid && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 rounded-lg">
              <div className="flex items-center">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" />
                <span className="text-red-700 dark:text-red-300">
                  Please complete all required fields and ensure CSF weights total 100%.
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
        <div>
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              className="px-6 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Previous
            </button>
          )}
        </div>
        
        <div className="flex space-x-3">
          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="px-6 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-lg hover:shadow-lg transition-shadow"
            >
              Continue
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!isFormValid}
              className={`px-6 py-2 rounded-lg flex items-center ${
                isFormValid
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:shadow-lg transition-shadow'
                  : 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
              }`}
            >
              <Save className="w-4 h-4 mr-2" />
              {isCreatingNewVersion ? 'Create New Version' : 
               initialData ? 'Save Changes' : 'Create Charter'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CharterEditor;