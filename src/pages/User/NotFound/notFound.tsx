import React from 'react';
import { Home } from 'lucide-react';
import { Link } from 'react-router-dom';

const NotFound: React.FC = () => {
  return (
    <div className="px-3 pt-3 pb-4 flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="max-w-md">
        <h1 className="text-9xl font-bold" style={{ color: "rgb(198, 175, 154)" }}>404</h1>
        <h2 className="text-2xl font-semibold mt-4" style={{ color: "rgb(79, 60, 42)" }}>Page Not Found</h2>
        <p className="mt-2 text-sm" style={{ color: "rgb(124, 94, 66)" }}>
          The page you are looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/user-dashboard"
          className="inline-flex items-center mt-6 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 text-white shadow-sm hover:opacity-90"
          style={{
            background: "linear-gradient(135deg, #993300, #CC4400)",
          }}
        >
          <Home className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFound;