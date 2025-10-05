import { WAREHOUSE } from '@/lib/helper';
import { Order, SortMode } from '@/lib/types';


// Calculate distance between two points (Haversine formula)
export const calculateDistance = (
  lat1: number, 
  lng1: number, 
  lat2: number, 
  lng2: number
): number => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Nearest neighbor algorithm for route optimization
const optimizeRoute = (ordersList: Order[]): Order[] => {
  if (ordersList.length === 0) return [];
  
  const optimized: Order[] = [];
  const remaining = [...ordersList];
  let currentLat = WAREHOUSE.lat;
  let currentLng = WAREHOUSE.lng;
  
  while (remaining.length > 0) {
    let nearestIndex = 0;
    let minDistance = Infinity;
    
    for (let i = 0; i < remaining.length; i++) {
      const order = remaining[i];
      if (!order.delivery_lat || !order.delivery_lng) continue;
      
      const dist = calculateDistance(
        currentLat, 
        currentLng, 
        order.delivery_lat, 
        order.delivery_lng
      );
      
      if (dist < minDistance) {
        minDistance = dist;
        nearestIndex = i;
      }
    }
    
    const nearest = remaining.splice(nearestIndex, 1)[0];
    optimized.push(nearest);
    currentLat = nearest.delivery_lat || WAREHOUSE.lat;
    currentLng = nearest.delivery_lng || WAREHOUSE.lng;
  }
  
  return optimized;
};

// Main sorting function
export const sortOrdersByMode = (orders: Order[], sortMode: SortMode): Order[] => {
  // Filter orders that have location data
  const ordersWithCoords = orders.filter(o => o.delivery_lat && o.delivery_lng);
  const ordersWithoutCoords = orders.filter(o => !o.delivery_lat || !o.delivery_lng);
  
  let sorted: Order[];
  
  switch (sortMode) {
    case 'time':
      sorted = [...ordersWithCoords].sort((a, b) => 
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
      break;
      
    case 'distance':
      sorted = [...ordersWithCoords].sort((a, b) => {
        const distA = calculateDistance(
          WAREHOUSE.lat, 
          WAREHOUSE.lng, 
          a.delivery_lat!, 
          a.delivery_lng!
        );
        const distB = calculateDistance(
          WAREHOUSE.lat, 
          WAREHOUSE.lng, 
          b.delivery_lat!, 
          b.delivery_lng!
        );
        return distA - distB;
      });
      break;
      
    case 'optimal':
      sorted = optimizeRoute(ordersWithCoords);
      break;
      
    default:
      sorted = ordersWithCoords;
  }
  
  // Append orders without coordinates at the end
  return [...sorted, ...ordersWithoutCoords];
};

// Calculate total route distance
export const calculateTotalDistance = (orders: Order[]): number => {
  const ordersWithCoords = orders.filter(o => o.delivery_lat && o.delivery_lng);
  
  return ordersWithCoords.reduce((total, order, index) => {
    if (index === 0) {
      return calculateDistance(
        WAREHOUSE.lat, 
        WAREHOUSE.lng, 
        order.delivery_lat!, 
        order.delivery_lng!
      );
    }
    const prevOrder = ordersWithCoords[index - 1];
    return total + calculateDistance(
      prevOrder.delivery_lat!, 
      prevOrder.delivery_lng!,
      order.delivery_lat!, 
      order.delivery_lng!
    );
  }, 0);
};