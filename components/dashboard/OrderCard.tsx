import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Order } from '@/lib/types';
import { formatCurrency } from '@/lib/helper';
import { OrderDetails } from './OrderDetails';

interface OrderCardProps {
  order: Order;
  expanded: boolean;
  onToggleExpand: () => void;
  onNavigate: () => void;
  onMarkDelivered: () => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({ 
  order, 
  expanded, 
  onToggleExpand, 
  onNavigate, 
  onMarkDelivered 
}) => {
  const getStatusColor = (status: string) => {
    switch(status) {
      case 'pending': return 'bg-yellow-400';
      case 'delivered': return 'bg-green-500';
      default: return 'bg-gray-400';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {/* Header */}
      <div className="p-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-2 h-8 rounded ${getStatusColor(order.status)}`} />
          <div>
            <div className="text-sm font-semibold text-gray-900">
              {order?.name}
            </div>
            <div className="text-xs text-gray-500">
              {order.order_number || `#${order.id.slice(0, 8)}`}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={onToggleExpand} 
            className="p-2"
            aria-label={expanded ? "Collapse" : "Expand"}
          >
            {expanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          <button 
            onClick={onNavigate}
            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
          >
            Navigate
          </button>
          {order.status === 'pending' ? (
            <button 
              onClick={onMarkDelivered}
              className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition-colors"
            >
              Done Delivery
            </button>
          ) : order?.status === 'delivered' ? (
            <button className="bg-green-100 text-green-600 px-3 py-1 rounded text-sm border" disabled>
              Delivered
            </button>
          ) : null}
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <OrderDetails 
          order={order} 
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
};