"use client";

import useSWR from "swr";
import Link from "next/link";
import { Users, Armchair } from "lucide-react";
import { cn } from "@/lib/utils";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { EmptyState } from "@/components/shared/empty-state";
import type { ITable, ApiResponse } from "@/types";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const statusColors: Record<string, string> = {
  available: "border-emerald-400 bg-emerald-50 text-emerald-800",
  occupied: "border-red-400 bg-red-50 text-red-800",
  reserved: "border-amber-400 bg-amber-50 text-amber-800",
};

const statusLabels: Record<string, string> = {
  available: "Available",
  occupied: "Occupied",
  reserved: "Reserved",
};

export default function WaiterDashboard() {
  const { data, isLoading } = useSWR<ApiResponse<ITable[]>>("/api/tables", fetcher, {
    refreshInterval: 5000,
  });

  const tables = data?.data || [];

  if (isLoading) return <LoadingSpinner />;

  if (tables.length === 0) {
    return (
      <div className="p-6">
        <EmptyState title="No Tables Found" description="No tables have been set up yet. Ask the admin to add tables." />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground font-serif">Select a Table</h1>
        <p className="text-muted-foreground mt-1">Tap on an available table to take an order for a customer</p>
      </div>

      {/* Status Legend */}
      <div className="mb-6 flex flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-emerald-400" />
          <span className="text-sm text-muted-foreground">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-400" />
          <span className="text-sm text-muted-foreground">Occupied</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <span className="text-sm text-muted-foreground">Reserved</span>
        </div>
      </div>

      {/* Table Grid - Large touch-friendly cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {tables.map((table) => {
          const isAvailable = table.status === "available";
          return (
            <Link
              key={table._id}
              href={isAvailable ? `/waiter/order/${table._id}` : "#"}
              className={cn(
                "relative flex flex-col items-center justify-center rounded-2xl border-2 p-6 transition-all",
                "min-h-[140px] sm:min-h-[160px]",
                statusColors[table.status],
                isAvailable
                  ? "cursor-pointer shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98]"
                  : "cursor-not-allowed opacity-70"
              )}
              onClick={(e) => !isAvailable && e.preventDefault()}
            >
              <Armchair className="mb-2 h-8 w-8 sm:h-10 sm:w-10" />
              <span className="text-xl font-bold sm:text-2xl">Table {table.number}</span>
              <span className="mt-1 text-sm font-medium">
                {statusLabels[table.status]}
              </span>
              <div className="mt-2 flex items-center gap-1 text-xs opacity-75">
                <Users className="h-3 w-3" />
                <span>{table.seats} seats</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
