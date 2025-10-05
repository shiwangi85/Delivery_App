import { useState, useEffect } from 'react';
import { Order, FilterType } from '@/lib/types';
import { getSupabase, getSupabaseOther } from '@/lib/supabase';
import { geocodeOrders } from '@/utils/geoCode';

export const useOrders = (filter: FilterType) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [geocoding, setGeocoding] = useState(false); // Add this state

  const supabaseClient = (() => {
    try {
      const other = typeof getSupabaseOther !== "undefined" ? getSupabaseOther() : null;
      return other ?? getSupabase();
    } catch (e) {
      return getSupabase();
    }
  })();

  const isSupabaseConnected = Boolean(supabaseClient);

  const fetchOrders = async (): Promise<void> => {
    if (!refreshing) setLoading(true);
    
    try {
      const supabaseOther = getSupabaseOther ? getSupabaseOther() : null;
      const client = supabaseOther ?? getSupabase();
      
      if (!client) {
        console.warn("[v0] Supabase not available for fetching orders");
        setOrders([]);
        return;
      }

      let query = client
        .from("orders")
        .select(
          `*, order_items(id, product_id, quantity, price, products(title, image, price))`
        )
        .order("created_at", { ascending: true });

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data, error } = await query;
      
      if (error) {
        console.error('Supabase error:', error);
        return;
      }

      let fetched = (data as Order[]) || [];
      console.log(`[v0] fetched orders: total=${fetched.length}`);
      
      // -----------------------------  ADD GEOCODING HERE
      const ordersNeedingGeocode = fetched.filter(
        o => !o.delivery_lat || !o.delivery_lng
      );
      
      if (ordersNeedingGeocode.length > 0) {
        setGeocoding(true);
        console.log(`[v0] geocoding ${ordersNeedingGeocode.length} orders...`);
        
        try {
          fetched = await geocodeOrders(fetched);
        } catch (geocodeError) {
          console.error('Geocoding error:', geocodeError);
          // Continue without geocoding if it fails
        }
        
        setGeocoding(false);
      }
      
      setOrders(fetched);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setGeocoding(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const updateOrderStatus = async (orderId: string, newStatus: string): Promise<void> => {
    try {
      const supabaseOther = getSupabaseOther ? getSupabaseOther() : null;
      const client = supabaseOther ?? getSupabase();
      
      if (!client) throw new Error('Supabase client not available');

      const { error } = await client
        .from('orders')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', orderId);

      if (error) throw error;
      fetchOrders();
    } catch (error) {
      console.error('Error updating order:', error);
      alert('Failed to update order status');
    }
  };

  useEffect(() => {
    fetchOrders();

    const supabaseOther = getSupabaseOther ? getSupabaseOther() : null;
    const client = supabaseOther ?? getSupabase();

    let subscription: any | null = null;
    
    if (client) {
      try {
        subscription = client
          .channel("orders_channel")
          .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => {
            fetchOrders();
          })
          .subscribe();
      } catch (e) {
        console.warn("[v0] Failed to create supabase subscription:", e);
      }
    }

    return () => {
      if (subscription && typeof subscription.unsubscribe === "function") {
        try {
          subscription.unsubscribe();
        } catch (e) {
          /* noop */
        }
      }
    };
  }, [filter]);

  return {
    orders,
    loading,
    refreshing,
    isSupabaseConnected,
    handleRefresh,
    updateOrderStatus,
    fetchOrders
  };
};