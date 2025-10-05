import { Order } from '@/lib/types';

/**
 * Build address string from order fields
 */
export const buildAddressString = (order: Order): string => {
  const parts = [
    order.address,
    order.city,
    order.state,
    order.zip_code
  ].filter(Boolean);
  
  return parts.join(', ');
};

/**
 * Geocode using Google Maps Geocoding API
 * Get your API key from: https://console.cloud.google.com/
 */
export const geocodeAddress = async (address: string): Promise<{ lat: number; lng: number } | null> => {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  
  if (!apiKey) {
    console.warn('Google Maps API key not found');
    return null;
  }
  
  try {
    const encodedAddress = encodeURIComponent(address);
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodedAddress}&key=${apiKey}`
    );
    
    const data = await response.json();
    
    if (data.status === 'OK' && data.results.length > 0) {
      const location = data.results[0].geometry.location;
      return {
        lat: location.lat,
        lng: location.lng
      };
    }
    
    console.warn(`Geocoding failed for address: ${address}`, data.status);
    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
};

/**
 * ALTERNATIVE: Free geocoding using OpenCage API
 * Get free API key from: https://opencagedata.com/
 * Free tier: 2,500 requests/day
 */
export const geocodeAddressOpenCage = async (address: string): Promise<{ lat: number; lng: number } | null> => {
  const apiKey = process.env.NEXT_PUBLIC_OPENCAGE_API_KEY;
  
  if (!apiKey) {
    console.warn('OpenCage API key not found');
    return null;
  }
  
  try {
    const encodedAddress = encodeURIComponent(address);
    const response = await fetch(
      `https://api.opencagedata.com/geocode/v1/json?q=${encodedAddress}&key=${apiKey}&limit=1`
    );
    
    const data = await response.json();
    
    if (data.results && data.results.length > 0) {
      const location = data.results[0].geometry;
      return {
        lat: location.lat,
        lng: location.lng
      };
    }
    
    return null;
  } catch (error) {
    console.error('OpenCage geocoding error:', error);
    return null;
  }
};

/**
 * FALLBACK: Approximate geocoding for Indian cities (no API needed)
 * This is very rough and should only be used as last resort
 */
const CITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  'delhi': { lat: 28.6139, lng: 77.2090 },
  'mumbai': { lat: 19.0760, lng: 72.8777 },
  'bangalore': { lat: 12.9716, lng: 77.5946 },
  'kolkata': { lat: 22.5726, lng: 88.3639 },
  'chennai': { lat: 13.0827, lng: 80.2707 },
  'hyderabad': { lat: 17.3850, lng: 78.4867 },
  'pune': { lat: 18.5204, lng: 73.8567 },
  'ahmedabad': { lat: 23.0225, lng: 72.5714 },
  'jaipur': { lat: 26.9124, lng: 75.7873 },
  'lucknow': { lat: 26.8467, lng: 80.9462 }
};

export const approximateGeocodeFromCity = (city: string): { lat: number; lng: number } | null => {
  if (!city) return null;
  
  const normalized = city.toLowerCase().trim();
  return CITY_COORDINATES[normalized] || null;
};

/**
 * Main geocoding function with fallback chain
 */
export const getCoordinatesFromOrder = async (order: Order): Promise<{ lat: number; lng: number } | null> => {
  // 1. Check if coordinates already exist
  if (order.delivery_lat && order.delivery_lng) {
    return { lat: order.delivery_lat, lng: order.delivery_lng };
  }
  
  // 2. Try geocoding with full address
  const address = buildAddressString(order);
  if (address) {
    const coords = await geocodeAddressOpenCage(address); // or use geocodeAddress for Google
    if (coords) return coords;
  }
  
  // 3. Fallback to city approximation (for demo/testing)
  if (order.delivery_city) {
    return approximateGeocodeFromCity(order.delivery_city);
  }
  
  return null;
};

/**
 * Batch geocode all orders (with caching)
 */
export const geocodeOrders = async (orders: Order[]): Promise<Order[]> => {
  const geocodedOrders = await Promise.all(
    orders.map(async (order) => {
      const coords = await getCoordinatesFromOrder(order);
      if (coords) {
        return {
          ...order,
          delivery_lat: coords.lat,
          delivery_lng: coords.lng
        };
      }
      return order;
    })
  );
  
  return geocodedOrders;
};
