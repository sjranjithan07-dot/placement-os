import React from 'react';
import {
  ChevronRight,
  Home,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  showHome?: boolean;
  className?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  items,
  showHome = true,
  className = '',
}) => {
  return (
    <nav aria-label="Breadcrumb" className={`text-xs text-[#8E8EA0] ${className}`}>
      <ol className="flex items-center gap-2 list-none p-0 m-0">
        {showHome && (
          <li className="flex items-center gap-2">
            <Link
              to="/app/dashboard"
              className="flex items-center hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:outline-none rounded"
              aria-label="Dashboard Home"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            {items.length > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#4B4B5A] shrink-0" aria-hidden="true" />}
          </li>
        )}

        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={index} className="flex items-center gap-2">
              {item.href && !isLast ? (
                <Link
                  to={item.href}
                  className="hover:text-white transition-colors truncate max-w-[150px] focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:outline-none rounded"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={`truncate max-w-[180px] ${isLast ? 'text-white font-medium' : ''}`}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}

              {!isLast && <ChevronRight className="w-3.5 h-3.5 text-[#4B4B5A] shrink-0" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumb;
