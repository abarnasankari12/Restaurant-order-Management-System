"use client";

import { useState } from "react";
import useSWR from "swr";
import Link from "next/link";
import Image from "next/image";
import {
  UtensilsCrossed,
  Leaf,
  ArrowLeft,
  Search,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { EmptyState } from "@/components/shared/empty-state";
import type { IMenuItem, ICategory, ApiResponse } from "@/types";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function PublicMenuPage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const { data: menuData, isLoading: menuLoading } = useSWR<
    ApiResponse<IMenuItem[]>
  >("/api/menu?available=true", fetcher);
  const { data: categoryData } = useSWR<ApiResponse<ICategory[]>>(
    "/api/categories",
    fetcher
  );

  const menuItems = menuData?.data || [];
  const categories = categoryData?.data?.filter((c) => c.isActive) || [];

  const filtered = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      activeCategory === "all" ||
      (typeof item.category === "string"
        ? item.category
        : item.category?._id) === activeCategory;
    return matchesSearch && matchesCategory;
  });

  // Group items by category
  const grouped = categories
    .map((cat) => ({
      category: cat,
      items: filtered.filter((item) => {
        const catId =
          typeof item.category === "string"
            ? item.category
            : item.category?._id;
        return catId === cat._id;
      }),
    }))
    .filter((g) => g.items.length > 0);

  if (menuLoading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <UtensilsCrossed className="h-5 w-5 text-primary" />
              <span className="text-xl font-bold text-foreground font-serif">
                Our Menu
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search our menu..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Category Filters */}
        <div className="mb-8 flex gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveCategory("all")}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
              activeCategory === "all"
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-foreground hover:bg-secondary/80"
            )}
          >
            All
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

        {/* Menu Items */}
        {activeCategory === "all" ? (
          // Grouped view
          grouped.length > 0 ? (
            <div className="flex flex-col gap-10">
              {grouped.map(({ category, items }) => (
                <section key={category._id}>
                  <h2 className="mb-4 text-2xl font-bold text-foreground font-serif">
                    {category.name}
                  </h2>
                  {category.description && (
                    <p className="mb-4 -mt-2 text-sm text-muted-foreground">
                      {category.description}
                    </p>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    {items.map((item) => (
                      <MenuItemCard key={item._id} item={item} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No Items Found"
              description="No menu items match your search."
            />
          )
        ) : // Flat view for filtered category
        filtered.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {filtered.map((item) => (
              <MenuItemCard key={item._id} item={item} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No Items Found"
            description="No menu items match your search."
          />
        )}
      </div>
    </div>
  );
}

function MenuItemCard({ item }: { item: IMenuItem }) {
  return (
    <div className="flex gap-4 overflow-hidden rounded-xl border border-border bg-card p-4 transition-all hover:shadow-sm">
      {/* Image */}
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted sm:h-28 sm:w-28">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            className="object-cover"
            crossOrigin="anonymous"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-3xl text-muted-foreground">
            🍽
          </div>
        )}
      </div>
      {/* Details */}
      <div className="flex flex-1 flex-col justify-between min-w-0">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-semibold text-foreground leading-tight">
              {item.name}
            </h3>
            {item.isVeg && (
              <Badge className="shrink-0 bg-emerald-500 text-white text-[10px]">
                <Leaf className="mr-0.5 h-2.5 w-2.5" />
                Veg
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        </div>
        <p className="mt-2 text-lg font-bold text-primary">
          Rs. {item.price}
        </p>
      </div>
    </div>
  );
}
