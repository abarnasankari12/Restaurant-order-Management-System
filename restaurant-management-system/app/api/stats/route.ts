import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import MenuItem from "@/models/MenuItem";
import Category from "@/models/Category";
import Table from "@/models/Table";
import Order from "@/models/Order";

export async function GET() {
  try {
    await connectDB();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalMenuItems,
      totalCategories,
      totalTables,
      availableTables,
      occupiedTables,
      activeOrders,
      completedOrdersToday,
      todayRevenueResult,
    ] = await Promise.all([
      MenuItem.countDocuments(),
      Category.countDocuments({ isActive: true }),
      Table.countDocuments(),
      Table.countDocuments({ status: "available" }),
      Table.countDocuments({ status: "occupied" }),
      Order.countDocuments({ status: { $in: ["pending", "preparing", "served"] } }),
      Order.countDocuments({ status: "completed", createdAt: { $gte: today } }),
      Order.aggregate([
        { $match: { status: "completed", createdAt: { $gte: today } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
    ]);

    const todayRevenue = todayRevenueResult[0]?.total || 0;

    return NextResponse.json({
      success: true,
      data: {
        totalMenuItems,
        totalCategories,
        totalTables,
        availableTables,
        occupiedTables,
        activeOrders,
        completedOrdersToday,
        todayRevenue,
      },
    });
  } catch (error) {
    console.error("Get stats error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch stats" }, { status: 500 });
  }
}
