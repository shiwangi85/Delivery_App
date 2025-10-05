"use client"
import React, { useState } from 'react';
import { useOrders } from '@/hooks/useOrders';
import { startNavigation } from '@/utils/navigation';
import { getRecentPendingOrders, getHistoryOrders } from '@/utils/orderFilters';
import type { FilterType, SortMode, ViewType } from '@/lib/types';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { FilterTabs } from '@/components/dashboard/FilterTabs';
import { ConnectionStatus } from '@/components/dashboard/ConnectionStatus';
import { OlderOrdersToggle } from '@/components/dashboard/OlderOrdersToggle';
import { OrdersList } from '@/components/dashboard/OrdersList';
import { BottomNavigation } from '@/components/dashboard/BottomNavigation';
import ViewMode from '@/components/dashboard/ViewMode';
import { X } from 'lucide-react';
import { calculateDistance, WAREHOUSE } from '@/lib/helper';
import { MapplsMap } from '@/components/dashboard/MapView';

export default function DeliveryApp() {
  const [view, setView] = useState<ViewType>('list');
  const [filter, setFilter] = useState<FilterType>('all');
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [showOlderPending, setShowOlderPending] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [openMap, setIsOpenMap] = useState<boolean>(false);
  const [sortMode, setSortMode] = useState<SortMode>('optimal');

  const { orders, loading, refreshing, isSupabaseConnected, handleRefresh, updateOrderStatus } = useOrders(filter);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => 
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Prepare filtered lists
  const allPendingOrders = orders.filter((o) => o.status === 'pending');
  const pendingOrders = getRecentPendingOrders(orders);
  const historyOrders = getHistoryOrders(orders);

  const shownOrders = filter === 'all' ? orders : filter === 'pending' ? (showOlderPending ? allPendingOrders : pendingOrders) : filter === 'history' ? historyOrders : orders.filter((o) => o.status === filter);

  // Handle navigation - now updates view instead of opening new tab
  const handleNavigateToOrder = (order: any) => {
    setSelectedOrderId(order.id);
    // setView('map');
    setIsOpenMap(true);
    // Smooth scroll to map on mobile
    setTimeout(() => {
      document.getElementById('map')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  
  // Calculate total distance
  const totalDistance = shownOrders.reduce((total, order, index) => {
    if (index === 0) {
      return calculateDistance(
        WAREHOUSE.lat, 
        WAREHOUSE.lng, 
        order.delivery_lat!, 
        order.delivery_lng!
      );
    }
    const prevOrder = shownOrders[index - 1];
    return total + calculateDistance(
      prevOrder.delivery_lat!, 
      prevOrder.delivery_lng!,
      order.delivery_lat!, 
      order.delivery_lng!
    );
  }, 0);


  // Add this function before sortedOrders useMemo
  const optimizeRoute = (ordersList: any[]) => {
    if (ordersList.length === 0) return [];
    
    const optimized: any[] = [];
    const remaining = [...ordersList].filter(o => o.delivery_lat && o.delivery_lng);
    let currentLat = WAREHOUSE.lat;
    let currentLng = WAREHOUSE.lng;
    
    while (remaining.length > 0) {
      let nearestIndex = 0;
      let minDistance = Infinity;
      
      for (let i = 0; i < remaining.length; i++) {
        const dist = calculateDistance(
          currentLat, 
          currentLng, 
          remaining[i].delivery_lat!, 
          remaining[i].delivery_lng!
        );
        
        if (dist < minDistance) {
          minDistance = dist;
          nearestIndex = i;
        }
      }
      
      const nearest = remaining.splice(nearestIndex, 1)[0];
      optimized.push(nearest);
      currentLat = nearest.delivery_lat;
      currentLng = nearest.delivery_lng;
    }
    
    return optimized;
  };

  // Then update the sortedOrders useMemo:
  const sortedOrders = React.useMemo(() => {
    if (!shownOrders.length) return [];

    const copy = [...shownOrders];

    switch (sortMode) {
      case 'time':
        return copy.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      case 'distance':
        return copy.sort((a, b) => {
          const distA = calculateDistance(WAREHOUSE.lat, WAREHOUSE.lng, a.delivery_lat!, a.delivery_lng!);
          const distB = calculateDistance(WAREHOUSE.lat, WAREHOUSE.lng, b.delivery_lat!, b.delivery_lng!);
          return distA - distB;
        });
      case 'optimal':
        return optimizeRoute(copy);  // ✅ Now uses actual optimization
      default:
        return copy;
    }
  }, [shownOrders, sortMode]);


  return (
    <main className="min-h-screen bg-gray-100 pb-20">
      <DashboardHeader 
        orderCount={orders.length}
        onRefresh={handleRefresh}
        refreshing={refreshing}
      />

      <FilterTabs
        activeFilter={filter}
        onFilterChange={setFilter}
      />
      
      <div className='flex w-full h-[90vh]'>
        <div className='w-full'>
          {filter !== 'all' && (
            <ViewMode 
              sortMode={sortMode} 
              setSortMode={setSortMode} 
              sortedOrders={sortedOrders} 
              totalDistance={totalDistance} 
            />
          )}
        
          <div className='flex flex-col md:flex-row w-full gap-2 p-2'>
            {/* Mobile Map */}
            {openMap && (
              <div 
                id='map'
                className='flex relative md:hidden w-full rounded-lg bg-white shadow-md overflow-hidden'
                style={{ minHeight: '400px', height: '50vh' }}
              >
                <button 
                  onClick={() => setIsOpenMap(false)}
                  className="absolute top-2 right-2 z-10 bg-white rounded-full p-1 shadow-lg hover:bg-gray-100"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
                <MapplsMap
                  orders={sortedOrders}
                  warehouseLocation={WAREHOUSE}
                  selectedOrderId={selectedOrderId}
                  onOrderSelect={setSelectedOrderId}
                />
              </div>
            )}

            {/* List view */}
            <div className={`${view === 'list' ? 'block' : 'hidden md:block'} flex-1`}>
              <div className="space-y-3">
                <ConnectionStatus isConnected={isSupabaseConnected} />

                {filter === 'pending' && 
                pendingOrders.length === 0 && 
                allPendingOrders.length > 0 && (
                  <OlderOrdersToggle 
                    showOlder={showOlderPending}
                    onToggle={() => setShowOlderPending((s) => !s)}
                  />
                )}

                <OrdersList
                  orders={sortedOrders}
                  loading={loading}
                  expandedIds={expandedIds}
                  onToggleExpand={toggleExpand}
                  onNavigate={handleNavigateToOrder}
                  onMarkDelivered={(id) => updateOrderStatus(id, 'delivered')}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Map */}
        {openMap && (
          <div 
            id='map-desktop'
            className='hidden m-2 relative md:flex md:w-5/12 lg:w-5/12 rounded-lg bg-white shadow-md overflow-hidden'
            style={{ minHeight: '600px' }}
          >
            <button 
              onClick={() => setIsOpenMap(false)}
              className="absolute top-2 right-2 z-10 bg-white rounded-full p-1 shadow-lg hover:bg-gray-100"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
            <MapplsMap
              orders={sortedOrders}
              warehouseLocation={WAREHOUSE}
              selectedOrderId={selectedOrderId}
              onOrderSelect={setSelectedOrderId}
            />
          </div>
        )}
      </div>
      
      <BottomNavigation
        activeView={view}
        onViewChange={setView}
      />
    </main>
  );
}