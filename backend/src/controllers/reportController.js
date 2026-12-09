const ExcelJS = require("exceljs");
const Product = require("../../models/productModel");
const StockTransaction = require("../../models/stockTransactionModel");

exports.generateReport = async (req, res) => {
  try {
    const [products, transactions] = await Promise.all([
      Product.find().sort({ name: 1 }).lean(),
      StockTransaction.find().lean(),
    ]);

    const totalStockUnits = products.reduce(
      (sum, product) => sum + Number(product.quantity ?? 0),
      0
    );

    const lowStockProducts = products.filter(
      (product) =>
        product.quantity != null && product.quantity <= 5
    ).length;

    const workbook = new ExcelJS.Workbook();

    workbook.creator = "InventraNexus";
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet("Inventory Report");

    worksheet.columns = [
      { width: 35 },
      { width: 30 },
      { width: 20 },
      { width: 20 },
    ];

    worksheet.addRow(["INVENTRANEXUS INVENTORY REPORT"]);
    worksheet.addRow(["Data Source", "MongoDB"]);
    worksheet.addRow(["Generated At", new Date().toISOString()]);
    worksheet.addRow([]);

    worksheet.addRow(["EXECUTIVE SUMMARY"]);
    worksheet.addRow(["Total Products", products.length]);
    worksheet.addRow(["Total Stock Units", totalStockUnits]);
    worksheet.addRow(["Low Stock Products", lowStockProducts]);
    worksheet.addRow(["Stock Transactions", transactions.length]);
    worksheet.addRow(["Total Revenue", "Not available"]);
    worksheet.addRow(["Total Orders", "Not available"]);
    worksheet.addRow([]);

    worksheet.addRow(["PRODUCT STOCK SUMMARY"]);

    const header = worksheet.addRow([
      "Product Name",
      "Category",
      "Quantity",
      "Unit Price",
    ]);

    products.forEach((product) => {
      worksheet.addRow([
        product.name,
        product.category,
        product.quantity ?? null,
        product.price ?? null,
      ]);
    });

    if (products.length === 0) {
      worksheet.addRow(["No inventory products available"]);
    }

    [1, 5, 13, header.number].forEach((rowNumber) => {
      const row = worksheet.getRow(rowNumber);

      row.font = {
        bold: true,
        color: { argb: "FFFFFFFF" },
      };

      row.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF142D4E" },
      };

      row.height = 24;
    });

    const buffer = await workbook.xlsx.writeBuffer();

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="InventraNexus_Report.xlsx"'
    );

    res.send(Buffer.from(buffer));
  } catch (error) {
    console.error("Report generation error:", error);

    if (!res.headersSent) {
      res.status(500).json({
        message: "Unable to generate inventory report.",
      });
    }
  }
};