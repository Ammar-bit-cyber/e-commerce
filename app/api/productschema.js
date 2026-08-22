import mongoose from "mongoose";
const ProductSchema = new mongoose.Schema({
  name: String,
  price: Number,
  description: String,
  imageurl: String,
});
const Product =
  mongoose.models.Product ||
  mongoose.model("Product", ProductSchema);
export default Product;