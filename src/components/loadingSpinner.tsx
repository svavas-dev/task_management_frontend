import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="relative">
        {/* Fire side */}
        <div className="absolute -left-8 top-1/2 -translate-y-1/2">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-500 via-red-500 to-yellow-400 rounded-full animate-pulse-fire shadow-lg shadow-orange-500/50"></div>
          <div className="absolute -inset-4 bg-gradient-to-br from-orange-600/20 to-red-600/10 rounded-full blur-xl animate-pulse"></div>
          
          {/* Fire particles */}
          {[...Array(5)].map((_, i) => (
            <div
              key={`fire-${i}`}
              className="absolute w-2 h-2 bg-gradient-to-b from-yellow-400 to-red-500 rounded-full"
              style={{
                left: `${Math.random() * 20 - 10}px`,
                top: `${Math.random() * 20 - 10}px`,
                animation: `floatUp 1.5s ease-in ${i * 0.3}s infinite`,
              }}
            ></div>
          ))}
        </div>
        
        {/* Ice side */}
        <div className="absolute -right-8 top-1/2 -translate-y-1/2">
          <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-400 rounded-full animate-pulse-ice shadow-lg shadow-cyan-500/50"></div>
          <div className="absolute -inset-4 bg-gradient-to-br from-cyan-600/20 to-blue-600/10 rounded-full blur-xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
          
          {/* Ice particles */}
          {[...Array(5)].map((_, i) => (
            <div
              key={`ice-${i}`}
              className="absolute w-2 h-2 bg-gradient-to-b from-cyan-300 to-blue-400 rounded-full"
              style={{
                left: `${Math.random() * 20 - 10}px`,
                top: `${Math.random() * 20 - 10}px`,
                animation: `floatDown 1.5s ease-in ${i * 0.3}s infinite`,
              }}
            ></div>
          ))}
        </div>
        
        {/* Central merging sphere */}
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-cyan-500 rounded-full animate-spin-slow"></div>
          <div className="absolute inset-2 bg-gray-900 rounded-full"></div>
          <div className="absolute inset-4 bg-gradient-to-r from-orange-400/30 to-cyan-400/30 rounded-full animate-pulse"></div>
          
          {/* Energy waves */}
          <div className="absolute -inset-4 border-2 border-orange-400/30 rounded-full animate-ping"></div>
          <div className="absolute -inset-6 border-2 border-cyan-400/30 rounded-full animate-ping" style={{ animationDelay: '0.3s' }}></div>
          <div className="absolute -inset-8 border-2 border-purple-400/30 rounded-full animate-ping" style={{ animationDelay: '0.6s' }}></div>
        </div>
        
        {/* Connecting energy beam */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-1 bg-gradient-to-r from-orange-500 via-transparent to-cyan-500 blur-sm animate-pulse"></div>
      </div>
    </div>
  );
};

export default LoadingSpinner;