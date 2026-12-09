const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();
const Supplier = require("../models/supplierModel");
const Product = require("../models/productModel");

const allowedFields = [
  "name",
  "contactPerson",
  "email",
  "phone",
  "address",
  "category",
  "status",
];

// Validate supplier data
function validateSupplier(body, isCreate = false) {
  const updates = {};

  for (const field of Object.keys(body)) {
    if (!allowedFields.includes(field)) {
      throw new Error(`Field '${field}' cannot be modified.`);
    }

    if (typeof body[field] !== "string") {
      throw new Error(`${field} must be a string.`);
    }

    updates[field] = body[field].trim();
  }

  if (isCreate || "name" in updates) {
    if (!updates.name) {
      throw new Error("Supplier name is required.");
    }
  }

  if (
    updates.email &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.email)
  ) {
    throw new Error("Invalid email address.");
  }

  if (
    updates.phone &&
    !/^[+\d\s().-]{7,25}$/.test(updates.phone)
  ) {
    throw new Error("Invalid phone number.");
  }

  if (
    "status" in updates &&
    !["Active", "Inactive"].includes(updates.status)
  ) {
    throw new Error("Invalid supplier status.");
  }

  if ("category" in updates && !updates.category) {
    updates.category = "General";
  }

  if (!Object.keys(updates).length) {
    throw new Error("No supplier data provided.");
  }

  return updates;
}

// Calculate inventory metrics
function inventoryMetrics(products) {
  return {
    productCount: products.length,

    totalStock: products.reduce(
      (sum, p) => sum + p.quantity,
      0
    ),

    inStock: products.filter(
      (p) => p.quantity > 20
    ).length,

    lowStock: products.filter(
      (p) => p.quantity > 5 && p.quantity <= 20
    ).length,

    criticalStock: products.filter(
      (p) => p.quantity > 0 && p.quantity <= 5
    ).length,

    outOfStock: products.filter(
      (p) => p.quantity === 0
    ).length,

    stockAttention: products.filter(
      (p) => p.quantity <= 5
    ).length,

    inventoryValue: products.reduce(
      (sum, p) => sum + p.quantity * p.price,
      0
    ),
  };
}

// CREATE supplier
router.post("/", async (req, res) => {
  try {
    const data = validateSupplier(req.body, true);

    const supplier = await Supplier.create(data);

    res.status(201).json({
      ...supplier.toObject(),
      ...inventoryMetrics([]),
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// GET all suppliers with inventory metrics
router.get("/", async (req, res) => {
  try {
    const [suppliers, products] = await Promise.all([
      Supplier.find().sort({ createdAt: 1 }).lean(),
      Product.find().lean(),
    ]);

    const result = suppliers.map((supplier) => {
      const linkedProducts = products.filter(
        (p) =>
          String(p.supplier) === String(supplier._id)
      );

      return {
        ...supplier,
        ...inventoryMetrics(linkedProducts),
      };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// GET supplier details and linked products
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid supplier ID",
      });
    }

    const supplier = await Supplier.findById(
      req.params.id
    ).lean();

    if (!supplier) {
      return res.status(404).json({
        message: "Supplier not found",
      });
    }

    const products = await Product.find({
      supplier: supplier._id,
    })
      .sort({ name: 1 })
      .lean();

    res.json({
      ...supplier,
      ...inventoryMetrics(products),
      products,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// UPDATE supplier
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid supplier ID",
      });
    }

    const updates = validateSupplier(req.body);

    const supplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).lean();

    if (!supplier) {
      return res.status(404).json({
        message: "Supplier not found",
      });
    }

    const products = await Product.find({
      supplier: supplier._id,
    }).lean();

    res.json({
      ...supplier,
      ...inventoryMetrics(products),
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

// DELETE supplier
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid supplier ID",
      });
    }

    const linkedProducts = await Product.exists({
      supplier: req.params.id,
    });

    if (linkedProducts) {
      return res.status(409).json({
        message:
          "Cannot delete supplier with linked products.",
      });
    }

    const supplier = await Supplier.findByIdAndDelete(
      req.params.id
    );

    if (!supplier) {
      return res.status(404).json({
        message: "Supplier not found",
      });
    }

    res.json({
      message: "Supplier deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;