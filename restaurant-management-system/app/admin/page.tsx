"use client";

import { useState } from "react";
import useSWR from "swr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { toast } from "sonner";
import {
  UtensilsCrossed,
  Tag,
  Armchair,
  ClipboardList,
  IndianRupee,
  CheckCircle2,
  AlertCircle,
  Database,
} from "lucide-react";
import type { DashboardStats, ApiResponse } from "@/types";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  description?: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-foreground">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function AdminDashboard() {
  const { data, error, isLoading, mutate } = useSWR<ApiResponse<DashboardStats>>(
    "/api/stats",
    fetcher,
    { refreshInterval: 30000 }
  );

  const [seeding, setSeeding] = useState(false);

  async function handleSeed() {
    setSeeding(true);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const result = await res.json();
      if (result.success) {
        toast.success(result.message);
        mutate();
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Failed to seed database");
    } finally {
      setSeeding(false);
    }
  }

  if (isLoading) return <LoadingSpinner text="Loading dashboard..." />;

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <p className="text-muted-foreground">Failed to load dashboard data</p>
      </div>
    );
  }

  const stats = data?.data;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-serif font-bold text-foreground">Dashboard Overview</h2>
          <p className="text-sm text-muted-foreground">
            Real-time snapshot of your restaurant
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleSeed} disabled={seeding}>
          <Database className="mr-2 h-4 w-4" />
          {seeding ? "Seeding..." : "Seed Demo Data"}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Menu Items"
          value={stats?.totalMenuItems ?? 0}
          icon={UtensilsCrossed}
          description="Items in your menu"
        />
        <StatCard
          title="Categories"
          value={stats?.totalCategories ?? 0}
          icon={Tag}
          description="Active categories"
        />
        <StatCard
          title="Tables"
          value={`${stats?.availableTables ?? 0} / ${stats?.totalTables ?? 0}`}
          icon={Armchair}
          description="Available / Total"
        />
        <StatCard
          title="Active Orders"
          value={stats?.activeOrders ?? 0}
          icon={ClipboardList}
          description="Pending, preparing, or served"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          title="Completed Today"
          value={stats?.completedOrdersToday ?? 0}
          icon={CheckCircle2}
          description="Orders completed today"
        />
        <StatCard
          title="Today's Revenue"
          value={`Rs. ${(stats?.todayRevenue ?? 0).toLocaleString()}`}
          icon={IndianRupee}
          description="Total earnings today"
        />
      </div>
    </div>
  );
}
