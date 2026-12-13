"use client";

import { useState, use } from "react";
import useSWR from "swr";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  Leaf,
  Send,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { toast } from "sonner";
import type { IMenuItem, ITable, ICategory, ApiResponse } from "@/types";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface CartItem {
  menuItem: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export default function WaiterOrderPage({
  params,
}: {
  params: Promise<{ tableId: string }>;
}) {
  const { tableId } = use(params);
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const { data: tableData } = useSWR<ApiResponse<ITable>>(
    `/api/tables/${tableId}`,
    fetcher
  );
  const { data: menuData, isLoading: menuLoading } = useSWR<
    ApiResponse<IMenuItem[]>
  >("/api/menu?available=true", fetcher);
  const { data: categoryData } = useSWR<ApiResponse<ICategory[]>>(
    "/api/categories",
    fetcher
  );

  const table = tableData?.data;
  const menuItems = menuData?.data || [];
  const categories = categoryData?.data?.filter((c) => c.isActive) || [];

  const filteredItems =
    activeCategory === "all"
      ? menuItems
      : menuItems.filter((item) => {
          const cat =
            typeof item.category === "string"
              ? item.category
              : item.category?._id;
          return cat === activeCategory;
        });

  const addToCart = (item: IMenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItem === item._id);
      if (existing) {
        return prev.map((c) =>
          c.menuItem === item._id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [
        ...prev,
        {
          menuItem: item._id,
          name: item.name,
          price: item.price,
          quantity: 1,
          image: item.image,
        },
      ];
    });
  };

  const updateQuantity = (menuItemId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((c) =>
          c.menuItem === menuItemId
            ? { ...c, quantity: Math.max(0, c.quantity + delta) }
            : c
        )
        .filter((c) => c.quantity > 0);
    });
  };

  const removeFromCart = (menuItemId: string) => {
    setCart((prev) => prev.filter((c) => c.menuItem !== menuItemId));
  };

  const totalItems = cart.reduce((sum, c) => sum + c.quantity, 0);
  const totalAmount = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);

  const getItemQuantity = (itemId: string) => {
    return cart.find((c) => c.menuItem === itemId)?.quantity || 0;
  };

  const handleSubmitOrder = async () => {
    if (cart.length === 0) {
      toast.error("Please add items to the order");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          table: tableId,
          items: cart.map(({ menuItem, name, price, quantity }) => ({
            menuItem,
            name,
            price,
            quantity,
          })),
          orderType: "waiter-assisted",
          notes,
        }),
      });
      const result = await res.json();
      if (result.success) {
        toast.success(`Order placed for Table ${table?.number || ""}`);
        router.push("/waiter");
      } else {
        toast.error(result.error || "Failed to place order");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (menuLoading) return <LoadingSpinner />;

  return (
    <div className="relative min-h-screen pb-24">
      {/* Top Bar */}
      <div className="sticky top-[57px] z-30 border-b border-border bg-card px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/waiter")}
              className="shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-lg font-bold text-foreground">
                Table {table?.number || "..."}
              </h1>
              <p className="text-xs text-muted-foreground">
                Taking order for customer
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            className="relative"
            onClick={() => setShowCart(true)}
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            Cart
            {totalItems > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {totalItems}
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Category Filter - Scrollable pills */}
      <div className="sticky top-[122px] z-20 border-b border-border bg-background px-4 py-3">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveCategory("all")}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
              activeCategory === "all"
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-foreground hover:bg-secondary/80"
            )}
          >
            All Items
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => setActiveCategory(cat._id)}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                activeCategory === cat._id
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-foreground hover:bg-secondary/80"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Grid - Large, touch-friendly cards */}
      <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4">
        {filteredItems.map((item) => {
          const qty = getItemQuantity(item._id);
          return (
            <div
              key={item._id}
              className={cn(
                "flex flex-col overflow-hidden rounded-xl border-2 bg-card transition-all",
                qty > 0 ? "border-primary shadow-md" : "border-border"
              )}
            >
              {/* Food Image */}
              <div className="relative aspect-square w-full bg-muted">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                    crossOrigin="anonymous"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-4xl text-muted-foreground">
                    🍽
                  </div>
                )}
                {item.isVeg && (
                  <div className="absolute left-2 top-2">
                    <Badge className="bg-emerald-500 text-white text-[10px]">
                      <Leaf className="mr-0.5 h-2.5 w-2.5" />
                      Veg
                    </Badge>
                  </div>
                )}
                {qty > 0 && (
                  <div className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {qty}
                  </div>
                )}
              </div>

              {/* Item Details */}
              <div className="flex flex-1 flex-col p-3">
                <h3 className="text-sm font-semibold text-foreground leading-tight line-clamp-2">
                  {item.name}
                </h3>
                <p className="mt-1 text-base font-bold text-primary">
                  Rs. {item.price}
                </p>
              </div>

              {/* Add/Quantity Controls */}
              <div className="border-t border-border p-2">
                {qty === 0 ? (
                  <Button
                    onClick={() => addToCart(item)}
                    className="w-full text-sm"
                    size="sm"
                  >
                    <Plus className="mr-1 h-4 w-4" />
                    Add
                  </Button>
                ) : (
                  <div className="flex items-center justify-between">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(item._id, -1)}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="text-lg font-bold text-foreground">
                      {qty}
                    </span>
                    <Button
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(item._id, 1)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredItems.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <p className="text-lg">No items in this category</p>
        </div>
      )}

      {/* Floating Cart Summary Bar */}
      {totalItems > 0 && !showCart && (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-card p-4 shadow-lg">
          <button
            onClick={() => setShowCart(true)}
            className="flex w-full items-center justify-between rounded-xl bg-primary px-6 py-4 text-primary-foreground transition-transform active:scale-[0.98]"
          >
            <div className="flex items-center gap-3">
              <ShoppingCart className="h-5 w-5" />
              <span className="font-semibold">
                {totalItems} item{totalItems > 1 ? "s" : ""}
              </span>
            </div>
            <span className="text-lg font-bold">
              Rs. {totalAmount.toFixed(2)}
            </span>
          </button>
        </div>
      )}

      {/* Cart Sidebar Overlay */}
      {showCart && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowCart(false)}
          />
          <div className="relative flex w-full max-w-md flex-col bg-card shadow-2xl">
            {/* Cart Header */}
            <div className="flex items-center justify-between border-b border-border p-4">
              <h2 className="text-lg font-bold text-foreground">
                Order Summary
              </h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowCart(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-4">
              {cart.length === 0 ? (
                <p className="py-8 text-center text-muted-foreground">
                  No items added yet
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {cart.map((item) => (
                    <div
                      key={item.menuItem}
                      className="flex items-center gap-3 rounded-lg border border-border p-3"
                    >
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover"
                            crossOrigin="anonymous"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xl">
                            🍽
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {item.name}
                        </p>
                        <p className="text-sm text-primary font-semibold">
                          Rs. {(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => updateQuantity(item.menuItem, -1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-5 text-center text-sm font-bold">
                          {item.quantity}
                        </span>
                        <Button
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => updateQuantity(item.menuItem, 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive"
                        onClick={() => removeFromCart(item.menuItem)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* Notes */}
              {cart.length > 0 && (
                <div className="mt-4">
                  <label className="mb-1.5 block text-sm font-medium text-foreground">
                    Special Instructions
                  </label>
                  <Textarea
                    placeholder="e.g., No onions, extra spicy, allergies..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="resize-none"
                    rows={3}
                  />
                </div>
              )}
            </div>

            {/* Cart Footer */}
            {cart.length > 0 && (
              <div className="border-t border-border p-4">
                <div className="mb-3 flex items-center justify-between text-lg font-bold text-foreground">
                  <span>Total</span>
                  <span className="text-primary">
                    Rs. {totalAmount.toFixed(2)}
                  </span>
                </div>
                <Button
                  className="w-full text-base py-6"
                  size="lg"
                  onClick={handleSubmitOrder}
                  disabled={submitting}
                >
                  {submitting ? (
                    "Placing Order..."
                  ) : (
                    <>
                      <Send className="mr-2 h-5 w-5" />
                      Place Order
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
