import React from 'react';
import { AlertCircle, CheckCircle, XCircle, Info } from 'lucide-react';
import { ValidationPanelProps } from '@/pages/ProjectLeader/ProjectCharter/types';

const ValidationPanel: React.FC<ValidationPanelProps> = ({ validation }) => {
  if (!validation) return null;

  const hasIssues = validation.issues && validation.issues.length > 0;
  const smartScore = validation.smartScore || 0;

  return (
    <div className={`rounded-xl border p-6 ${
      hasIssues 
        ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800/30' 
        : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800/30'
    }`}>
      <div className="flex items-start mb-4">
        <div className={`p-2 rounded-lg mr-3 ${
          hasIssues 
            ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400' 
            : 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
        }`}>
          {hasIssues ? <AlertCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
            {hasIssues ? 'Validation Issues Found' : 'Validation Passed'}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            System validation completed on {new Date(validation.validatedAt).toLocaleDateString()}
          </p>
        </div>
        <div className="text-right">
          <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">SMART Score</div>
          <div className={`text-2xl font-bold ${
            smartScore >= 80 ? 'text-green-600 dark:text-green-400' :
            smartScore >= 60 ? 'text-yellow-600 dark:text-yellow-400' :
            'text-red-600 dark:text-red-400'
          }`}>
            {smartScore}/100
          </div>
        </div>
      </div>

      {hasIssues && (
        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center">
              <XCircle className="w-4 h-4 mr-2 text-red-500" />
              Issues Requiring Attention
            </h4>
            <ul className="space-y-2">
              {validation.issues.map((issue, index) => (
                <li key={index} className="flex items-start">
                  <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 mr-3"></div>
                  <span className="text-gray-700 dark:text-gray-300">{issue}</span>
                </li>
              ))}
            </ul>
          </div>

          {validation.recommendations && validation.recommendations.length > 0 && (
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                <Info className="w-4 h-4 mr-2 text-blue-500" />
                Recommendations
              </h4>
              <ul className="space-y-2">
                {validation.recommendations.map((rec, index) => (
                  <li key={index} className="flex items-start">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 mr-3"></div>
                    <span className="text-gray-700 dark:text-gray-300">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {!hasIssues && (
        <div className="p-4 bg-white dark:bg-gray-800/50 rounded-lg border border-green-200 dark:border-green-800/30">
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
            <span className="text-green-700 dark:text-green-300">
              Charter meets all validation criteria. Ready for submission to stakeholders.
            </span>
          </div>
        </div>
      )}

      <div className="mt-6 pt-4 border-t border-yellow-200 dark:border-yellow-800/30">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          <Info className="w-4 h-4 inline mr-1" />
          This validation is system-generated and cannot be overridden. Address issues before resubmitting.
        </p>
      </div>
    </div>
  );
};

export default ValidationPanel;