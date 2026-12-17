require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://localhost:3000",
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  })
);
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/petshop_ecommerce";

// Database schemas
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    desc: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    category: { type: String, default: "Dogs" },
  },
  { timestamps: true }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    productName: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    totalAmount: { type: Number, required: true },
    customerName: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["Placed", "Packed", "Shipped", "Delivered"],
      default: "Placed",
    },
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);
const Order = mongoose.model("Order", orderSchema);

// Seed sample pet products once if database is empty
async function seedStarterProducts() {
  const count = await Product.countDocuments();
  if (count > 0) return;

  await Product.insertMany([
    {
      name: "Puppy Chicken Kibble (3 kg)",
      price: 899,
      category: "Dogs",
      desc: "Balanced dry food for growing puppies.",
      imageUrl:
        "https://unsplash.com",
    },
    {
      name: "Soft Plush Cat Toy",
      price: 349,
      category: "Cats",
      desc: "Lightweight cuddle and chase toy for indoor cats.",
      imageUrl:
        "https://unsplash.com",
    },
    {
      name: "Sturdy Delivery & Travel Box",
      price: 599,
      category: "Supplies",
      desc: "Durable pet carrier box for home storage or short trips.",
      imageUrl:
        "https://unsplash.com",
    },
    {
      name: "Cozy Sofa Pet Blanket",
      price: 749,
      category: "Beds",
      desc: "Washable fleece throw to keep couches fur-free.",
      imageUrl:
        "https://unsplash.com",
    },
  ]);
}

app.get("/api/health", (req, res) => {
  res.json({
    server: "running",
    database:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

// Product routes (HomePage & AdminPage)
app.get("/api/products", async (req, res) => {
  try {
    const search = (req.query.q || "").trim();
    const filter = search
      ? {
          $or: [
            { name: { $regex: search, $options: "i" } },
            { desc: { $regex: search, $options: "i" } },
            { category: { $regex: search, $options: "i" } },
          ],
        }
      : {};
    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/api/products", async (req, res) => {
  try {
    const { name, price, desc, imageUrl, category } = req.body;
    const product = await Product.create({
      name,
      price: Number(price),
      desc,
      imageUrl,
      category: category || "Dogs",
    });
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.put("/api/products/:id", async (req, res) => {
  try {
    const { name, price, desc, imageUrl, category } = req.body;
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      {
        name,
        price: Number(price),
        desc,
        imageUrl,
        category: category || "Dogs",
      },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Order routes (HomePage, AdminPage & OrderTracking)
app.post("/api/orders", async (req, res) => {
  try {
    const { productId, quantity, customerName, address } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const qty = Number(quantity) || 1;
    const orderId = "ORD-" + Math.floor(100000 + Math.random() * 900000);

    const order = await Order.create({
      orderId,
      productId: product._id,
      productName: product.name,
      price: product.price,
      quantity: qty,
      totalAmount: product.price * qty,
      customerName,
      address,
      status: "Placed",
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.get("/api/orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get("/api/orders/track/:orderId", async (req, res) => {
  try {
    const order = await Order.findOne({
      orderId: req.params.orderId.trim().toUpperCase(),
    });
    if (!order) {
      return res.status(404).json({ message: "Order ID not found" });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.patch("/api/orders/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected");
    await seedStarterProducts();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  }
}

startServer();
