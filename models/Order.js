import mongoose from "mongoose";

const OrderItemSchema = new mongoose.Schema(
  {
    productId: String,
    name: String,
    price: Number,
    imageurl: String,
    quantity: { type: Number, default: 1 },
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema({
  customerName: { type: String, default: "Guest" },
  customerEmail: { type: String, default: "" },
  items: [OrderItemSchema],
  total: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ["pending", "delivered"],
    default: "pending",
  },
  createdAt: { type: Date, default: Date.now },
});

const Order =
  mongoose.models.Order || mongoose.model("Order", OrderSchema);

export default Order;
