const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const StockTransaction = require("../models/stockTransactionModel");
const Product = require("../models/productModel");

const createError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

// Shared stock movement handler
const handleStockMovement = (type) => async (req, res) => {
  let session;

  try {
    const { productId, quantity, remarks } = req.body || {};

    // Validate product ID
    if (
      typeof productId !== "string" ||
      !mongoose.isValidObjectId(productId)
    ) {
      throw createError(400, "Invalid product ID");
    }

    // Validate quantity
    if (
      !Number.isSafeInteger(quantity) ||
      quantity <= 0
    ) {
      throw createError(
        400,
        "Quantity must be a positive whole number"
      );
    }

    // Validate remarks
    if (
      remarks !== undefined &&
      remarks !== null &&
      (
        typeof remarks !== "string" ||
        remarks.length > 500
      )
    ) {
      throw createError(400, "Invalid remarks");
    }

    session = await mongoose.startSession();

    let result;

    await session.withTransaction(async () => {

      const product = await Product
        .findById(productId)
        .session(session);

      if (!product) {
        throw createError(404, "Product not found");
      }

      const previousQuantity = product.quantity;

      if (
        !Number.isSafeInteger(previousQuantity) ||
        previousQuantity < 0
      ) {
        throw createError(
          409,
          "Existing stock quantity is invalid"
        );
      }

      // Prevent overselling
      if (
        type === "OUT" &&
        previousQuantity < quantity
      ) {
        throw createError(400, "Insufficient stock");
      }

      const newQuantity =
        type === "IN"
          ? previousQuantity + quantity
          : previousQuantity - quantity;

      if (!Number.isSafeInteger(newQuantity)) {
        throw createError(
          400,
          "Resulting stock quantity exceeds supported limit"
        );
      }

      // Update product inventory
      product.quantity = newQuantity;

      await product.save({ session });

      // Record transaction in the same session
      const transaction = new StockTransaction({
        product: productId,
        type,
        quantity,
        previousQuantity,
        newQuantity,
        remarks: remarks || "",
      });

      await transaction.save({ session });

      result = {
        message:
          type === "IN"
            ? "Stock added successfully"
            : "Stock removed successfully",
        product,
        transaction,
      };
    });

    res.status(201).json(result);

  } catch (error) {
    const status = error.status || 500;

    const message =
      status === 500
        ? "Stock movement failed"
        : error.message;

    if (status === 500) {
      console.error("Stock movement error:", error);
    }

    res.status(status).json({
      message,
      error: message,
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// STOCK IN
router.post("/in", handleStockMovement("IN"));

// STOCK OUT
router.post("/out", handleStockMovement("OUT"));

// GET STOCK HISTORY
router.get("/history", async (req, res) => {
  try {
    const history = await StockTransaction
      .find()
      .populate("product", "name category productCode")
      .sort({ createdAt: -1, _id: -1 });

    res.json(history);

  } catch (error) {
    console.error("Stock history error:", error);

    res.status(500).json({
      message: "Failed to load stock history",
      error: "Failed to load stock history",
    });
  }
});

module.exports = router;
