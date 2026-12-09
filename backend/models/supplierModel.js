const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const supplierSchema = new mongoose.Schema({
  supplierCode: {
    type: String,
    default: () => `SUP-${randomUUID()}`,
  },

  name: {
    type: String,
    required: true,
    trim: true,
  },

  contactPerson: {
    type: String,
    trim: true,
    default: "",
  },

  email: {
    type: String,
    trim: true,
    default: "",
  },

  phone: {
    type: String,
    trim: true,
    default: "",
  },

  address: {
    type: String,
    trim: true,
    default: "",
  },

  category: {
    type: String,
    trim: true,
    default: "General",
  },

  status: {
    type: String,
    enum: ["Active", "Inactive"],
    default: "Active",
  },

  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: null,
  },

  orders: {
    type: Number,
    min: 0,
    default: 0,
  },

  revenue: {
    type: Number,
    min: 0,
    default: 0,
  },

  lastOrder: {
    type: Date,
    default: null,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports =
  mongoose.models.Supplier ||
  mongoose.model("Supplier", supplierSchema);