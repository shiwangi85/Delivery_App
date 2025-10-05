import { Order } from '@/lib/types';

export const filterOrdersByTimeRange = (
  orders: Order[], 
  daysAgo: number
): Order[] => {
  const cutoffTime = Date.now() - daysAgo * 24 * 60 * 60 * 1000;
  return orders.filter((order) => 
    new Date(order.created_at).getTime() >= cutoffTime
  );
};

export const getRecentPendingOrders = (orders: Order[]): Order[] => {
  const pendingOrders = orders.filter((o) => o.status === 'pending');
  return filterOrdersByTimeRange(pendingOrders, 2);
};

export const getHistoryOrders = (orders: Order[]): Order[] => {
  const twoDaysAgo = Date.now() - 2 * 24 * 60 * 60 * 1000;
  return orders.filter((order) => 
    new Date(order.created_at).getTime() < twoDaysAgo || 
    order.status === 'delivered'
  );
};