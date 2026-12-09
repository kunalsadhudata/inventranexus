const express = require("express");
const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const Order = require("../models/orderModel");
const Product = require("../models/productModel");
const CartItem = require("../models/cartModel");
const StockTransaction = require("../models/stockTransactionModel");

const router = express.Router();

const CART_KEY = "internal-sales";

const roundMoney = (value) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

function fail(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

// GET ALL ORDERS
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// CHECKOUT
router.post("/checkout", async (req, res) => {
  let session;

  try {
    const {
      customerName,
      customerEmail = "",
      customerPhone = "",
      paymentMethod,
      checkoutKey,
    } = req.body;

    if (
      typeof customerName !== "string" ||
      !customerName.trim() ||
      customerName.trim().length > 120
    ) {
      fail("Valid customer name is required");
    }

    if (
      typeof customerEmail !== "string" ||
      typeof customerPhone !== "string"
    ) {
      fail("Invalid customer contact details");
    }

    if (
      customerEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        customerEmail.trim()
      )
    ) {
      fail("Invalid customer email");
    }

    if (
      !["Cash", "Card", "UPI"].includes(paymentMethod)
    ) {
      fail("Invalid payment method");
    }

    if (
      typeof checkoutKey !== "string" ||
      !checkoutKey.trim() ||
      checkoutKey.length > 100
    ) {
      fail("Valid checkout key is required");
    }

    // Ensure unique indexes exist before checkout.
    await Order.init();

    session = await mongoose.startSession();

    let result;
    let replayed = false;

    await session.withTransaction(async () => {
      replayed = false;

      const existingOrder = await Order.findOne({
        checkoutKey,
      }).session(session);

      if (existingOrder) {
        result = existingOrder;
        replayed = true;
        return;
      }

      const cartItems = await CartItem.find({
        cartKey: CART_KEY,
      }).session(session);

      if (!cartItems.length) {
        fail("Shopping cart is empty");
      }

      const orderCode = `ORD-${randomUUID()}`;

      const items = [];
      let totalQuantity = 0;
      let totalAmount = 0;

      for (const cartItem of cartItems) {
        const quantity = cartItem.quantity;

        if (
          !Number.isSafeInteger(quantity) ||
          quantity <= 0
        ) {
          fail("Invalid cart quantity");
        }

        const product = await Product.findOneAndUpdate(
          {
            _id: cartItem.product,
            quantity: { $gte: quantity },
          },
          {
            $inc: { quantity: -quantity },
          },
          {
            new: false,
            session,
          }
        );

        if (!product) {
          fail(
            "Product unavailable or insufficient stock",
            409
          );
        }

        if (
          !Number.isFinite(product.price) ||
          product.price < 0
        ) {
          fail("Invalid product price");
        }

        const unitPrice = product.price;
        const lineTotal = roundMoney(
          unitPrice * quantity
        );

        items.push({
          product: product._id,
          productCode: product.productCode,
          name: product.name,
          category: product.category,
          quantity,
          unitPrice,
          lineTotal,
        });

        totalQuantity += quantity;
        totalAmount += lineTotal;

        await StockTransaction.create(
          [
            {
              product: product._id,
              type: "OUT",
              quantity,
              previousQuantity: product.quantity,
              newQuantity: product.quantity - quantity,
              remarks: `Customer order ${orderCode}`,
            },
          ],
          { session }
        );
      }

      const [order] = await Order.create(
        [
          {
            orderCode,
            checkoutKey,
            customerName: customerName.trim(),
            customerEmail: customerEmail.trim(),
            customerPhone: customerPhone.trim(),
            items,
            totalQuantity,
            totalAmount: roundMoney(totalAmount),
            paymentMethod,
            paymentStatus: "Simulated",
            status: "Completed",
          },
        ],
        { session }
      );

      await CartItem.deleteMany(
        {
          cartKey: CART_KEY,
          _id: {
            $in: cartItems.map((item) => item._id),
          },
        },
        { session }
      );

      result = order;
    });

    res.status(replayed ? 200 : 201).json({
      message: replayed
        ? "Order already processed"
        : "Order completed successfully",
      order: result,
      replayed,
    });
  } catch (error) {
    if (
      error.code === 11000 &&
      typeof req.body.checkoutKey === "string"
    ) {
      try {
        const existingOrder = await Order.findOne({
          checkoutKey: req.body.checkoutKey,
        });

        if (existingOrder) {
          return res.json({
            message: "Order already processed",
            order: existingOrder,
            replayed: true,
          });
        }
      } catch (lookupError) {
        return res.status(500).json({
          message: lookupError.message,
        });
      }
    }

    res.status(error.status || 500).json({
      message: error.message,
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
});

// GET SINGLE ORDER
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// CANCEL ORDER AND RESTORE INVENTORY
router.put("/:id/cancel", async (req, res) => {
  const mongoose = require("mongoose");
  const Order = require("../models/orderModel");
  const Product = require("../models/productModel");
  const StockTransaction = require("../models/stockTransactionModel");

  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      message: "Invalid order ID",
    });
  }

  let session;

  try {
    session = await mongoose.startSession();

    let cancelledOrder;

    await session.withTransaction(async () => {
      const order = await Order.findById(
        req.params.id
      ).session(session);

      if (!order) {
        throw Object.assign(new Error("Order not found"), {
          status: 404,
        });
      }

      if (order.status !== "Completed") {
        throw Object.assign(
          new Error("Only completed orders can be cancelled"),
          { status: 409 }
        );
      }

      for (const item of order.items) {
        const product = await Product.findById(
          item.product
        ).session(session);

        if (!product) {
          throw Object.assign(
            new Error("Linked product not found"),
            { status: 409 }
          );
        }

        const previousQuantity = product.quantity;
        const newQuantity = previousQuantity + item.quantity;

        if (!Number.isSafeInteger(newQuantity)) {
          throw new Error("Invalid restored stock quantity");
        }

        product.quantity = newQuantity;
        await product.save({ session });

        await StockTransaction.create(
          [
            {
              product: product._id,
              type: "IN",
              quantity: item.quantity,
              previousQuantity,
              newQuantity,
              remarks: `Order cancellation: ${order.orderCode}`,
            },
          ],
          { session }
        );
      }

      order.status = "Cancelled";
      order.cancelledAt = new Date();

      cancelledOrder = await order.save({ session });
    });

    return res.json(cancelledOrder);
  } catch (error) {
    return res.status(error.status || 500).json({
      message: error.message || "Order cancellation failed",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
});

module.exports = router;