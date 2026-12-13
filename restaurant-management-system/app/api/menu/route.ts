import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import MenuItem from "@/models/MenuItem";

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const available = searchParams.get("available");
    const search = searchParams.get("search");

    const filter: Record<string, unknown> = {};
    if (category) filter.category = category;
    if (available === "true") filter.isAvailable = true;
    if (available === "false") filter.isAvailable = false;
    if (search) filter.name = { $regex: search, $options: "i" };

    const menuItems = await MenuItem.find(filter)
      .populate("category", "name")
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, data: menuItems });
  } catch (error) {
    console.error("Get menu items error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch menu items" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();
    const { name, description, price, category, image, isAvailable, isVeg } = body;

    if (!name?.trim()) {
      return NextResponse.json({ success: false, error: "Item name is required" }, { status: 400 });
    }
    if (price === undefined || price < 0) {
      return NextResponse.json({ success: false, error: "Valid price is required" }, { status: 400 });
    }
    if (!category) {
      return NextResponse.json({ success: false, error: "Category is required" }, { status: 400 });
    }

    const menuItem = await MenuItem.create({
      name: name.trim(),
      description: description?.trim() || "",
      price,
      category,
      image: image || "",
      isAvailable: isAvailable ?? true,
      isVeg: isVeg ?? false,
    });

    const populated = await menuItem.populate("category", "name");

    return NextResponse.json(
      { success: true, data: populated, message: "Menu item created" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create menu item error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create menu item" },
      { status: 500 }
    );
  }
}
