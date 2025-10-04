"use client"

import type { Order } from "@/lib/types"
import { useEffect, useRef, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Navigation, X, Phone, Package } from "lucide-react"

interface MapViewProps {
  orders: Order[]
  selectedOrder: Order | null
  onSelectOrder: (order: Order) => void
}

declare global {
  interface Window {
    google: any
    initMap: () => void
  }
}

export function MapView({ orders, selectedOrder, onSelectOrder }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const markersRef = useRef<any[]>([])
  const [mapLoaded, setMapLoaded] = useState(false)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)

  // Load Google Maps script
  useEffect(() => {
    if (window.google) {
      setMapLoaded(true)
      return
    }

    const script = document.createElement("script")
    script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "YOUR_API_KEY"}&libraries=places`
    script.async = true
    script.defer = true
    script.onload = () => setMapLoaded(true)
    document.head.appendChild(script)

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script)
      }
    }
  }, [])

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
        },
        (error) => {
          console.log("[v0] Geolocation error:", error)
          // Default to Bangalore center
          setUserLocation({ lat: 12.9716, lng: 77.5946 })
        },
      )
    } else {
      // Default to Bangalore center
      setUserLocation({ lat: 12.9716, lng: 77.5946 })
    }
  }, [])

  // Initialize map
  useEffect(() => {
    if (!mapLoaded || !mapRef.current || !userLocation || !window.google) return

    const map = new window.google.maps.Map(mapRef.current, {
      center: userLocation,
      zoom: 12,
      styles: [
        {
          featureType: "poi",
          elementType: "labels",
          stylers: [{ visibility: "off" }],
        },
      ],
      mapTypeControl: false,
      fullscreenControl: false,
      streetViewControl: false,
    })

    mapInstanceRef.current = map

    // Add user location marker
    new window.google.maps.Marker({
      position: userLocation,
      map: map,
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 8,
        fillColor: "#4285F4",
        fillOpacity: 1,
        strokeColor: "#ffffff",
        strokeWeight: 2,
      },
      title: "Your Location",
    })
  }, [mapLoaded, userLocation])

  // Add order markers
  useEffect(() => {
    if (!mapInstanceRef.current || !window.google) return

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.setMap(null))
    markersRef.current = []

    const bounds = new window.google.maps.LatLngBounds()

    // Add user location to bounds
    if (userLocation) {
      bounds.extend(userLocation)
    }

    orders.forEach((order) => {
      if (!order.latitude || !order.longitude) return

      const position = { lat: order.latitude, lng: order.longitude }
      bounds.extend(position)

      const priorityColors = {
        urgent: "#ef4444",
        high: "#f97316",
        normal: "#3b82f6",
      }

      const marker = new window.google.maps.Marker({
        position,
        map: mapInstanceRef.current,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 10,
          fillColor: priorityColors[order.priority],
          fillOpacity: 1,
          strokeColor: "#ffffff",
          strokeWeight: 2,
        },
        title: order.customer_name,
      })

      marker.addListener("click", () => {
        onSelectOrder(order)
      })

      markersRef.current.push(marker)
    })

    // Fit map to show all markers
    if (orders.length > 0) {
      mapInstanceRef.current.fitBounds(bounds)
    }
  }, [orders, userLocation])

  // Center on selected order
  useEffect(() => {
    if (selectedOrder && selectedOrder.latitude && selectedOrder.longitude && mapInstanceRef.current) {
      mapInstanceRef.current.panTo({
        lat: selectedOrder.latitude,
        lng: selectedOrder.longitude,
      })
      mapInstanceRef.current.setZoom(15)
    }
  }, [selectedOrder])

  const handleNavigate = (order: Order) => {
    if (!order.latitude || !order.longitude) return

    // Open Google Maps navigation
    const url = `https://www.google.com/maps/dir/?api=1&destination=${order.latitude},${order.longitude}&travelmode=driving`
    window.open(url, "_blank")
  }

  const priorityColors = {
    urgent: "bg-red-500 text-white",
    high: "bg-orange-500 text-white",
    normal: "bg-blue-500 text-white",
  }

  return (
    <div className="h-full relative">
      <div ref={mapRef} className="w-full h-full" />

      {/* Selected Order Card */}
      {selectedOrder && (
        <Card className="absolute bottom-4 left-4 right-4 p-4 shadow-lg">
          <div className="space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-foreground">{selectedOrder.customer_name}</h3>
                  <Badge className={priorityColors[selectedOrder.priority]}>
                    {selectedOrder.priority.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{selectedOrder.order_number}</p>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onSelectOrder(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Package className="h-4 w-4 text-muted-foreground" />
              <span className="text-foreground">
                {selectedOrder.product_name} × {selectedOrder.quantity}
              </span>
            </div>

            <p className="text-sm text-foreground">{selectedOrder.delivery_address}</p>

            {selectedOrder.notes && (
              <p className="text-xs text-muted-foreground italic border-l-2 border-border pl-2">
                {selectedOrder.notes}
              </p>
            )}

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 bg-transparent"
                onClick={() => (window.location.href = `tel:${selectedOrder.customer_phone}`)}
              >
                <Phone className="h-4 w-4 mr-1" />
                Call
              </Button>
              <Button
                size="sm"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() => handleNavigate(selectedOrder)}
              >
                <Navigation className="h-4 w-4 mr-1" />
                Navigate
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Map Legend */}
      <Card className="absolute top-4 right-4 p-3 shadow-lg">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-red-500" />
            <span className="text-xs text-foreground">Urgent</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-orange-500" />
            <span className="text-xs text-foreground">High</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-blue-500" />
            <span className="text-xs text-foreground">Normal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-blue-400" />
            <span className="text-xs text-foreground">You</span>
          </div>
        </div>
      </Card>
    </div>
  )
}
