const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

console.log("RUNNING FILE:", __filename);

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Atlas Connected"))
  .catch((err) => console.log(err));

// Models
const Customer = mongoose.model("Customer", {
  name: String,
  phone: String,
  service: String,
  status: String
});

const User = mongoose.model("User", {
  email: String,
  password: String
});

const JWT_SECRET = process.env.JWT_SECRET || "secret";

// =========================
// AUTH ROUTES
// =========================

// REGISTER
app.post("/register", async (req, res) => {
  console.log("REGISTER HIT");

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).send("Email & password required");
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).send("User already exists");
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = new User({
      email,
      password: hashed
    });

    await user.save();
    res.send("User Registered");
  } catch (err) {
    console.log(err);
    res.status(500).send("Registration failed");
  }
});

// LOGIN
app.post("/login", async (req, res) => {
  console.log("LOGIN HIT");

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).send("Email & password required");
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).send("User not found");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).send("Wrong password");
    }

    const token = jwt.sign({ email }, JWT_SECRET, { expiresIn: "1d" });

    res.json({ token });
  } catch (err) {
    console.log(err);
    res.status(500).send("Login failed");
  }
});

// =========================
// AUTH MIDDLEWARE
// =========================

const auth = (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).send("No token");
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(401).send("Invalid token");
  }
};

// =========================
// PROTECTED ROUTES
// =========================

app.post("/add", auth, async (req, res) => {
  try {
    const newCustomer = new Customer(req.body);
    await newCustomer.save();
    res.send("Customer Added");
  } catch (err) {
    console.log(err);
    res.status(500).send("Add failed");
  }
});

app.get("/customers", auth, async (req, res) => {
  try {
    const data = await Customer.find();
    res.json(data);
  } catch (err) {
    console.log(err);
    res.status(500).send("Fetch failed");
  }
});

app.put("/update/:id", auth, async (req, res) => {
  try {
    await Customer.findByIdAndUpdate(req.params.id, {
      status: req.body.status
    });
    res.send("Updated");
  } catch (err) {
    console.log(err);
    res.status(500).send("Update failed");
  }
});

app.delete("/delete/:id", auth, async (req, res) => {
  try {
    await Customer.findByIdAndDelete(req.params.id);
    res.send("Deleted");
  } catch (err) {
    console.log(err);
    res.status(500).send("Delete failed");
  }
});

// Default route
app.get("/", (req, res) => {
  res.send("RTO Backend Running 🚀");
});

// Test route
app.get("/test-register", (req, res) => {
  res.send("UPDATED BACKEND RUNNING");
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});