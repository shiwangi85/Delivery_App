"use client"

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import type { SortOption, FilterOption } from "@/components/order-list"

interface FilterSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  sortBy: SortOption
  filterBy: FilterOption
  onSortChange: (sort: SortOption) => void
  onFilterChange: (filter: FilterOption) => void
}

export function FilterSheet({ open, onOpenChange, sortBy, filterBy, onSortChange, onFilterChange }: FilterSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[400px]">
        <SheetHeader>
          <SheetTitle>Filter & Sort Orders</SheetTitle>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Sort Options */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold">Sort By</Label>
            <RadioGroup value={sortBy} onValueChange={(value) => onSortChange(value as SortOption)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="priority" id="sort-priority" />
                <Label htmlFor="sort-priority" className="font-normal cursor-pointer">
                  Priority (Urgent First)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="time" id="sort-time" />
                <Label htmlFor="sort-time" className="font-normal cursor-pointer">
                  Delivery Time (Earliest First)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="product" id="sort-product" />
                <Label htmlFor="sort-product" className="font-normal cursor-pointer">
                  Product Name (A-Z)
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Filter Options */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold">Filter By Priority</Label>
            <RadioGroup value={filterBy} onValueChange={(value) => onFilterChange(value as FilterOption)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="all" id="filter-all" />
                <Label htmlFor="filter-all" className="font-normal cursor-pointer">
                  All Orders
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="urgent" id="filter-urgent" />
                <Label htmlFor="filter-urgent" className="font-normal cursor-pointer">
                  <span className="flex items-center gap-2">
                    Urgent Only
                    <span className="inline-block h-2 w-2 rounded-full bg-red-500" />
                  </span>
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="high" id="filter-high" />
                <Label htmlFor="filter-high" className="font-normal cursor-pointer">
                  <span className="flex items-center gap-2">
                    High Priority
                    <span className="inline-block h-2 w-2 rounded-full bg-orange-500" />
                  </span>
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="normal" id="filter-normal" />
                <Label htmlFor="filter-normal" className="font-normal cursor-pointer">
                  <span className="flex items-center gap-2">
                    Normal Priority
                    <span className="inline-block h-2 w-2 rounded-full bg-blue-500" />
                  </span>
                </Label>
              </div>
            </RadioGroup>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
