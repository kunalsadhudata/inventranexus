const express = require("express");
const ExcelJS = require("exceljs");
const PDFDocument = require("pdfkit");

const Order = require("../models/orderModel");

async function getCommerceMetrics() {
  const orders = await Order.find().lean();

  const completed = orders.filter(
    order => order.status === "Completed"
  );

  const now = new Date();
  const monthStart = new Date(Date.UTC(
    now.getUTCFullYear(), now.getUTCMonth(), 1
  ));
  const monthEnd = new Date(Date.UTC(
    now.getUTCFullYear(), now.getUTCMonth() + 1, 1
  ));

  return {
    totalOrders: orders.length,
    completedOrders: completed.length,
    cancelledOrders: orders.filter(
      order => order.status === "Cancelled"
    ).length,
    simulatedSales: completed.reduce(
      (sum, order) => sum + Number(order.totalAmount || 0), 0
    ),
    monthlySimulatedSales: completed.filter(order => {
      const date = new Date(order.createdAt);
      return date >= monthStart && date < monthEnd;
    }).reduce(
      (sum, order) => sum + Number(order.totalAmount || 0), 0
    ),
  };
}


const Product = require("../models/productModel");
const StockTransaction = require("../models/stockTransactionModel");

const router = express.Router();

const LOW_STOCK_THRESHOLD = 5;
const USD_TO_INR = 90.96;

function getExportCurrency(req) {
  return String(req.query.currency || "USD").toUpperCase() === "INR"
    ? "INR"
    : "USD";
}

function convertExportAmount(amount, currency) {
  if (amount == null || amount === "") return null;

  const value = Number(amount);

  if (!Number.isFinite(value)) return null;

  return Number(
    (currency === "INR" ? value * USD_TO_INR : value).toFixed(2)
  );
}

function formatExportAmount(amount, currency) {
  const value = convertExportAmount(amount, currency);

  if (value === null) return "Unavailable";

  return `${currency} ${value.toLocaleString(
    currency === "INR" ? "en-IN" : "en-US",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }
  )}`;
}

// ==========================================
// LOW STOCK REPORT
// ==========================================

router.get("/low-stock", async (req, res) => {
  try {
    const products = await Product.find({
      quantity: { $lte: LOW_STOCK_THRESHOLD },
    })
      .sort({ quantity: 1 })
      .lean();

    res.json(products);
  } catch (error) {
    console.error("Low stock report error:", error);

    res.status(500).json({
      message: "Unable to load low stock report.",
    });
  }
});

// ==========================================
// PRODUCT STOCK SUMMARY
// ==========================================

router.get("/stock-summary", async (req, res) => {
  try {
    const products = await Product.find(
      {},
      "productCode name category quantity price"
    )
      .sort({ name: 1 })
      .lean();

    res.json(products);
  } catch (error) {
    console.error("Stock summary error:", error);

    res.status(500).json({
      message: "Unable to load stock summary.",
    });
  }
});

// ==========================================
// STOCK MOVEMENT REPORT
// ==========================================

router.get("/stock-movement", async (req, res) => {
  try {
    const history = await StockTransaction.find()
      .populate("product", "name category productCode")
      .sort({ createdAt: -1 })
      .lean();

    res.json(history);
  } catch (error) {
    console.error("Stock movement error:", error);

    res.status(500).json({
      message: "Unable to load stock movements.",
    });
  }
});

// ==========================================
// REPORT OVERVIEW
// ==========================================

router.get("/overview", async (req, res) => {
  try {
    const [products, transactions] = await Promise.all([
      Product.find().lean(),

      StockTransaction.find()
        .populate("product", "name category productCode")
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const totalProducts = products.length;

    const totalStockUnits = products.reduce(
      (sum, product) => sum + Number(product.quantity ?? 0),
      0
    );

    const lowStockProducts = products.filter(
      (product) =>
        product.quantity != null &&
        product.quantity <= LOW_STOCK_THRESHOLD
    ).length;

    const outOfStockProducts = products.filter(
      (product) => product.quantity === 0
    ).length;

    const stockIn = transactions
      .filter((transaction) => transaction.type === "IN")
      .reduce(
        (sum, transaction) => sum + Number(transaction.quantity ?? 0),
        0
      );

    const stockOut = transactions
      .filter((transaction) => transaction.type === "OUT")
      .reduce(
        (sum, transaction) => sum + Number(transaction.quantity ?? 0),
        0
      );

    const categoryMap = new Map();

    products.forEach((product) => {
      const category = product.category || "Uncategorized";

      if (!categoryMap.has(category)) {
        categoryMap.set(category, {
          category,
          products: 0,
          stockUnits: 0,
        });
      }

      const entry = categoryMap.get(category);

      entry.products += 1;
      entry.stockUnits += Number(product.quantity ?? 0);
    });

    const movementMap = new Map();

    transactions.forEach((transaction) => {
      const date = new Date(transaction.createdAt)
        .toISOString()
        .slice(0, 10);

      if (!movementMap.has(date)) {
        movementMap.set(date, {
          date,
          stockIn: 0,
          stockOut: 0,
        });
      }

      const entry = movementMap.get(date);

      if (transaction.type === "IN") {
        entry.stockIn += Number(transaction.quantity ?? 0);
      }

      if (transaction.type === "OUT") {
        entry.stockOut += Number(transaction.quantity ?? 0);
      }
    });

    res.json({
      success: true,

      dataSource: "MongoDB",

      generatedAt: new Date().toISOString(),

      summary: {
        totalProducts,
        totalStockUnits,
        lowStockProducts,
        outOfStockProducts,
        totalTransactions: transactions.length,
        stockIn,
        stockOut,
        ...(await getCommerceMetrics()),

      },

      categoryDistribution: Array.from(categoryMap.values()),

      stockMovementTrend: Array.from(movementMap.values()).sort(
        (a, b) => a.date.localeCompare(b.date)
      ),

      products,

      recentTransactions: transactions.slice(0, 20),
    });
  } catch (error) {
    console.error("Report overview error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to generate report overview.",
    });
  }
});

// ==========================================
// EXCEL EXPORT
// ==========================================

async function exportExcel(req, res) {
  try {
    const currency = getExportCurrency(req);
    const [products, transactions] = await Promise.all([
      Product.find().sort({ name: 1 }).lean(),

      StockTransaction.find()
        .populate("product", "name category")
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const workbook = new ExcelJS.Workbook();

    workbook.creator = "InventraNexus";
    workbook.created = new Date();

    // SHEET 1: INVENTORY SUMMARY

    const stockSheet = workbook.addWorksheet("Stock Summary");

    stockSheet.columns = [
      { header: "Product Code", key: "code", width: 45 },
      { header: "Product Name", key: "name", width: 30 },
      { header: "Category", key: "category", width: 25 },
      { header: "Quantity", key: "quantity", width: 15 },
      { header: `Unit Price (${currency})`, key: "price", width: 22 },
      { header: "Stock Status", key: "status", width: 20 },
    ];

    products.forEach((product) => {
      const quantity = product.quantity ?? null;

      stockSheet.addRow({
        code: product.productCode || String(product._id),
        name: product.name,
        category: product.category,
        quantity,
        price: convertExportAmount(product.price, currency),

        status:
          quantity === null
            ? "Unknown"
            : quantity === 0
            ? "Out of Stock"
            : quantity <= LOW_STOCK_THRESHOLD
            ? "Critical"
            : quantity <= 20
            ? "Low Stock"
            : "In Stock",
      });
    });

    stockSheet.getColumn("price").numFmt = "#,##0.00";

    // SHEET 2: STOCK MOVEMENTS

    const movementSheet = workbook.addWorksheet("Stock Movements");

    movementSheet.columns = [
      { header: "Transaction ID", key: "id", width: 30 },
      { header: "Date (UTC)", key: "date", width: 25 },
      { header: "Product", key: "product", width: 30 },
      { header: "Movement Type", key: "type", width: 20 },
      { header: "Quantity", key: "quantity", width: 15 },
      { header: "Remarks", key: "remarks", width: 45 },
    ];

    transactions.forEach((transaction) => {
      movementSheet.addRow({
        id: String(transaction._id),
        date: new Date(transaction.createdAt).toISOString(),
        product: transaction.product?.name || "Unavailable product",
        type: transaction.type,
        quantity: transaction.quantity,
        remarks: transaction.remarks || "",
      });
    });

    // SHEET 3: REPORT INFORMATION

    const infoSheet = workbook.addWorksheet("Report Information");

    infoSheet.columns = [
      { header: "Metric", key: "metric", width: 30 },
      { header: "Value", key: "value", width: 65 },
    ];

    const commerce = await getCommerceMetrics();
    infoSheet.addRows([
      { metric: "Data Source", value: "MongoDB" },
      { metric: "Generated At", value: new Date().toISOString() },
      { metric: "Total Products", value: products.length },
      { metric: "Total Transactions", value: transactions.length },
      { metric: "Low Stock Threshold", value: LOW_STOCK_THRESHOLD },
      { metric: `Simulated Sales (${currency})`, value: convertExportAmount(commerce.simulatedSales, currency) },
      { metric: "Total Orders", value: commerce.totalOrders },
      { metric: "Completed Orders", value: commerce.completedOrders },
      { metric: "Cancelled Orders", value: commerce.cancelledOrders },
      { metric: `Monthly Simulated Sales (${currency})`, value: convertExportAmount(commerce.monthlySimulatedSales, currency) },
      {
        metric: "Currency",
        value: currency,
      },
      {
        metric: "Base Currency",
        value: "USD",
      },
      {
        metric: "Fixed Demo Exchange Rate",
        value: "1 USD = 90.96 INR; not a live market rate",
      },
    ]);

    // PROFESSIONAL FORMATTING

    workbook.eachSheet((worksheet) => {
      worksheet.views = [{ state: "frozen", ySplit: 1 }];

      const header = worksheet.getRow(1);

      header.height = 25;

      header.eachCell((cell) => {
        cell.font = {
          bold: true,
          color: { argb: "FFFFFFFF" },
        };

        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF4338CA" },
        };

        cell.alignment = {
          vertical: "middle",
        };
      });
    });

    stockSheet.autoFilter = "A1:F1";
    movementSheet.autoFilter = "A1:F1";

    const buffer = await workbook.xlsx.writeBuffer();

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="InventraNexus_Inventory_Report.xlsx"'
    );

    res.send(Buffer.from(buffer));
  } catch (error) {
    console.error("Excel export error:", error);

    if (!res.headersSent) {
      res.status(500).json({
        message: "Unable to export Excel report.",
      });
    }
  }
}

// ==========================================
// PDF EXPORT
// ==========================================

async function exportPDF(req, res) {
  try {
    const currency = getExportCurrency(req);
    const commerce = await getCommerceMetrics();
    const products = await Product.find()
      .sort({ name: 1 })
      .lean();

    const transactionCount = await StockTransaction.countDocuments();

    const totalStockUnits = products.reduce(
      (sum, product) => sum + Number(product.quantity ?? 0),
      0
    );

    const lowStockProducts = products.filter(
      (product) =>
        product.quantity != null &&
        product.quantity <= LOW_STOCK_THRESHOLD
    ).length;

    const doc = new PDFDocument({
      size: "A4",
      margin: 45,
      bufferPages: true,
    });

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="InventraNexus_Inventory_Report.pdf"'
    );

    doc.on("error", (error) => {
      console.error("PDF stream error:", error);
      res.destroy(error);
    });

    doc.pipe(res);

    doc
      .font("Helvetica-Bold")
      .fontSize(24)
      .fillColor("#312E81")
      .text("InventraNexus", { align: "center" });

    doc
      .font("Helvetica")
      .fontSize(14)
      .fillColor("#475569")
      .text("Inventory Analytics Report", { align: "center" });

    doc.moveDown();

    doc
      .fontSize(10)
      .text(`Generated: ${new Date().toISOString()}`)
      .text("Data Source: MongoDB")
      .text("Report Type: Live Inventory Snapshot")
      .text(`Reporting Currency: ${currency}`)
      .text("Base Currency: USD")
      .text("Fixed Demo Rate: 1 USD = 90.96 INR");

    doc.moveDown();

    doc
      .font("Helvetica-Bold")
      .fontSize(15)
      .fillColor("#312E81")
      .text("Executive Summary");

    doc.moveDown(0.5);

    doc
      .font("Helvetica")
      .fontSize(12)
      .fillColor("#111827")
      .text(`Total Products: ${products.length}`)
      .text(`Total Stock Units: ${totalStockUnits}`)
      .text(`Stock Alerts (0-5 units): ${lowStockProducts}`)
      .text(`Stock Transactions: ${transactionCount}`)
      .text(`Simulated Sales: ${formatExportAmount(commerce.simulatedSales, currency)}`)
      .text(`Total Orders: ${commerce.totalOrders}`);

    doc.moveDown();

    doc
      .font("Helvetica-Bold")
      .fontSize(15)
      .fillColor("#312E81")
      .text("Product Stock Summary");

    doc.moveDown(0.5);

    if (products.length === 0) {
      doc
        .font("Helvetica")
        .fontSize(11)
        .fillColor("#64748B")
        .text("No inventory products are currently available.");
    }

    products.forEach((product, index) => {
      if (doc.y > 720) {
        doc.addPage();
      }

      doc
        .font("Helvetica-Bold")
        .fontSize(12)
        .fillColor("#312E81")
        .text(`${index + 1}. ${product.name}`);

      doc
        .font("Helvetica")
        .fontSize(10)
        .fillColor("#475569")
        .text(`Category: ${product.category || "Uncategorized"}`)
        .text(`Quantity: ${product.quantity ?? "Unavailable"}`)
        .text(`Unit Price: ${formatExportAmount(product.price, currency)}`);

      doc.moveDown(0.7);
    });

    doc.moveDown();

    doc
      .fontSize(9)
      .fillColor("#64748B")
      .text(
        "Note: Monetary values follow the selected reporting currency using a fixed demonstration rate. Stored database values remain unchanged. Sales figures represent completed simulated orders only."
      );

    doc.end();
  } catch (error) {
    console.error("PDF export error:", error);

    if (!res.headersSent) {
      res.status(500).json({
        message: "Unable to export PDF report.",
      });
    } else {
      res.destroy(error);
    }
  }
}

// ==========================================
// EXPORT ROUTES
// ==========================================

router.get("/export-excel", exportExcel);

router.get("/export", async (req, res) => {
  const type = String(req.query.type || "").toLowerCase();

  if (type === "excel") {
    return exportExcel(req, res);
  }

  if (type === "pdf") {
    return exportPDF(req, res);
  }

  return res.status(400).json({
    message: "Invalid export type. Use pdf or excel.",
  });
});

module.exports = router;
