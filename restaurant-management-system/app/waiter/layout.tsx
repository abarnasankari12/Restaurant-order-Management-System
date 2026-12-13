"use client";

import { WaiterHeader } from "@/components/layout/waiter-header";

export default function WaiterLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <WaiterHeader />
      <main className="pb-8">{children}</main>
    </div>
  );
}
