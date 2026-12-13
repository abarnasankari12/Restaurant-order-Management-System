import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import MenuItem from "@/models/MenuItem";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const item = await MenuItem.findById(id).populate("category", "name");
    if (!item) {
      return NextResponse.json({ success: false, error: "Menu item not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    console.error("Get menu item error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch menu item" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();

    const item = await MenuItem.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    }).populate("category", "name");

    if (!item) {
      return NextResponse.json({ success: false, error: "Menu item not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: item, message: "Menu item updated" });
  } catch (error) {
    console.error("Update menu item error:", error);
    return NextResponse.json({ success: false, error: "Failed to update menu item" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const item = await MenuItem.findByIdAndDelete(id);

    if (!item) {
      return NextResponse.json({ success: false, error: "Menu item not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Menu item deleted" });
  } catch (error) {
    console.error("Delete menu item error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete menu item" }, { status: 500 });
  }
}
