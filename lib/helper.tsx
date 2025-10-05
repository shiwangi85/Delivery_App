import { Package, MapPin, Phone, User, Navigation, CheckCircle, Clock, AlertCircle, Map, RefreshCw, ShoppingBag, ChevronDown, ChevronUp } from 'lucide-react';


export const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending': return 'bg-yellow-500';
    case 'processing': return 'bg-blue-500';
    case 'shipped': return 'bg-purple-500';
    case 'delivered': return 'bg-green-500';
    case 'cancelled': return 'bg-red-500';
    default: return 'bg-gray-500';
  }
};

export const getStatusIcon = (status: string) => {
  switch (status) {
    case 'pending': return <Clock className="w-5 h-5" />;
    case 'processing': 
    case 'shipped': return <Navigation className="w-5 h-5" />;
    case 'delivered': return <CheckCircle className="w-5 h-5" />;
    default: return <AlertCircle className="w-5 h-5" />;
  }
};

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};


export const WAREHOUSE = {
  lat: 28.6139,
  lng: 77.2090,
  name: 'Main Warehouse',
  address: 'Central Delhi Hub'
};

// Calculate distance between two points (Haversine formula)
export const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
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
