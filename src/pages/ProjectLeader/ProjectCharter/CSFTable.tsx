import React, { useState } from 'react';
import { Trash2, Plus, AlertCircle, CheckCircle } from 'lucide-react';
import { CSFTableProps, CriticalSuccessFactor } from '@/pages/ProjectLeader/ProjectCharter/types';

const CSFTable: React.FC<CSFTableProps> = ({ successFactors, readOnly = true, onUpdate }) => {
  const [newCSF, setNewCSF] = useState<Partial<CriticalSuccessFactor>>({
    objective: '',
    keyDeliverables: '',
    weight: 0,
    trl: 1,
    startDate: '',
    deadline: '',
    budget: 0,
  });



  const safeCSFs: CriticalSuccessFactor[] = Array.isArray(successFactors)
    ? successFactors.map((csf) => ({
      id: csf.id,
      objective: csf.objective ?? "",
      keyDeliverables: csf.keyDeliverables ?? "",
      weight: Number(csf.weight) || 0,
      trl: Number(csf.trl) || 1,
      startDate: csf.startDate ?? "",
      deadline: csf.deadline ?? "",
      budget: Number(csf.budget) || 0,
    }))
    : [];


  const totalWeight = safeCSFs.reduce(
    (sum, csf) => sum + csf.weight,
    0
  );

  const totalBudget = safeCSFs.reduce(
    (sum, csf) => sum + csf.budget,
    0
  );

  const isWeightValid = safeCSFs.length > 0 && totalWeight === 100;


  // Format budget in Indian Rupees
  const formatBudget = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Format date to shorter format
  const formatDate = (dateString: string) => {
    if (!dateString || dateString === '') return 'Not set';
    try {
      return new Date(dateString).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const handleAddCSF = () => {
    if (!newCSF.objective || !newCSF.keyDeliverables) return;

    const updatedCSFs = [...safeCSFs, {

      ...newCSF as CriticalSuccessFactor,
      id: Date.now().toString(),
      weight: Number(newCSF.weight) || 0,
      trl: Number(newCSF.trl) || 1,
      budget: Number(newCSF.budget) || 0,
      startDate: newCSF.startDate || '',
      deadline: newCSF.deadline || '',
    }];

    onUpdate?.(updatedCSFs);
    setNewCSF({
      objective: '',
      keyDeliverables: '',
      weight: 0,
      trl: 1,
      startDate: '',
      deadline: '',
      budget: 0,
    });
  };

  const handleUpdateCSF = (
    id: string,
    field: keyof CriticalSuccessFactor,
    value: any
  ) => {
    const updatedCSFs = safeCSFs.map(csf =>
      csf.id === id
        ? {
          ...csf,
          [field]:
            field === "weight" || field === "trl" || field === "budget"
              ? Number(value) || 0
              : value,
        }
        : csf
    );

    onUpdate?.(updatedCSFs);
  };

  const handleDeleteCSF = (id: string) => {
    const updatedCSFs = safeCSFs.filter(csf => csf.id !== id);
    onUpdate?.(updatedCSFs);
  };


  if (readOnly) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px]">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400 w-[28%]">Objective</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400 w-[28%]">Key Deliverables</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400 w-[8%] min-w-[90px]">Weight %</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400 w-[10%] min-w-[100px]">TRL</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400 w-[16%] min-w-[140px]">Timeline</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400 w-[10%] min-w-[120px]">Budget</th>
            </tr>
          </thead>
          <tbody>
            {safeCSFs.map((csf) => (

              <tr key={csf.id} className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30">
                <td className="py-3 px-4 align-top">
                  <div className="text-sm text-gray-900 dark:text-white break-words">
                    {csf.objective}
                  </div>
                </td>
                <td className="py-3 px-4 align-top">
                  <div className="text-sm text-gray-600 dark:text-gray-400 break-words">
                    {csf.keyDeliverables}
                  </div>
                </td>
                <td className="py-3 px-4 align-top">
                  <div className="flex flex-col items-center">
                    <span className="font-medium text-lg text-gray-900 dark:text-white mb-1">{csf.weight}%</span>
                    <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(csf.weight, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 align-top">
                  <div className="flex justify-center">
                    <span className={`px-4 py-2 text-sm font-semibold rounded-lg ${csf.trl >= 7 ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800' :
                      csf.trl >= 5 ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800' :
                        'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800'
                      }`}>
                      TRL {csf.trl}
                    </span>
                  </div>
                </td>
                <td className="py-3 px-4 align-top">
                  <div className="text-sm space-y-1">
                    <div className="flex items-center">
                      <span className="text-gray-500 dark:text-gray-400 text-xs mr-1">S:</span>
                      <span className="text-gray-900 dark:text-white">{formatDate(csf.startDate)}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="text-gray-500 dark:text-gray-400 text-xs mr-1">E:</span>
                      <span className="text-gray-900 dark:text-white">{formatDate(csf.deadline)}</span>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 align-top">
                  <div className="font-medium text-gray-900 dark:text-white">
                    {formatBudget(csf.budget)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-gray-50 dark:bg-gray-700/50">
              <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">Total ({safeCSFs.length})</td>
              <td className="py-3 px-4 text-sm text-gray-500 dark:text-gray-500"></td>
              <td className="py-3 px-4">
                <span className={`font-medium text-lg ${isWeightValid ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {totalWeight}%
                </span>
              </td>
              <td className="py-3 px-4 text-sm text-gray-500 dark:text-gray-500">
                Avg: {safeCSFs.length
                  ? (
                    safeCSFs.reduce((sum, csf) => sum + csf.trl, 0) /
                    safeCSFs.length
                  ).toFixed(1)
                  : "0.0"}


              </td>
              <td className="py-3 px-4 text-sm text-gray-500 dark:text-gray-500">
                {successFactors.length} items
              </td>
              <td className="py-3 px-4">
                <span className="font-medium text-gray-900 dark:text-white">
                  {formatBudget(totalBudget)}
                </span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1300px]">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400 w-[25%]">Objective</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400 w-[25%]">Key Deliverables</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400 w-[8%] min-w-[90px]">Weight %</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400 w-[10%] min-w-[110px]">TRL</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400 w-[16%] min-w-[150px]">Timeline</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400 w-[10%] min-w-[120px]">Budget (₹)</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 dark:text-gray-400 w-[6%] min-w-[80px]">Actions</th>
            </tr>
          </thead>
          <tbody>
            {safeCSFs.map((csf) => (

              <tr key={csf.id} className="border-b border-gray-100 dark:border-gray-700/50">
                <td className="py-3 px-4 align-top">
                  <textarea
                    value={csf.objective}
                    onChange={(e) => handleUpdateCSF(csf.id, 'objective', e.target.value)}
                    className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-3 py-2 focus:border-blue-500 focus:outline-none resize-y text-sm min-h-[100px]"
                    placeholder="Enter objective..."
                  />
                </td>
                <td className="py-3 px-4 align-top">
                  <textarea
                    value={csf.keyDeliverables}
                    onChange={(e) => handleUpdateCSF(csf.id, 'keyDeliverables', e.target.value)}
                    className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-3 py-2 focus:border-blue-500 focus:outline-none resize-y text-sm min-h-[100px]"
                    placeholder="Enter key deliverables..."
                  />
                </td>
                <td className="py-3 px-4 align-top">
                  <input
                    type="number"
                    value={csf.weight}
                    onChange={(e) => handleUpdateCSF(csf.id, 'weight', Number(e.target.value))}
                    className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-3 py-2 focus:border-blue-500 focus:outline-none text-center text-lg font-medium"
                    min="0"
                    max="100"
                  />
                </td>
                <td className="py-3 px-4 align-top">
                  <select
                    value={csf.trl}
                    onChange={(e) => handleUpdateCSF(csf.id, 'trl', Number(e.target.value))}
                    className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-3 py-2 focus:border-blue-500 focus:outline-none text-center text-sm font-medium"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                      <option key={num} value={num}>TRL {num}</option>
                    ))}
                  </select>
                </td>
                <td className="py-3 px-4 align-top">
                  <div className="space-y-2">
                    <div>
                      <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Start</label>
                      <input
                        type="date"
                        value={csf.startDate || ''}
                        onChange={(e) => handleUpdateCSF(csf.id, 'startDate', e.target.value)}
                        className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-2 py-1.5 focus:border-blue-500 focus:outline-none text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">End</label>
                      <input
                        type="date"
                        value={csf.deadline || ''}
                        onChange={(e) => handleUpdateCSF(csf.id, 'deadline', e.target.value)}
                        className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-2 py-1.5 focus:border-blue-500 focus:outline-none text-sm"
                      />
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 align-top">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 dark:text-gray-400">₹</span>
                    </div>
                    <input
                      type="number"
                      value={csf.budget}
                      onChange={(e) => handleUpdateCSF(csf.id, 'budget', Number(e.target.value))}
                      className="w-full pl-8 pr-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-3 py-2 focus:border-blue-500 focus:outline-none"
                      min="0"
                    />
                  </div>
                </td>
                <td className="py-3 px-4 align-top">
                  <div className="flex justify-center">
                    <button
                      onClick={() => handleDeleteCSF(csf.id)}
                      className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {/* Add New CSF Row */}
            <tr className="bg-gray-50 dark:bg-gray-700/30">
              <td className="py-3 px-4 align-top">
                <textarea
                  value={newCSF.objective || ''}
                  onChange={(e) => setNewCSF({ ...newCSF, objective: e.target.value })}
                  className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-3 py-2 focus:border-blue-500 focus:outline-none resize-y text-sm min-h-[100px]"
                  placeholder="Enter objective..."
                />
              </td>
              <td className="py-3 px-4 align-top">
                <textarea
                  value={newCSF.keyDeliverables || ''}
                  onChange={(e) => setNewCSF({ ...newCSF, keyDeliverables: e.target.value })}
                  className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-3 py-2 focus:border-blue-500 focus:outline-none resize-y text-sm min-h-[100px]"
                  placeholder="Enter key deliverables..."
                />
              </td>
              <td className="py-3 px-4 align-top">
                <input
                  type="number"
                  value={newCSF.weight || ''}
                  onChange={(e) => setNewCSF({ ...newCSF, weight: Number(e.target.value) })}
                  className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-3 py-2 focus:border-blue-500 focus:outline-none text-center text-lg"
                  placeholder="0"
                  min="0"
                  max="100"
                />
              </td>
              <td className="py-3 px-4 align-top">
                <select
                  value={newCSF.trl || 1}
                  onChange={(e) => setNewCSF({ ...newCSF, trl: Number(e.target.value) })}
                  className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-3 py-2 focus:border-blue-500 focus:outline-none text-center text-sm font-medium"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                    <option key={num} value={num}>TRL {num}</option>
                  ))}
                </select>
              </td>
              <td className="py-3 px-4 align-top">
                <div className="space-y-2">
                  <div>
                    <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Start</label>
                    <input
                      type="date"
                      value={newCSF.startDate || ''}
                      onChange={(e) => setNewCSF({ ...newCSF, startDate: e.target.value })}
                      className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-2 py-1.5 focus:border-blue-500 focus:outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">End</label>
                    <input
                      type="date"
                      value={newCSF.deadline || ''}
                      onChange={(e) => setNewCSF({ ...newCSF, deadline: e.target.value })}
                      className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-2 py-1.5 focus:border-blue-500 focus:outline-none text-sm"
                    />
                  </div>
                </div>
              </td>
              <td className="py-3 px-4 align-top">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 dark:text-gray-400">₹</span>
                  </div>
                  <input
                    type="number"
                    value={newCSF.budget || ''}
                    onChange={(e) => setNewCSF({ ...newCSF, budget: Number(e.target.value) })}
                    className="w-full pl-8 pr-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-3 py-2 focus:border-blue-500 focus:outline-none"
                    placeholder="Budget"
                  />
                </div>
              </td>
              <td className="py-3 px-4 align-top">
                <div className="flex justify-center">
                  <button
                    onClick={handleAddCSF}
                    className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:shadow-lg transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={!newCSF.objective || !newCSF.keyDeliverables}
                    title="Add new CSF"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg gap-4">
        <div className="flex items-center">
          {isWeightValid ? (
            <span className="flex items-center text-green-600 dark:text-green-400">
              <CheckCircle className="w-5 h-5 mr-2" />
              Weight distribution valid ({totalWeight}%)
            </span>
          ) : (
            <span className="flex items-center text-red-600 dark:text-red-400">
              <AlertCircle className="w-5 h-5 mr-2" />
              Weight must total 100% (Current: {totalWeight}%)
            </span>
          )}
        </div>
        <div className="text-sm font-medium text-gray-900 dark:text-white">
          Total Budget: {formatBudget(totalBudget)}
        </div>
      </div>
    </div>
  );
};

export default CSFTable;