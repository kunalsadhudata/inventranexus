const mongoose = require("mongoose");

const stockTransactionSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
    index: true,
  },

  type: {
    type: String,
    enum: ["IN", "OUT"],
    required: true,
  },

  quantity: {
    type: Number,
    required: true,
    min: 1,
    validate: {
      validator: Number.isSafeInteger,
      message: "Quantity must be a positive whole number",
    },
  },

  previousQuantity: {
    type: Number,
    min: 0,
    default: null,
  },

  newQuantity: {
    type: Number,
    min: 0,
    default: null,
  },

  remarks: {
    type: String,
    trim: true,
    maxlength: 500,
    default: "",
  },

  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

module.exports =
  mongoose.models.StockTransaction ||
  mongoose.model("StockTransaction", stockTransactionSchema);
