const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema(
  {
    cartKey: {
      type: String,
      required: true,
      default: "internal-sales",
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Quantity must be a positive integer",
      },
    },
  },
  {
    timestamps: true,
  }
);

cartSchema.index(
  { cartKey: 1, product: 1 },
  { unique: true }
);

module.exports =
  mongoose.models.SalesCartItem ||
  mongoose.model("SalesCartItem", cartSchema);