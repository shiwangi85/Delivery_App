import { Order } from '@/lib/types';

export const startNavigation = (order: Order): void => {
  // Prefer latitude/longitude if available
  if (order?.delivery_lat && order?.delivery_lng) {
    const lat = order.delivery_lat;
    const lng = order.delivery_lng;
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, 
      "_blank"
    );
    return;
  }

  // Fall back to address-based navigation
  const addressParts = [
    order?.address, 
    order?.city, 
    order?.state, 
    order?.zip_code
  ].filter(Boolean);
  
  const fullAddress = addressParts.join(", ");
  const encodedAddress = encodeURIComponent(fullAddress);
  
  window.open(
    `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`, 
    "_blank"
  );
};