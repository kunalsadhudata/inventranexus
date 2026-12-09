
const Product = require("../../models/productModel");
const StockTransaction = require("../../models/stockTransactionModel");

// GET /api/forecast
// Demand forecast based on actual stock dispatch history.
exports.getForecast = async (req, res) => {
  try {
    const products = await Product.find().lean();

    const transactions = await StockTransaction.find({
      type: "OUT",
    })
      .sort({ createdAt: 1 })
      .lean();

    const now = new Date();

    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(now.getDate() - 30);

    const sixtyDaysAgo = new Date(now);
    sixtyDaysAgo.setDate(now.getDate() - 60);

    const forecasts = products.map((product) => {
      const history = transactions.filter(
        (transaction) =>
          String(transaction.product) === String(product._id)
      );

      const last30Days = history.filter(
        (transaction) =>
          new Date(transaction.createdAt) >= thirtyDaysAgo
      );

      const previous30Days = history.filter((transaction) => {
        const date = new Date(transaction.createdAt);
        return date >= sixtyDaysAgo && date < thirtyDaysAgo;
      });

      const demand = (records) =>
        records.reduce(
          (total, transaction) => total + transaction.quantity,
          0
        );

      const currentDemand = demand(last30Days);
      const previousDemand = demand(previous30Days);

      const predictedDemand = currentDemand;
      const dailyAverage = currentDemand / 30;

      const growth =
        previousDemand > 0
          ? ((currentDemand - previousDemand) / previousDemand) * 100
          : null;

      let demandLevel = "Low";

      if (currentDemand >= 100) {
        demandLevel = "High";
      } else if (currentDemand >= 30) {
        demandLevel = "Medium";
      }

      return {
        productId: product._id,
        name: product.name,
        category: product.category,
        currentStock: product.quantity,
        demandLast30Days: currentDemand,
        previous30DaysDemand: previousDemand,
        averageDailyDemand: Number(dailyAverage.toFixed(2)),
        predictedDemandNext30Days: predictedDemand,
        estimatedGrowth:
          growth === null ? null : Number(growth.toFixed(1)),
        demandLevel,
        historyAvailable: history.length > 0,
        reorderRequired: product.quantity < predictedDemand,
        recommendedReorderQuantity: Math.max(
          0,
          predictedDemand - product.quantity
        ),
      };
    });

    const totalDemand = forecasts.reduce(
      (sum, item) => sum + item.demandLast30Days,
      0
    );

    res.status(200).json({
      success: true,
      period: "Last 30 days",
      forecastHorizon: "Next 30 days",
      summary: {
        totalProducts: products.length,
        totalDemand,
        highDemandProducts: forecasts.filter(
          (item) => item.demandLevel === "High"
        ).length,
        reorderProducts: forecasts.filter(
          (item) => item.reorderRequired
        ).length,
        productsWithHistory: forecasts.filter(
          (item) => item.historyAvailable
        ).length,
      },
      forecasts,
    });
  } catch (error) {
    console.error("Forecast generation error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to generate forecast",
    });
  }
};
