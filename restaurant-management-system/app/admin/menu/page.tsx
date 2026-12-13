"use client";

import { useState } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { MenuItemForm } from "@/components/menu/menu-item-form";
import { toast } from "sonner";
import { Plus, Search, Pencil, Trash2, UtensilsCrossed } from "lucide-react";
import type { IMenuItem, ICategory, ApiResponse } from "@/types";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function MenuManagementPage() {
  const { data: menuData, isLoading, mutate } = useSWR<ApiResponse<IMenuItem[]>>(
    "/api/menu",
    fetcher
  );
  const { data: catData } = useSWR<ApiResponse<ICategory[]>>("/api/categories", fetcher);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<IMenuItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const categories = catData?.data || [];
  const allItems = menuData?.data || [];

  const filteredItems = allItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const catId =
      typeof item.category === "string" ? item.category : item.category?._id;
    const matchesCategory = categoryFilter === "all" || catId === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  async function handleDelete() {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/menu/${deleteId}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success("Menu item deleted");
        mutate();
      } else {
        toast.error(data.error);
      }
    } catch {
      toast.error("Failed to delete item");
    }
    setDeleteId(null);
  }

  async function toggleAvailability(item: IMenuItem) {
    try {
      const res = await fetch(`/api/menu/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: !item.isAvailable }),
      });
      const data = await res.json();
      if (data.success) {
        mutate();
      }
    } catch {
      toast.error("Failed to update availability");
    }
  }

  if (isLoading) return <LoadingSpinner text="Loading menu items..." />;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-serif font-bold text-foreground">Menu Management</h2>
          <p className="text-sm text-muted-foreground">
            {allItems.length} items in your menu
          </p>
        </div>
        <Button onClick={() => { setEditItem(null); setFormOpen(true); }}>
          <Plus className="mr-2 h-4 w-4" />
          Add Item
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search menu items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      {filteredItems.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No menu items found"
          description={search || categoryFilter !== "all" ? "Try adjusting your filters" : "Add your first menu item to get started"}
        >
          {!search && categoryFilter === "all" && (
            <Button size="sm" onClick={() => { setEditItem(null); setFormOpen(true); }}>
              <Plus className="mr-2 h-4 w-4" />
              Add Item
            </Button>
          )}
        </EmptyState>
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden md:table-cell">Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead className="hidden sm:table-cell">Type</TableHead>
                <TableHead>Available</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => {
                const catName =
                  typeof item.category === "string"
                    ? "Unknown"
                    : item.category?.name || "Unknown";
                return (
                  <TableRow key={item._id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">{item.name}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {item.description}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant="secondary">{catName}</Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                      {"Rs. " + item.price}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge variant={item.isVeg ? "default" : "outline"} className={item.isVeg ? "bg-green-600 text-white hover:bg-green-700" : ""}>
                        {item.isVeg ? "Veg" : "Non-Veg"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={item.isAvailable}
                        onCheckedChange={() => toggleAvailability(item)}
                        aria-label={`Toggle availability for ${item.name}`}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => { setEditItem(item); setFormOpen(true); }}
                          aria-label={`Edit ${item.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteId(item._id)}
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Form Dialog */}
      <MenuItemForm
        open={formOpen}
        onOpenChange={setFormOpen}
        item={editItem}
        categories={categories}
        onSuccess={() => mutate()}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => { if (!open) setDeleteId(null); }}
        title="Delete Menu Item"
        description="Are you sure you want to delete this menu item? This action cannot be undone."
        confirmText="Delete"
        onConfirm={handleDelete}
        variant="destructive"
      />
    </div>
  );
}
