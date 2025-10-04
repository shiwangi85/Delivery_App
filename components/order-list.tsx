"use client"

import type { Order } from "@/lib/types"
import { OrderCard } from "@/components/order-card"
import { Button } from "@/components/ui/button"
import { RefreshCw, Filter } from "lucide-react"
import { useState } from "react"
import { FilterSheet } from "@/components/filter-sheet"

interface OrderListProps {
  orders: Order[]
  onSelectOrder: (order: Order) => void
  onRefresh: () => void
  loading: boolean
}

export type SortOption = "priority" | "time" | "product"
export type FilterOption = "all" | "urgent" | "high" | "normal"

export function OrderList({ orders, onSelectOrder, onRefresh, loading }: OrderListProps) {
  const [sortBy, setSortBy] = useState<SortOption>("priority")
  const [filterBy, setFilterBy] = useState<FilterOption>("all")
  const [showFilters, setShowFilters] = useState(false)

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    if (filterBy === "all") return true
    return order.priority === filterBy
  })

  // Sort orders
  const sortedOrders = [...filteredOrders].sort((a, b) => {
    if (sortBy === "priority") {
      const priorityOrder = { urgent: 0, high: 1, normal: 2 }
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority]

      if (priorityDiff !== 0) return priorityDiff

      // Secondary sort by time
      if (a.scheduled_time && b.scheduled_time) {
        return new Date(a.scheduled_time).getTime() - new Date(b.scheduled_time).getTime()
      }
      return 0
    }

    if (sortBy === "time") {
      if (a.scheduled_time && b.scheduled_time) {
        return new Date(a.scheduled_time).getTime() - new Date(b.scheduled_time).getTime()
      }
      return 0
    }

    if (sortBy === "product") {
      return a.product_name.localeCompare(b.product_name)
    }

    return 0
  })

  // Group urgent orders
  const urgentOrders = sortedOrders.filter((o) => o.priority === "urgent")
  const otherOrders = sortedOrders.filter((o) => o.priority !== "urgent")

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 className="text-sm font-medium text-muted-foreground">Today's Deliveries</h2>
            <p className="text-xs text-muted-foreground">
              {filteredOrders.length} {filterBy !== "all" ? filterBy : ""} orders
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowFilters(true)} className="h-8 px-3">
              <Filter className="h-4 w-4 mr-1" />
              Filter
            </Button>
            <Button variant="ghost" size="sm" onClick={onRefresh} disabled={loading} className="h-8 px-2">
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>

        {sortedOrders.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No orders match your filters</p>
          </div>
        ) : (
          <>
            {urgentOrders.length > 0 && filterBy === "all" && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-1 w-1 rounded-full bg-red-500 animate-pulse" />
                  <h3 className="text-sm font-semibold text-red-600">Urgent Deliveries ({urgentOrders.length})</h3>
                </div>
                {urgentOrders.map((order) => (
                  <OrderCard key={order.id} order={order} onClick={() => onSelectOrder(order)} />
                ))}
              </div>
            )}

            {otherOrders.length > 0 && filterBy === "all" && (
              <div className="space-y-3 mt-6">
                <h3 className="text-sm font-semibold text-foreground">Scheduled Deliveries ({otherOrders.length})</h3>
                {otherOrders.map((order) => (
                  <OrderCard key={order.id} order={order} onClick={() => onSelectOrder(order)} />
                ))}
              </div>
            )}

            {filterBy !== "all" &&
              sortedOrders.map((order) => (
                <OrderCard key={order.id} order={order} onClick={() => onSelectOrder(order)} />
              ))}
          </>
        )}
      </div>

      <FilterSheet
        open={showFilters}
        onOpenChange={setShowFilters}
        sortBy={sortBy}
        filterBy={filterBy}
        onSortChange={setSortBy}
        onFilterChange={setFilterBy}
      />
    </div>
  )
}
