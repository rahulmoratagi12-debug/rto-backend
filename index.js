const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

/* =========================
   MongoDB Atlas Connection (ENV BASED)
========================= */

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Atlas Connected"))
  .catch(err => console.log(err));

/* =========================
   Schema
========================= */
const Customer = mongoose.model("Customer", {
  name: String,
  phone: String,
  service: String,
  status: String
});

/* =========================
   Routes
========================= */

// Add Customer
app.post("/add", async (req, res) => {
  try {
    const newCustomer = new Customer(req.body);
    await newCustomer.save();
    res.send("Customer Added");
  } catch (err) {
    res.status(500).send(err);
  }
});

// Get All Customers
app.get("/customers", async (req, res) => {
  try {
    const data = await Customer.find();
    res.json(data);
  } catch (err) {
    res.status(500).send(err);
  }
});

// Update Status
app.put("/update/:id", async (req, res) => {
  try {
    await Customer.findByIdAndUpdate(req.params.id, {
      status: req.body.status
    });
    res.send("Status Updated");
  } catch (err) {
    res.status(500).send(err);
  }
});

// Delete Customer
app.delete("/delete/:id", async (req, res) => {
  try {
    await Customer.findByIdAndDelete(req.params.id);
    res.send("Customer Deleted");
  } catch (err) {
    res.status(500).send(err);
  }
});

// Default route
app.get("/", (req, res) => {
  res.send("RTO Backend Running 🚀");
});

/* =========================
   Server
========================= */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});