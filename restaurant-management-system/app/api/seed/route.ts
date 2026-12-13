import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import Admin from "@/models/Admin";
import Category from "@/models/Category";
import MenuItem from "@/models/MenuItem";
import Table from "@/models/Table";

export async function POST() {
  try {
    await connectDB();

    // Check if already seeded
    const existingAdmin = await Admin.findOne({ email: "admin@smartdine.com" });
    if (existingAdmin) {
      return NextResponse.json({
        success: false,
        error: "Database already seeded. Delete data first to re-seed.",
      });
    }

    // 1. Create Admin
    const hashedPassword = await bcrypt.hash("admin123", 10);
    await Admin.create({
      name: "Restaurant Admin",
      email: "admin@smartdine.com",
      password: hashedPassword,
    });

    // 2. Create Categories
    const categories = await Category.insertMany([
      { name: "Starters", description: "Appetizers and small bites to begin your meal" },
      { name: "Main Course", description: "Hearty main dishes and entrees" },
      { name: "Desserts", description: "Sweet treats and desserts" },
      { name: "Beverages", description: "Hot and cold drinks" },
      { name: "Sides", description: "Side dishes and accompaniments" },
    ]);

    const catMap = Object.fromEntries(categories.map((c) => [c.name, c._id]));

    // 3. Create Menu Items
    await MenuItem.insertMany([
      { name: "Garlic Bread", description: "Crispy bread with garlic butter and herbs", price: 120, category: catMap["Starters"], isAvailable: true, isVeg: true },
      { name: "Chicken Wings", description: "Spicy fried chicken wings with dipping sauce", price: 250, category: catMap["Starters"], isAvailable: true, isVeg: false },
      { name: "Paneer Tikka", description: "Marinated cottage cheese grilled in tandoor", price: 220, category: catMap["Starters"], isAvailable: true, isVeg: true },
      { name: "Spring Rolls", description: "Crispy vegetable spring rolls with sweet chili sauce", price: 180, category: catMap["Starters"], isAvailable: true, isVeg: true },

      { name: "Butter Chicken", description: "Creamy tomato-based chicken curry", price: 350, category: catMap["Main Course"], isAvailable: true, isVeg: false },
      { name: "Dal Makhani", description: "Slow-cooked black lentils in creamy gravy", price: 280, category: catMap["Main Course"], isAvailable: true, isVeg: true },
      { name: "Grilled Fish", description: "Fresh fish fillet grilled with lemon and herbs", price: 420, category: catMap["Main Course"], isAvailable: true, isVeg: false },
      { name: "Veg Biryani", description: "Fragrant rice with mixed vegetables and spices", price: 260, category: catMap["Main Course"], isAvailable: true, isVeg: true },
      { name: "Chicken Biryani", description: "Aromatic rice with tender chicken pieces", price: 320, category: catMap["Main Course"], isAvailable: true, isVeg: false },

      { name: "Gulab Jamun", description: "Soft milk dumplings in sugar syrup", price: 120, category: catMap["Desserts"], isAvailable: true, isVeg: true },
      { name: "Chocolate Brownie", description: "Warm brownie with vanilla ice cream", price: 180, category: catMap["Desserts"], isAvailable: true, isVeg: true },
      { name: "Ice Cream Sundae", description: "Three scoops with chocolate sauce and nuts", price: 160, category: catMap["Desserts"], isAvailable: true, isVeg: true },

      { name: "Masala Chai", description: "Traditional Indian spiced tea", price: 60, category: catMap["Beverages"], isAvailable: true, isVeg: true },
      { name: "Fresh Lime Soda", description: "Refreshing lime drink, sweet or salty", price: 80, category: catMap["Beverages"], isAvailable: true, isVeg: true },
      { name: "Cold Coffee", description: "Iced coffee blended with milk and cream", price: 140, category: catMap["Beverages"], isAvailable: true, isVeg: true },
      { name: "Mango Lassi", description: "Thick mango yogurt smoothie", price: 120, category: catMap["Beverages"], isAvailable: true, isVeg: true },

      { name: "Naan", description: "Soft tandoor-baked flatbread", price: 50, category: catMap["Sides"], isAvailable: true, isVeg: true },
      { name: "Steamed Rice", description: "Plain basmati rice", price: 80, category: catMap["Sides"], isAvailable: true, isVeg: true },
      { name: "Raita", description: "Yogurt with cucumber and mint", price: 60, category: catMap["Sides"], isAvailable: true, isVeg: true },
    ]);

    // 4. Create Tables
    await Table.insertMany([
      { number: 1, seats: 2, status: "available" },
      { number: 2, seats: 2, status: "available" },
      { number: 3, seats: 4, status: "available" },
      { number: 4, seats: 4, status: "available" },
      { number: 5, seats: 6, status: "available" },
      { number: 6, seats: 6, status: "available" },
      { number: 7, seats: 8, status: "available" },
      { number: 8, seats: 4, status: "available" },
    ]);

    return NextResponse.json({
      success: true,
      message: "Database seeded successfully! Login: admin@smartdine.com / admin123",
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to seed database" },
      { status: 500 }
    );
  }
}
