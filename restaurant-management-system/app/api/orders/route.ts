import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import Table from "@/models/Table";

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const tableId = searchParams.get("table");

    const filter: Record<string, unknown> = {};
    if (status && status !== "all") filter.status = status;
    if (tableId) filter.table = tableId;

    const orders = await Order.find(filter)
      .populate("table", "number seats")
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, data: orders });
  } catch (error) {
    console.error("Get orders error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();
    const { table, items, orderType, notes } = body;

    if (!table) {
      return NextResponse.json({ success: false, error: "Table is required" }, { status: 400 });
    }
    if (!items || items.length === 0) {
      return NextResponse.json({ success: false, error: "At least one item is required" }, { status: 400 });
    }

    const totalAmount = items.reduce(
      (sum: number, item: { price: number; quantity: number }) => sum + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      table,
      items,
      totalAmount,
      orderType: orderType || "dine-in",
      notes: notes || "",
      status: "pending",
    });

    // Mark table as occupied
    await Table.findByIdAndUpdate(table, { status: "occupied" });

    const populated = await order.populate("table", "number seats");

    return NextResponse.json(
      { success: true, data: populated, message: "Order placed successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json({ success: false, error: "Failed to create order" }, { status: 500 });
  }
}
