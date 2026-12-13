"use client";

import useSWR from "swr";
import { Clock, CheckCircle2, ChefHat, UtensilsCrossed } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { EmptyState } from "@/components/shared/empty-state";
import type { IOrder, ApiResponse } from "@/types";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const statusConfig: Record<
  string,
  { label: string; icon: React.ElementType; className: string }
> = {
  pending: {
    label: "Pending",
    icon: Clock,
    className: "bg-amber-100 text-amber-800 border-amber-200",
  },
  preparing: {
    label: "Preparing",
    icon: ChefHat,
    className: "bg-blue-100 text-blue-800 border-blue-200",
  },
  served: {
    label: "Served",
    icon: UtensilsCrossed,
    className: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    className: "bg-gray-100 text-gray-800 border-gray-200",
  },
};

export default function ActiveOrdersPage() {
  const { data, isLoading } = useSWR<ApiResponse<IOrder[]>>(
    "/api/orders?status=pending",
    fetcher,
    { refreshInterval: 5000 }
  );
  const { data: preparingData } = useSWR<ApiResponse<IOrder[]>>(
    "/api/orders?status=preparing",
    fetcher,
    { refreshInterval: 5000 }
  );
  const { data: servedData } = useSWR<ApiResponse<IOrder[]>>(
    "/api/orders?status=served",
    fetcher,
    { refreshInterval: 5000 }
  );

  const allOrders = [
    ...(data?.data || []),
    ...(preparingData?.data || []),
    ...(servedData?.data || []),
  ];

  if (isLoading) return <LoadingSpinner />;

  if (allOrders.length === 0) {
    return (
      <div className="p-6">
        <EmptyState
          title="No Active Orders"
          description="There are no active orders right now. Go to Tables to take a new order."
        />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground font-serif">
          Active Orders
        </h1>
        <p className="mt-1 text-muted-foreground">
          {allOrders.length} active order{allOrders.length !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {allOrders.map((order) => {
          const config = statusConfig[order.status] || statusConfig.pending;
          const StatusIcon = config.icon;
          const table =
            typeof order.table === "string" ? null : order.table;

          return (
            <div
              key={order._id}
              className="overflow-hidden rounded-xl border border-border bg-card"
            >
              <div className="flex items-center justify-between border-b border-border bg-muted/50 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-foreground">
                    Table {table?.number || "?"}
                  </span>
                  {order.orderType === "waiter-assisted" && (
                    <Badge variant="secondary" className="text-[10px]">
                      Waiter
                    </Badge>
                  )}
                </div>
                <Badge
                  className={cn(
                    "flex items-center gap-1 border",
                    config.className
                  )}
                >
                  <StatusIcon className="h-3 w-3" />
                  {config.label}
                </Badge>
              </div>
              <div className="p-4">
                <div className="flex flex-col gap-2">
                  {order.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-foreground">
                        {item.quantity}x {item.name}
                      </span>
                      <span className="text-muted-foreground">
                        Rs. {(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                {order.notes && (
                  <p className="mt-3 rounded-lg bg-muted/50 p-2 text-xs text-muted-foreground italic">
                    Note: {order.notes}
                  </p>
                )}
                <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                  <span className="text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleTimeString()}
                  </span>
                  <span className="text-base font-bold text-primary">
                    Rs. {order.totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
