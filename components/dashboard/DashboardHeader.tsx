import React from 'react';
import { Package, RefreshCw } from 'lucide-react';

interface DashboardHeaderProps {
  orderCount: number;
  onRefresh: () => void;
  refreshing: boolean;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ 
  orderCount, 
  onRefresh, 
  refreshing 
}) => {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 sticky top-0 z-20 shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Package className="w-7 h-7" />
            Delivery Dashboard
          </h1>
          <p className="text-sm text-blue-100 mt-1">{orderCount} orders</p>
        </div>
        <button
          onClick={onRefresh}
          disabled={refreshing}
          className="bg-white/20 p-2 rounded-lg active:bg-white/30 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>
    </div>
  );
};