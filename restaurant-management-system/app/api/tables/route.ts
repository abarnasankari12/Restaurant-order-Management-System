import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Table from "@/models/Table";

export async function GET() {
  try {
    await connectDB();
    const tables = await Table.find().sort({ number: 1 });
    return NextResponse.json({ success: true, data: tables });
  } catch (error) {
    console.error("Get tables error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch tables" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();
    const { number, seats } = body;

    if (!number || number < 1) {
      return NextResponse.json({ success: false, error: "Valid table number is required" }, { status: 400 });
    }
    if (!seats || seats < 1) {
      return NextResponse.json({ success: false, error: "Valid number of seats is required" }, { status: 400 });
    }

    const existing = await Table.findOne({ number });
    if (existing) {
      return NextResponse.json({ success: false, error: `Table ${number} already exists` }, { status: 409 });
    }

    const table = await Table.create({ number, seats });

    return NextResponse.json(
      { success: true, data: table, message: "Table created" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create table error:", error);
    return NextResponse.json({ success: false, error: "Failed to create table" }, { status: 500 });
  }
}
