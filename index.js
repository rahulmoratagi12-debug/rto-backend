const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

/* =========================
   MongoDB Atlas Connection (NORMAL)
========================= */

mongoose.connect(
  "mongodb://rahulmoratagi12_db_user:Rahul123@ac-g8hyd7a-shard-00-00.markujt.mongodb.net:27017,ac-g8hyd7a-shard-00-01.markujt.mongodb.net:27017,ac-g8hyd7a-shard-00-02.markujt.mongodb.net:27017/rtoDB?ssl=true&replicaSet=atlas-d01zwh-shard-0&authSource=admin&retryWrites=true&w=majority"
)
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
app.listen(5000, () => {
  console.log("Server running on port 5000");
});