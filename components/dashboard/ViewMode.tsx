import { Order, SortMode } from '@/lib/types'
import { Clock, Filter, Navigation, TrendingUp } from 'lucide-react'
import React, { useState } from 'react'

interface ViewModeProps {
    sortMode: SortMode,
    setSortMode: (mode: SortMode) => void,
    sortedOrders: Order[],
    totalDistance?: number | undefined,

}

const ViewMode: React.FC<ViewModeProps> = ({
    sortMode,
    setSortMode,
    sortedOrders,
    totalDistance,
}) => {


    return (
      <div className="bg-white border-b p-3 space-y-3">
        {/* Sort Controls */}

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-700">Route Optimization:</span>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setSortMode('time')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              sortMode === 'time'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Clock className="w-3 h-3 inline mr-1" />
            Order Time
          </button>
          <button
            onClick={() => setSortMode('distance')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              sortMode === 'distance'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Navigation className="w-3 h-3 inline mr-1" />
            Nearest First
          </button>
          <button
            onClick={() => setSortMode('optimal')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              sortMode === 'optimal'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <TrendingUp className="w-3 h-3 inline mr-1" />
            Optimal Route
          </button>
        </div>
        
        {sortedOrders.length > 0 && (
          <div className="bg-blue-50 rounded-lg p-2 flex items-center gap-2 text-xs">
            <TrendingUp className="w-3 h-3 text-blue-600" />
            <span className="text-gray-700">
              Total route: <strong>{totalDistance?.toFixed(1)} km</strong> • {sortedOrders.length} stops
            </span>
          </div>
        )}
      </div>
  )
}

export default ViewMode