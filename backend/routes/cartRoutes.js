const express = require("express");
const mongoose = require("mongoose");

const CartItem = require("../models/cartModel");
const Product = require("../models/productModel");

const router = express.Router();

const CART_KEY = "internal-sales";

const validQuantity = (quantity) =>
  Number.isSafeInteger(quantity) && quantity > 0;

const validId = (id) =>
  typeof id === "string" &&
  /^[a-fA-F0-9]{24}$/.test(id);

// GET CART
router.get("/", async (req, res) => {
  try {
    const records = await CartItem.find({
      cartKey: CART_KEY,
    })
      .populate(
        "product",
        "productCode name category price quantity"
      )
      .sort({ createdAt: 1 });

    const items = records.map((record) => {
      const product = record.product;

      return {
        _id: record._id,
        productId: product?._id || null,
        productCode: product?.productCode || "",
        name: product?.name || "Unavailable Product",
        category: product?.category || "",
        price: product?.price ?? 0,
        quantity: record.quantity,
        availableStock: product?.quantity ?? 0,
        subtotal:
          (product?.price ?? 0) * record.quantity,
        available:
          !!product &&
          product.quantity >= record.quantity,
      };
    });

    const totalQuantity = items.reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    const totalAmount = items.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );

    res.json({
      items,
      itemCount: items.length,
      totalQuantity,
      totalAmount,
      canCheckout:
        items.length > 0 &&
        items.every((item) => item.available),
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// ADD PRODUCT TO CART
router.post("/", async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!validId(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    if (!validQuantity(quantity)) {
      return res.status(400).json({
        message: "Quantity must be a positive integer",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    if (quantity > product.quantity) {
      return res.status(400).json({
        message: "Insufficient stock",
      });
    }

    const filter = {
      cartKey: CART_KEY,
      product: productId,
    };

    const updated = await CartItem.findOneAndUpdate(
      {
        ...filter,
        quantity: {
          $lte: product.quantity - quantity,
        },
      },
      {
        $inc: { quantity },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (updated) {
      return res.status(200).json({
        message: "Cart quantity updated",
        item: updated,
      });
    }

    const existing = await CartItem.exists(filter);

    if (existing) {
      return res.status(400).json({
        message: "Requested quantity exceeds available stock",
      });
    }

    const item = await CartItem.create({
      ...filter,
      quantity,
    });

    res.status(201).json({
      message: "Product added to cart",
      item,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Cart changed. Please retry.",
      });
    }

    res.status(500).json({
      message: error.message,
    });
  }
});

// UPDATE CART QUANTITY
router.put("/:id", async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!validId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid cart item ID",
      });
    }

    if (!validQuantity(quantity)) {
      return res.status(400).json({
        message: "Quantity must be a positive integer",
      });
    }

    const item = await CartItem.findOne({
      _id: req.params.id,
      cartKey: CART_KEY,
    });

    if (!item) {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    const product = await Product.findById(item.product);

    if (!product) {
      return res.status(404).json({
        message: "Product no longer available",
      });
    }

    if (quantity > product.quantity) {
      return res.status(400).json({
        message: "Insufficient stock",
      });
    }

    const updated = await CartItem.findOneAndUpdate(
      {
        _id: item._id,
        cartKey: CART_KEY,
      },
      {
        $set: { quantity },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updated) {
      return res.status(404).json({
        message: "Cart item no longer exists",
      });
    }

    res.json({
      message: "Cart updated successfully",
      item: updated,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// CLEAR CART
router.delete("/", async (req, res) => {
  try {
    const result = await CartItem.deleteMany({
      cartKey: CART_KEY,
    });

    res.json({
      message: "Cart cleared successfully",
      removedItems: result.deletedCount,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// REMOVE CART ITEM
router.delete("/:id", async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid cart item ID",
      });
    }

    const item = await CartItem.findOneAndDelete({
      _id: req.params.id,
      cartKey: CART_KEY,
    });

    if (!item) {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    res.json({
      message: "Product removed from cart",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;