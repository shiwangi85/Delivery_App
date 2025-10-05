import React from 'react';
import { Package, Map } from 'lucide-react';
import { ViewType } from '@/lib/types';

interface BottomNavigationProps {
  activeView: ViewType;
  onViewChange: (view: ViewType) => void;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({ 
  activeView, 
  onViewChange 
}) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-20">
      <div className="flex">
        <button
          onClick={() => onViewChange('list')}
          className={`flex-1 flex flex-col items-center gap-1 py-3 text-sm font-medium transition-colors ${
            activeView === 'list' 
              ? 'text-blue-600 bg-blue-50' 
              : 'text-gray-600'
          }`}
        >
          <Package className="w-5 h-5" />
          <span>Orders</span>
        </button>
        <button
          onClick={() => onViewChange('map')}
          className={`flex-1 flex flex-col items-center gap-1 py-3 text-sm font-medium transition-colors ${
            activeView === 'map' 
              ? 'text-blue-600 bg-blue-50' 
              : 'text-gray-600'
          }`}
        >
          <Map className="w-5 h-5" />
          <span>Map View</span>
        </button>
      </div>
    </nav>
  );
};