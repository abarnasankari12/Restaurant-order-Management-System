"use client";

import { useState } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Armchair, Users, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ITable, ApiResponse, TableStatus } from "@/types";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const statusColors: Record<TableStatus, string> = {
  available: "bg-green-100 text-green-800 border-green-200",
  occupied: "bg-red-100 text-red-800 border-red-200",
  reserved: "bg-amber-100 text-amber-800 border-amber-200",
};

export default function TablesPage() {
  const { data, isLoading, mutate } = useSWR<ApiResponse<ITable[]>>("/api/tables", fetcher);

  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<ITable | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [number, setNumber] = useState("");
  const [seats, setSeats] = useState("");

  const tables = data?.data || [];

  function openForm(table?: ITable) {
    if (table) {
      setEditItem(table);
      setNumber(table.number.toString());
      setSeats(table.seats.toString());
    } else {
      setEditItem(null);
      setNumber("");
      setSeats("");
    }
    setFormOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const body = { number: parseInt(number), seats: parseInt(seats) };
    const url = editItem ? `/api/tables/${editItem._id}` : "/api/tables";
    const method = editItem ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(editItem ? "Table updated" : "Table added");
        mutate();
        setFormOpen(false);
      } else {
        toast.error(data.error);
      }
    } catch {
      toast.error("Failed to save table");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/tables/${deleteId}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success("Table deleted");
        mutate();
      } else {
        toast.error(data.error);
      }
    } catch {
      toast.error("Failed to delete table");
    }
    setDeleteId(null);
  }

  async function updateStatus(table: ITable, status: TableStatus) {
    try {
      const res = await fetch(`/api/tables/${table._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) mutate();
    } catch {
      toast.error("Failed to update table status");
    }
  }

  if (isLoading) return <LoadingSpinner text="Loading tables..." />;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-serif font-bold text-foreground">Table Management</h2>
          <p className="text-sm text-muted-foreground">{tables.length} tables in your restaurant</p>
        </div>
        <Button onClick={() => openForm()}>
          <Plus className="mr-2 h-4 w-4" />
          Add Table
        </Button>
      </div>

      {/* Status Legend */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-full bg-green-500" />
          <span className="text-xs text-muted-foreground">Available</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-full bg-red-500" />
          <span className="text-xs text-muted-foreground">Occupied</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-full bg-amber-500" />
          <span className="text-xs text-muted-foreground">Reserved</span>
        </div>
      </div>

      {tables.length === 0 ? (
        <EmptyState
          icon={Armchair}
          title="No tables added"
          description="Add your restaurant tables to manage seating"
        >
          <Button size="sm" onClick={() => openForm()}>
            <Plus className="mr-2 h-4 w-4" />
            Add Table
          </Button>
        </EmptyState>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {tables.map((table) => (
            <Card key={table._id} className={cn("relative", table.status === "occupied" && "ring-2 ring-red-300")}>
              <CardContent className="flex flex-col items-center gap-3 p-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                  <Armchair className="h-7 w-7 text-foreground" />
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-foreground">Table {table.number}</p>
                  <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                    <Users className="h-3 w-3" />
                    {table.seats} seats
                  </div>
                </div>
                <Badge className={statusColors[table.status]}>
                  {table.status.charAt(0).toUpperCase() + table.status.slice(1)}
                </Badge>

                {/* Status change */}
                <Select
                  value={table.status}
                  onValueChange={(val) => updateStatus(table, val as TableStatus)}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="occupied">Occupied</SelectItem>
                    <SelectItem value="reserved">Reserved</SelectItem>
                  </SelectContent>
                </Select>

                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openForm(table)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setDeleteId(table._id)}>
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Form Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{editItem ? "Edit Table" : "Add Table"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="table-number">Table Number</Label>
              <Input
                id="table-number"
                type="number"
                min="1"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder="e.g. 1"
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="table-seats">Number of Seats</Label>
              <Input
                id="table-seats"
                type="number"
                min="1"
                max="20"
                value={seats}
                onChange={(e) => setSeats(e.target.value)}
                placeholder="e.g. 4"
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : editItem ? "Update" : "Add Table"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => { if (!open) setDeleteId(null); }}
        title="Delete Table"
        description="Are you sure you want to remove this table? Active orders on this table will not be affected."
        confirmText="Delete"
        onConfirm={handleDelete}
        variant="destructive"
      />
    </div>
  );
}
