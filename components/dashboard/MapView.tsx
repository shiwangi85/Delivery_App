import React, { useEffect, useRef, useState } from 'react';
import { Order } from '@/lib/types';
import { Navigation, Clock, Loader } from 'lucide-react';
import { calculateDistance } from '@/lib/helper';

declare global {
  interface Window {
    mappls: any;
    MapplsClassObject: any;
  }
}

interface MapplsMapProps {
  orders: Order[];
  warehouseLocation: { lat: number; lng: number; name: string };
  selectedOrderId?: string | null;
  onOrderSelect?: (orderId: string) => void;
}

export const MapplsMap: React.FC<MapplsMapProps> = ({
  orders,
  warehouseLocation,
  selectedOrderId,
  onOrderSelect
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapInstance, setMapInstance] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const markersRef = useRef<any[]>([]);
  const polylineRef = useRef<any>(null);

  // Initialize Mappls map
  useEffect(() => {
    const initMap = () => {
      if (!window.mappls || !mapRef.current) {
        setError('Mappls SDK not loaded');
        setLoading(false);
        return;
      }

      try {
        // Create map instance
        const map = new window.mappls.Map(mapRef.current, {
          center: [warehouseLocation.lat, warehouseLocation.lng],
          zoom: 12,
          zoomControl: true,
          location: true
        });

        map.on('load', () => {
          setMapInstance(map);
          setLoading(false);
        });

      } catch (err) {
        console.error('Map initialization error:', err);
        setError('Failed to initialize map');
        setLoading(false);
      }
    };

    // Load Mappls script
    const loadMapplsScript = () => {
      if (window.mappls) {
        initMap();
        return;
      }

      const script = document.createElement('script');
      script.src = `https://sdk.mappls.com/map/sdk/web?v=3.0&access_token=${process.env.NEXT_PUBLIC_MAPPLS_API_KEY}/map_sdk?v=3.0&layer=vector`;
      script.async = true;
      script.onload = initMap;
      script.onerror = () => {
        setError('Failed to load Mappls SDK');
        setLoading(false);
      };
      document.head.appendChild(script);

      // Load CSS
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = `https://sdk.mappls.com/map/sdk/web?v=3.0&access_token=${process.env.NEXT_PUBLIC_MAPPLS_API_KEY}`;
      document.head.appendChild(link);
    };

    loadMapplsScript();

    return () => {
      if (mapInstance) {
        mapInstance.remove();
      }
    };
  }, []);

  // Add markers and route when map is ready
  useEffect(() => {
    if (!mapInstance || !orders.length) return;

    // Clear existing markers and polyline
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];
    if (polylineRef.current) {
      polylineRef.current.remove();
    }

    const ordersWithCoords = orders.filter(o => o.delivery_lat && o.delivery_lng);
    if (ordersWithCoords.length === 0) return;

    // Add warehouse marker
    const warehouseMarker = new window.mappls.marker({
      map: mapInstance,
      position: { lat: warehouseLocation.lat, lng: warehouseLocation.lng },
      icon: {
        html: `<div style="background: #10B981; color: white; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">🏭</div>`,
        width: 40,
        height: 40,
        offset: [0, -20]
      },
      popupHtml: `<div style="padding: 8px;"><strong>${warehouseLocation.name}</strong></div>`,
      popupOptions: { openPopup: false }
    });
    markersRef.current.push(warehouseMarker);

    // Add order markers
    ordersWithCoords.forEach((order, idx) => {
      const isSelected = order.id === selectedOrderId;
      
      const marker = new window.mappls.marker({
        map: mapInstance,
        position: { lat: order.delivery_lat, lng: order.delivery_lng },
        icon: {
          html: `<div style="background: ${isSelected ? '#3B82F6' : '#EF4444'}; color: white; width: 35px; height: 35px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); font-size: 14px;">${idx + 1}</div>`,
          width: 35,
          height: 35,
          offset: [0, -17.5]
        },
        popupHtml: `
          <div style="padding: 12px; min-width: 200px;">
            <strong style="font-size: 14px;">${order.customer_name}</strong>
            <p style="font-size: 12px; color: #666; margin: 4px 0;">${order.delivery_address}</p>
            <p style="font-size: 11px; color: #999; margin-top: 4px;">Stop #${idx + 1}</p>
          </div>
        `,
        popupOptions: { openPopup: isSelected }
      });

      marker.on('click', () => {
        onOrderSelect?.(order.id);
      });

      markersRef.current.push(marker);
    });

    // Draw route polyline
    const routeCoordinates = [
      { lat: warehouseLocation.lat, lng: warehouseLocation.lng },
      ...ordersWithCoords.map(o => ({ lat: o.delivery_lat!, lng: o.delivery_lng! }))
    ];

    const polyline = new window.mappls.Polyline({
      map: mapInstance,
      path: routeCoordinates,
      strokeColor: '#3B82F6',
      strokeOpacity: 0.6,
      strokeWeight: 4,
      fitbounds: true,
      fitboundOptions: { padding: 50 }
    });
    polylineRef.current = polyline;

  }, [mapInstance, orders, selectedOrderId]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" />
          <p className="text-sm text-gray-600">Loading map...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50">
        <div className="text-center text-red-600">
          <p className="font-medium">{error}</p>
          <p className="text-sm mt-2">Please check your Mappls API key</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative">
      <div ref={mapRef} className="w-full h-full" />
      
      {/* Order count badge */}
      {orders.length > 0 && (
        <div className="absolute top-4 left-4 bg-white rounded-lg shadow-md px-3 py-2 text-sm">
          <span className="font-semibold text-gray-700">{orders.length} stops</span>
        </div>
      )}
    </div>
  );
};