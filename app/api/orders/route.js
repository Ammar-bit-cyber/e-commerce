import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { connectToDatabase } from "@/lib/mongodb";
import { authOptions } from "@/lib/auth";
import { isAdminSession } from "@/lib/admin";
import Product from "@/app/api/productschema";
import Order from "@/models/Order";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!isAdminSession(session)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectToDatabase();
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const items = Array.isArray(body?.items) ? body.items : [];

    const quantities = new Map();

    for (const item of items) {
      const productId = String(item?.productId || "");
      if (!mongoose.isValidObjectId(productId)) continue;

      const quantity = Math.max(
        1,
        Math.min(99, Math.floor(Number(item?.quantity) || 1))
      );
      quantities.set(productId, (quantities.get(productId) || 0) + quantity);
    }

    if (quantities.size === 0) {
      return NextResponse.json(
        { error: "Cart is empty or invalid" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const products = await Product.find({
      _id: { $in: [...quantities.keys()] },
    }).lean();

    const orderItems = products.map((product) => ({
      productId: String(product._id),
      name: product.name,
      price: Number(product.price) || 0,
      imageurl: product.imageurl || "",
      quantity: quantities.get(String(product._id)),
    }));

    if (orderItems.length === 0) {
      return NextResponse.json(
        { error: "No matching products found" },
        { status: 400 }
      );
    }

    const total = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const session = await getServerSession(authOptions);

    const order = await Order.create({
      customerName: session?.user?.name || "Guest",
      customerEmail: session?.user?.email || "",
      items: orderItems,
      total,
      status: "pending",
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  const session = await getServerSession(authOptions);

  if (!isAdminSession(session)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id, status } = await request.json();

    if (!mongoose.isValidObjectId(id) || !["pending", "delivered"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid order update" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error("Error updating order:", error);
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}
