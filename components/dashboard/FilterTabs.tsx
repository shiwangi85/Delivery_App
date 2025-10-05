import React from 'react';
import { FilterType } from '@/lib/types';


interface FilterTabsProps {
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}

export const FilterTabs: React.FC<FilterTabsProps> = ({ 
  activeFilter, 
  onFilterChange 
}) => {
  const tabs: FilterType[] = ['all', 'pending', 'delivered', 'history'];

  return (
    <div className="bg-white shadow-sm sticky top-20 z-10">
      <div className="flex overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => onFilterChange(tab)}
            className={`flex-1 min-w-max px-4 py-3 text-sm font-medium capitalize transition-colors ${
              activeFilter === tab
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                : 'text-gray-600 border-b-2 border-transparent'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
};