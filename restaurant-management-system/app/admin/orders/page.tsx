"use client";

import { useState } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { EmptyState } from "@/components/shared/empty-state";
import { toast } from "sonner";
import { ClipboardList, Clock, ChefHat, CheckCircle2, XCircle, HandPlatter } from "lucide-react";
import { cn } from "@/lib/utils";
import type { IOrder, ApiResponse, OrderStatus } from "@/types";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const statusConfig: Record<OrderStatus, { label: string; color: string; icon: React.ElementType }> = {
  pending: { label: "Pending", color: "bg-amber-100 text-amber-800 border-amber-200", icon: Clock },
  preparing: { label: "Preparing", color: "bg-blue-100 text-blue-800 border-blue-200", icon: ChefHat },
  served: { label: "Served", color: "bg-green-100 text-green-800 border-green-200", icon: CheckCircle2 },
  completed: { label: "Completed", color: "bg-emerald-100 text-emerald-800 border-emerald-200", icon: CheckCircle2 },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-800 border-red-200", icon: XCircle },
};

const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: "preparing",
  preparing: "served",
  served: "completed",
};

export default function OrdersPage() {
  const [filter, setFilter] = useState("all");
  const { data, isLoading, mutate } = useSWR<ApiResponse<IOrder[]>>(
    `/api/orders${filter !== "all" ? `?status=${filter}` : ""}`,
    fetcher,
    { refreshInterval: 10000 }
  );

  const orders = data?.data || [];

  async function updateOrderStatus(orderId: string, status: OrderStatus) {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Order marked as ${status}`);
        mutate();
      } else {
        toast.error(data.error);
      }
    } catch {
      toast.error("Failed to update order");
    }
  }

  if (isLoading) return <LoadingSpinner text="Loading orders..." />;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-serif font-bold text-foreground">Order Management</h2>
          <p className="text-sm text-muted-foreground">{orders.length} orders</p>
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Orders</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="preparing">Preparing</SelectItem>
            <SelectItem value="served">Served</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No orders found"
          description={filter !== "all" ? "No orders with this status. Try a different filter." : "No orders have been placed yet."}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {orders.map((order) => {
            const config = statusConfig[order.status];
            const StatusIcon = config.icon;
            const next = nextStatus[order.status];
            const tableName =
              typeof order.table === "object" && order.table
                ? `Table ${order.table.number}`
                : "Unknown Table";

            return (
              <Card key={order._id} className={cn(order.status === "pending" && "ring-2 ring-amber-300")}>
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <div className="flex flex-col gap-0.5">
                    <CardTitle className="text-base font-semibold">{tableName}</CardTitle>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {order.orderType === "waiter-assisted" && (
                      <Badge variant="outline" className="text-xs gap-1">
                        <HandPlatter className="h-3 w-3" />
                        Waiter
                      </Badge>
                    )}
                    <Badge className={cn("gap-1", config.color)}>
                      <StatusIcon className="h-3 w-3" />
                      {config.label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  {/* Items */}
                  <div className="flex flex-col gap-1.5">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <span className="text-foreground">
                          {item.quantity}x {item.name}
                        </span>
                        <span className="text-muted-foreground">
                          {"Rs. " + (item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Notes */}
                  {order.notes && (
                    <p className="text-xs text-muted-foreground italic rounded bg-muted p-2">
                      {order.notes}
                    </p>
                  )}

                  {/* Total */}
                  <div className="flex items-center justify-between border-t border-border pt-2">
                    <span className="text-sm font-semibold text-foreground">Total</span>
                    <span className="text-sm font-bold text-foreground">
                      {"Rs. " + order.totalAmount}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    {next && (
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => updateOrderStatus(order._id, next)}
                      >
                        {"Mark as " + statusConfig[next].label}
                      </Button>
                    )}
                    {order.status !== "completed" && order.status !== "cancelled" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive"
                        onClick={() => updateOrderStatus(order._id, "cancelled")}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
