// @/components/Header/Breadcrumb.tsx
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight, Home } from 'lucide-react';
import { useBreadcrumb } from '@/hooks/useBreadCrumb';
import { HeaderColors } from '@/components/Header/types';

interface BreadcrumbProps {
  colors: HeaderColors;
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ colors }) => {
  const { breadcrumbs } = useBreadcrumb();
  const location = useLocation();

  // Check if current path is dashboard (root path or /dashboard)
  const isDashboard = location.pathname === '/' || location.pathname === '/user-dashboard';
  
  // Don't show breadcrumbs on dashboard
  if (isDashboard || breadcrumbs.length === 0) {
    return null;
  }

  return (
    <nav className="flex items-center space-x-1 text-xs"> {/* Small text */}
      <Link
        to="/"
        className="flex items-center p-0.5 rounded transition-colors hover:bg-opacity-10"
        style={{ 
          color: location.pathname === '/' ? colors.textPrimary : colors.textSecondary,
        }}
      >
        <Home className="w-3 h-3" /> {/* Very small home icon */}
      </Link>
      
      {breadcrumbs.map((item, index) => {
        const isLast = index === breadcrumbs.length - 1;
        
        return (
          <React.Fragment key={item.path}>
            <ChevronRight 
              className="w-2.5 h-2.5" /* Very small chevron */
              style={{ color: colors.textTertiary }}
            />
            
            {isLast ? (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-medium px-1 py-0.5 rounded"
                style={{ 
                  color: colors.textPrimary,
                }}
              >
                {item.label}
              </motion.span>
            ) : (
              <Link
                to={item.path}
                className="px-1 py-0.5 rounded transition-all hover:bg-opacity-10 hover:underline"
                style={{ 
                  color: colors.textSecondary,
                }}
              >
                {item.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;