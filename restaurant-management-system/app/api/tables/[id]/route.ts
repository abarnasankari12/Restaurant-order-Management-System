import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Table from "@/models/Table";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const table = await Table.findById(id);
    if (!table) {
      return NextResponse.json({ success: false, error: "Table not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: table });
  } catch (error) {
    console.error("Get table error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch table" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();

    const table = await Table.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });

    if (!table) {
      return NextResponse.json({ success: false, error: "Table not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: table, message: "Table updated" });
  } catch (error) {
    console.error("Update table error:", error);
    return NextResponse.json({ success: false, error: "Failed to update table" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const table = await Table.findByIdAndDelete(id);

    if (!table) {
      return NextResponse.json({ success: false, error: "Table not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Table deleted" });
  } catch (error) {
    console.error("Delete table error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete table" }, { status: 500 });
  }
}
