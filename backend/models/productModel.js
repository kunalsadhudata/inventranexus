const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  productCode: {
    type: String,
    trim: true,
    unique: true,
    sparse: true,
  },

  name: {
    type: String,
    required: true,
    trim: true,
  },

  category: {
    type: String,
    default: "General",
  },

  price: {
    type: Number,
    required: true,
    default: 0,
    min: 0,
  },

  quantity: {
    type: Number,
    default: 0,
    min: 0,
  },

  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Supplier",
    default: null,
  },

  expiry: {
    type: Date,
    default: null,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports =
  mongoose.models.Product ||
  mongoose.model("Product", productSchema);