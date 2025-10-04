
"use client"
import { OrderList } from "@/components/order-list"
import { MapView } from "@/components/map-view"
import { Header } from "@/components/header"
import type { Order } from "@/lib/types"
import { getSupabase, getSupabaseOther } from "@/lib/supabase"
import React, { useState, useEffect } from 'react';
import { Package, MapPin, Phone, User, Navigation, CheckCircle, Clock, AlertCircle, Map, RefreshCw, ShoppingBag, ChevronDown, ChevronUp } from 'lucide-react';

export default function DeliveryApp() {
  // Use `any[]` because the UI renders extended fields from the DB (order_items, email, totals)
  const [orders, setOrders] = useState<any[]>([]);
  const [view, setView] = useState('list');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedIds, setExpandedIds] = useState<string[]>([])
  const [showOlderPending, setShowOlderPending] = useState(false)

  // Local client for Supabase (prefer optional secondary project)
  const supabaseClient = (() => {
    try {
      // getSupabaseOther may be undefined if not exported in this environment
      // @ts-ignore
      const other = typeof getSupabaseOther !== "undefined" ? getSupabaseOther() : null
      return other ?? getSupabase()
    } catch (e) {
      return getSupabase()
    }
  })()

  const isSupabaseConnected = Boolean(supabaseClient)

  useEffect(() => {
    fetchOrders()

    // Create real-time subscription if supabase client available
    const supabaseOther = getSupabaseOther ? getSupabaseOther() : null
    const supabaseClient = supabaseOther ?? getSupabase()

    let subscription: any | null = null
    if (supabaseClient) {
      try {
        subscription = supabaseClient
          .channel("orders_channel")
          .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => {
            fetchOrders()
          })
          .subscribe()
      } catch (e) {
        console.warn("[v0] Failed to create supabase subscription:", e)
      }
    }

    return () => {
      if (subscription && typeof subscription.unsubscribe === "function") {
        try {
          subscription.unsubscribe()
        } catch (e) {
          /* noop */
        }
      }
    }
  }, [filter]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const fetchOrders = async (): Promise<void> => {
    if (!refreshing) setLoading(true);
    try {
      // Fetch orders with order_items
      const supabaseOther = getSupabaseOther ? getSupabaseOther() : null
      const supabaseClient = supabaseOther ?? getSupabase()
      if (!supabaseClient) {
        console.warn("[v0] Supabase not available for fetching orders")
        setOrders([])
        return
      }

      let query = supabaseClient
        .from("orders")
        .select(
          `*, order_items(id, product_id, quantity, price, products(title, image, price))`
        )
        .order("created_at", { ascending: true })

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

  const { data, error } = await query;
      
      if (error) {
        console.error('Supabase error:', error);
        return;
      }

      const fetched = (data as any[]) || []
      console.log(`[v0] fetched orders: total=${fetched.length}`)
      setOrders(fetched)

      // auto-show older pending if user is on pending tab and there are older pending orders
      try {
        const allPending = fetched.filter((o) => o.status === 'pending')
        const twoDaysAgoLocal = Date.now() - 2 * 24 * 60 * 60 * 1000
        const recentPending = allPending.filter((o) => new Date(o.created_at).getTime() >= twoDaysAgoLocal)
        if (filter === 'pending' && recentPending.length === 0 && allPending.length > 0) {
          console.log(`[v0] pending tab has no recent items, auto-showing older pending (${allPending.length})`)
          setShowOlderPending(true)
        }
      } catch (e) {
        /* ignore parsing errors */
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const updateOrderStatus = async (orderId: string, newStatus: string): Promise<void> => {
    try {
      const supabaseOther = getSupabaseOther ? getSupabaseOther() : null
      const supabaseClient = supabaseOther ?? getSupabase()
      if (!supabaseClient) throw new Error('Supabase client not available')

      const { error } = await supabaseClient
        .from('orders')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', orderId)

      if (error) throw error;
      fetchOrders();
    } catch (error) {
      console.error('Error updating order:', error);
      alert('Failed to update order status');
    }
  };

  const startNavigation = (order: any) => {
    // Prefer latitude/longitude if available
    if (order?.delivery_lat && order?.delivery_lng) {
      const lat = order.delivery_lat
      const lng = order.delivery_lng
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, "_blank")
      return
    }

    const addressParts = [order?.delivery_address, order?.delivery_city, order?.delivery_state, order?.delivery_zip_code].filter(Boolean)
    const fullAddress = addressParts.join(", ")
    const encodedAddress = encodeURIComponent(fullAddress)
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`, "_blank")
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'processing': return 'bg-blue-500';
      case 'shipped': return 'bg-purple-500';
      case 'delivered': return 'bg-green-500';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-5 h-5" />;
      case 'processing': 
      case 'shipped': return <Navigation className="w-5 h-5" />;
      case 'delivered': return <CheckCircle className="w-5 h-5" />;
      default: return <AlertCircle className="w-5 h-5" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // prepare filtered lists for rendering (only 2 days for pending)
  const twoDaysAgo = Date.now() - 2 * 24 * 60 * 60 * 1000
  const allPendingOrders = orders.filter((o: any) => o.status === 'pending')
  const pendingOrders = allPendingOrders.filter((o: any) => new Date(o.created_at).getTime() >= twoDaysAgo)
  const historyOrders = orders.filter((o: any) => new Date(o.created_at).getTime() < twoDaysAgo || o.status === 'delivered')
  const shown = filter === 'all'
    ? orders
    : filter === 'pending'
    ? showOlderPending ? allPendingOrders : pendingOrders
    : filter === 'history'
    ? historyOrders
    : orders.filter((o: any) => o.status === filter)

  return (
    <div className="min-h-screen bg-gray-100 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 sticky top-0 z-20 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Package className="w-7 h-7" />
              Delivery Dashboard
            </h1>
            <p className="text-sm text-blue-100 mt-1">{orders.length} orders</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="bg-white/20 p-2 rounded-lg active:bg-white/30 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white shadow-sm sticky top-20 z-10">
        <div className="flex overflow-x-auto">
          {['all', 'pending', 'delivered', 'history'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`flex-1 min-w-max px-4 py-3 text-sm font-medium capitalize transition-colors ${
                filter === tab
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                  : 'text-gray-600 border-b-2 border-transparent'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List View */}
      {view === 'list' && (
        <div className="p-4 space-y-3">
            {/* Connection status */}
            <div className={`p-2 rounded text-sm ${isSupabaseConnected ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'}`}>
              {isSupabaseConnected ? 'Connected to Supabase' : 'Supabase not connected — showing local data or nothing'}
            </div>

            {/* If pending is empty but there are older pending orders, allow showing them */}
            {filter === 'pending' && pendingOrders.length === 0 && allPendingOrders.length > 0 && (
              <div className="p-2 bg-yellow-50 rounded flex items-center justify-between">
                <div className="text-sm text-yellow-800">No recent pending orders (last 2 days).</div>
                <button onClick={() => setShowOlderPending((s) => !s)} className="text-sm underline text-yellow-800">
                  {showOlderPending ? 'Hide older pending' : 'Show older pending'}
                </button>
              </div>
            )}

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <Package className="w-16 h-16 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No orders found</p>
              <p className="text-sm text-gray-400 mt-1">Orders will appear here</p>
            </div>
          ) : (
            <>
            {shown.map((order: any) => {
              const expanded = expandedIds.includes(order.id)
              return (
                <div key={order.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                  <div className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-8 rounded ${order.status === 'pending' ? 'bg-yellow-400' : order.status === 'delivered' ? 'bg-green-500' : 'bg-gray-400'}`} />
                      <div>
                        <div className="text-sm font-semibold text-gray-900">{order.customer_name}</div>
                        <div className="text-xs text-gray-500">{order.order_number || `#${order.id.slice(0,8)}`}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button onClick={() => toggleExpand(order.id)} className="p-2">
                        {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                      <button onClick={() => startNavigation(order)} className="bg-blue-600 text-white px-3 py-1 rounded text-sm">
                        Navigate
                      </button>
                      {order.status === 'pending' && (
                        <button onClick={() => updateOrderStatus(order.id, 'delivered')} className="bg-green-600 text-white px-3 py-1 rounded text-sm">
                          Done Delivery
                        </button>
                      )}
                    </div>
                  </div>

                  {expanded && (
                    <div className="p-3 border-t">
                      <div className="text-sm text-gray-700">{order.delivery_address}</div>
                      <div className="text-xs text-gray-500 mt-1">{order.customer_phone}</div>
                      <div className="mt-2">
                        <button onClick={() => startNavigation(order)} className="text-sm bg-blue-600 text-white px-2 py-1 rounded">
                          Navigate to address
                        </button>
                      </div>
                      {order.order_items && (
                        <div className="mt-2">
                          {order.order_items.map((item: any) => (
                            <div key={item.id} className="flex items-center gap-2 text-sm py-1">
                              <div className="flex-1">{item.products?.title || item.product_name}</div>
                              <div className="text-xs text-gray-600">{item.quantity} × {formatCurrency(item.price || item.products?.price || 0)}</div>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="mt-3 text-xs text-gray-600">Ordered: {new Date(order.created_at).toLocaleString()}</div>
                    </div>
                  )}
                </div>
              )
            })}
            </>
          )}
        </div>
      )}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-20">
        <div className="flex">
          <button
            onClick={() => setView('list')}
            className={`flex-1 flex flex-col items-center gap-1 py-3 text-sm font-medium transition-colors ${
              view === 'list' 
                ? 'text-blue-600 bg-blue-50' 
                : 'text-gray-600'
            }`}
          >
            <Package className="w-5 h-5" />
            <span>Orders</span>
          </button>
          <button
            onClick={() => setView('map')}
            className={`flex-1 flex flex-col items-center gap-1 py-3 text-sm font-medium transition-colors ${
              view === 'map' 
                ? 'text-blue-600 bg-blue-50' 
                : 'text-gray-600'
            }`}
          >
            <Map className="w-5 h-5" />
            <span>Map View</span>
          </button>
        </div>
      </nav>
    </div>
  );
}