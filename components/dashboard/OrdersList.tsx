import React from 'react';
import { Package } from 'lucide-react';
import { Order } from '@/lib/types';
import { OrderCard } from './OrderCard';

interface OrdersListProps {
  orders: Order[];
  loading: boolean;
  expandedIds: string[];
  onToggleExpand: (id: string) => void;
  onNavigate: (order: Order) => void;
  onMarkDelivered: (orderId: string) => void;
}

export const OrdersList: React.FC<OrdersListProps> = ({ 
  orders, 
  loading, 
  expandedIds, 
  onToggleExpand, 
  onNavigate, 
  onMarkDelivered 
}) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg shadow">
        <Package className="w-16 h-16 mx-auto text-gray-300 mb-3" />
        <p className="text-gray-500">No orders found</p>
        <p className="text-sm text-gray-400 mt-1">Orders will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          expanded={expandedIds.includes(order.id)}
          onToggleExpand={() => onToggleExpand(order.id)}
          onNavigate={() => onNavigate(order)}
          onMarkDelivered={() => onMarkDelivered(order.id)}
        />
      ))}
    </div>
  );
};