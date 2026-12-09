const express = require("express");
const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const router = express.Router();
const Product = require("../models/productModel");
const Supplier = require("../models/supplierModel");

const StockTransaction = require("../models/stockTransactionModel");

// GET all products
router.get("/", async (req, res) => {
  try {
    const products = await Product.find()
      .populate("supplier", "name")
      .sort({ createdAt: 1 });

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST - Create product
router.post("/", async (req, res) => {
  try {
    const {
      name,
      category,
      price,
      quantity,
      supplier,
      expiry,
    } = req.body;

// Validate product name
if (typeof name !== "string" || !name.trim()) {
  return res.status(400).json({
    message: "Product name is required",
  });
}

// Validate category
if (typeof category !== "string" || !category.trim()) {
  return res.status(400).json({
    message: "Product category is required",
  });
}

// Validate price
if (
  typeof price !== "number" ||
  !Number.isFinite(price) ||
  price < 0
) {
  return res.status(400).json({
    message: "Price must be a non-negative number",
  });
}

// Validate opening stock
if (
  !Number.isSafeInteger(quantity) ||
  quantity < 0
) {
  return res.status(400).json({
    message: "Stock quantity must be a non-negative integer",
  });
}

// Validate expiry date
if (
  expiry !== undefined &&
  expiry !== null &&
  expiry !== "" &&
  (
    typeof expiry !== "string" ||
    Number.isNaN(Date.parse(expiry))
  )
) {
  return res.status(400).json({
    message: "Invalid expiry date",
  });
}


    if (supplier) {
      if (!mongoose.isValidObjectId(supplier)) {
        return res.status(400).json({
          message: "Invalid supplier ID",
        });
      }

      if (!(await Supplier.exists({ _id: supplier }))) {
        return res.status(400).json({
          message: "Supplier not found",
        });
      }
    }

    const product = await Product.create({
      productCode: "PRD-" + randomUUID(),
      name,
      category,
      price,
      quantity,
      supplier: supplier || null,
      expiry: expiry || null,
    });

    await product.populate("supplier", "name");

    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT - Update product information
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const allowedFields = [
      "name",
      "category",
      "price",
      "supplier",
      "expiry",
    ];

    const updates = {};

    for (const field of Object.keys(req.body)) {
      if (!allowedFields.includes(field)) {
        return res.status(400).json({
          message: `Field '${field}' cannot be updated here`,
        });
      }

      updates[field] = req.body[field];
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No product information provided",
      });
    }

    // Validate product name
    if (updates.name !== undefined) {
      if (
        typeof updates.name !== "string" ||
        !updates.name.trim()
      ) {
        return res.status(400).json({
          message: "Product name is required",
        });
      }

      updates.name = updates.name.trim();
    }

    // Validate category
    if (updates.category !== undefined) {
      if (
        typeof updates.category !== "string" ||
        !updates.category.trim()
      ) {
        return res.status(400).json({
          message: "Product category is required",
        });
      }

      updates.category = updates.category.trim();
    }

    // Validate price
    if (updates.price !== undefined) {
      if (
        typeof updates.price !== "number" ||
        !Number.isFinite(updates.price) ||
        updates.price < 0
      ) {
        return res.status(400).json({
          message: "Price must be a non-negative number",
        });
      }
    }

    // Validate supplier
    if (updates.supplier !== undefined) {
      if (
        updates.supplier === "" ||
        updates.supplier === null
      ) {
        updates.supplier = null;
      } else {
        if (!mongoose.isValidObjectId(updates.supplier)) {
          return res.status(400).json({
            message: "Invalid supplier ID",
          });
        }

        if (
          !(await Supplier.exists({
            _id: updates.supplier,
          }))
        ) {
          return res.status(400).json({
            message: "Supplier not found",
          });
        }
      }
    }

    // Validate expiry date
    if (updates.expiry !== undefined) {
      if (
        updates.expiry === "" ||
        updates.expiry === null
      ) {
        updates.expiry = null;
      } else if (
        typeof updates.expiry !== "string" ||
        Number.isNaN(Date.parse(updates.expiry))
      ) {
        return res.status(400).json({
          message: "Invalid expiry date",
        });
      }
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).populate("supplier", "name");

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.json(product);
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});



// DELETE - Remove product safely
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    if (product.quantity > 0) {
      return res.status(409).json({
        message: "Cannot delete product with available stock.",
      });
    }

    const hasHistory = await StockTransaction.exists({
      product: id,
    });

    if (hasHistory) {
      return res.status(409).json({
        message: "Cannot delete product with stock transaction history.",
      });
    }

    const deletedProduct = await Product.findOneAndDelete({
      _id: id,
      quantity: 0,
    });

    if (!deletedProduct) {
      return res.status(409).json({
        message: "Product changed during deletion. Please refresh and try again.",
      });
    }

    res.json({
      message: "Product deleted successfully",
    });

  } catch (error) {
    console.error("Product deletion failed:", error);

    res.status(500).json({
      message: "Failed to delete product.",
    });
  }
});



module.exports = router;