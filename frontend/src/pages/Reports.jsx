import AnimatedNumber from "../components/ui/AnimatedNumber";


import React, { useState, useEffect } from "react";
import API from "../api/axios";
import { useCurrency, USD_TO_INR } from "../context/CurrencyContext";
import { useTheme } from "../theme/ThemeContext";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";

import {
  Package,
  Layers,
  AlertTriangle,

  RefreshCw,
  FileSpreadsheet,
  FileText,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";

const COLORS = [
  "#4338CA",
  "#6366F1",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#A78BFA",
  "#22D3EE",
];

const CARD =
  "bg-white/90 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm p-6";

const formatNumber = (value, decimals = 0) => {
  if (value == null || !Number.isFinite(Number(value))) {
    return "N/A";
  }

  return Number(value).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

const EmptyState = ({ message }) => (
  <div className="flex flex-col items-center justify-center py-16 text-slate-500 dark:text-slate-400">
    <Package size={36} className="mb-3 opacity-50" />
    <p className="text-sm text-center">{message}</p>
  </div>
);

const Reports = () => {
  const { currency, formatCurrency } = useCurrency();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const chartText = isDark ? "#CBD5E1" : "#475569";
  const chartGrid = isDark ? "#334155" : "#E2E8F0";
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState("");
  const [exportError, setExportError] = useState("");

  // ==========================================
  // LOAD REPORT DATA
  // ==========================================

  const fetchReports = async () => {
    setLoading(true);
    setError("");
    setReport(null);

    try {
      const response = await API.get("/reports/overview");

      if (response.data.success) {
        setReport(response.data);
      } else {
        setError("Unable to load live inventory reports.");
      }
} catch (err) {
      console.error("Report loading error:", err);
      setError("Unable to load reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // ==========================================
  // REPORT METRICS
  // ==========================================

  const summary = report?.summary || {};

  const products = report?.products || [];

  const transactions = report?.recentTransactions || [];

  const categoryData = (
    report?.categoryDistribution || []
  ).filter((item) => item.products > 0);

  const movementData = report?.stockMovementTrend || [];

  // ==========================================
  // EXPORT REPORTS
  // ==========================================

  const handleExport = async (type) => {
    setExporting(type);
    setExportError("");

    let url;

    try {
      const endpoint =
        type === "pdf"
          ? "/reports/export?type=pdf"
          : "/reports/export-excel";

      const response = await API.get(endpoint, {
        responseType: "blob",
        params: { currency },
      });

      const expectedType =
        type === "pdf"
          ? "application/pdf"
          : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

      const contentType =
        response.headers["content-type"] || "";

      if (!contentType.includes(expectedType)) {
        throw new Error("Unexpected report file format.");
      }

      const blob = new Blob([response.data], {
        type: expectedType,
      });

      url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;

      link.download =
        type === "pdf"
          ? `InventraNexus_Inventory_Report_${currency}.pdf`
          : `InventraNexus_Inventory_Report_${currency}.xlsx`;

      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Report export error:", err);

      setExportError(
        "Unable to download the report. Please try again."
      );
    } finally {
      if (url) {
        window.setTimeout(
          () => window.URL.revokeObjectURL(url),
          1000
        );
      }

      setExporting("");
    }
  };

  // ==========================================
  // KPI CARDS
  // ==========================================

  const kpis = [
    {
      title: "Total Orders",
      value: <AnimatedNumber value={summary.totalOrders} formatter={formatNumber} />,
      subtitle: "All recorded customer orders",
      icon: FileText,
      color: "#6366F1",
    },
    {
      title: "Completed Orders",
      value: <AnimatedNumber value={summary.completedOrders} formatter={formatNumber} />,
      subtitle: "Successfully completed orders",
      icon: Package,
      color: "#16A34A",
    },
    {
      title: "Cancelled Orders",
      value: <AnimatedNumber value={summary.cancelledOrders} formatter={formatNumber} />,
      subtitle: "Cancelled customer orders",
      icon: AlertTriangle,
      color: "#DC2626",
    },
    {
      title: "Simulated Sales",
      value: summary.simulatedSales == null
        ? "N/A"
        : <AnimatedNumber value={summary.simulatedSales} formatter={formatCurrency} />,
      subtitle: "Completed simulated orders only",
      icon: FileSpreadsheet,
      color: "#0891B2",
    },
    {
      title: "Total Products",
      value: <AnimatedNumber value={summary.totalProducts} formatter={formatNumber} />,
      subtitle: "Registered inventory products",
      icon: Package,
      color: "#6366F1",
    },
    {
      title: "Total Stock Units",
      value: <AnimatedNumber value={summary.totalStockUnits} formatter={formatNumber} />,
      subtitle: "Current inventory quantity",
      icon: Layers,
      color: "#16A34A",
    },
    {
      title: "Stock Alerts",
      value: <AnimatedNumber value={summary.lowStockProducts} formatter={formatNumber} />,
      subtitle: "Products with 5 or fewer units, including zero",
      icon: AlertTriangle,
      color: "#F59E0B",
    },
    {
      title: "Stock Transactions",
      value: <AnimatedNumber value={summary.totalTransactions} formatter={formatNumber} />,
      subtitle: report
        ? `Recorded inventory movements`
        : "Inventory data unavailable",
      icon: AlertTriangle,
      color: "#F59E0B",
    },
  ];

  return (
    <div className="space-y-6 text-gray-900 dark:text-gray-100 min-h-screen transition-colors duration-300">

      {/* HEADER */}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Reports & Analytics
          </h1>

          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Live inventory, commerce and operational analytics
          </p>
        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={fetchReports}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-indigo-200 dark:border-indigo-500/30 rounded-xl bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={() => handleExport("pdf")}
            disabled={!!exporting || loading || !report}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-indigo-200 dark:border-indigo-500/30 rounded-xl bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors disabled:opacity-50"
          >
            <FileText size={16} />
            {exporting === "pdf" ? "Exporting..." : "PDF"}
          </button>

          <button
            onClick={() => handleExport("excel")}
            disabled={!!exporting || loading || !report}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-indigo-200 dark:border-indigo-500/30 rounded-xl bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors disabled:opacity-50"
          >
            <FileSpreadsheet size={16} />
            {exporting === "excel" ? "Exporting..." : "Excel"}
          </button>

          

        </div>
      </div>

      {/* CURRENCY INFORMATION */}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/70 dark:border-indigo-500/20 bg-indigo-50/80 dark:bg-indigo-500/10 px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">
            Reporting Currency: {currency}
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Base currency: USD. Fixed demo rate: 1 USD = {USD_TO_INR} INR.
            PDF and Excel exports follow your selected currency.
          </p>
        </div>

        <span className="rounded-lg bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
          {currency}
        </span>
      </div>

      {/* STATUS MESSAGES */}

      {loading && (
        <div className="bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 rounded-xl p-4 text-sm">
          Loading inventory reports...
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 rounded-xl p-4 text-sm">
          {error}
        </div>
      )}



      {exportError && (
        <div className="bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 rounded-xl p-4 text-sm">
          {exportError}
        </div>
      )}

      {!loading && (
        <>

          {/* KPI CARDS */}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">

            {kpis.map((kpi) => {
              const Icon = kpi.icon;

              return (
                <div
                  key={kpi.title}
                  className="bg-white/90 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm p-5 border-l-4"
                  style={{ borderLeftColor: kpi.color }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {kpi.title}
                    </p>

                    <Icon
                      size={28}
                      style={{ color: kpi.color }}
                    />
                  </div>

                  <h2 className="text-2xl font-bold mt-3">
                    {kpi.value}
                  </h2>

                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                    {kpi.subtitle}
                  </p>
                </div>
              );
            })}

          </div>

          {/* DATA SOURCE INFORMATION */}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            <div className={CARD}>
              <h3 className="font-semibold mb-2">
                Live Inventory Data
              </h3>

              <p className="text-sm text-slate-500 dark:text-slate-400">
                Inventory quantities and stock movements are
                retrieved from MongoDB.
              </p>

              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Customer orders and simulated sales are retrieved from MongoDB. Sales totals exclude cancelled orders. No real payments are processed.
              </p>

              <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
                {report?.generatedAt
                  ? `Updated: ${new Date(
                      report.generatedAt
                    ).toLocaleString()}`
                  : "Report unavailable"}
              </p>
            </div>

            <div className={CARD}>
              <h3 className="font-semibold mb-2">
                Inventory Health
              </h3>

              <p className="text-sm text-slate-500 dark:text-slate-400">
                Stock alerts (0-5 units): {formatNumber(summary.lowStockProducts)}
              </p>

              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Out-of-stock products: {formatNumber(summary.outOfStockProducts)}
              </p>

              <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-3">
                Review inventory availability before replenishment.
              </p>
</div>

          </div>

          {/* CHARTS */}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* STOCK MOVEMENT TREND */}

            <div className={CARD}>
              <h3 className="text-lg font-semibold mb-4">
                Stock Movement Trend
              </h3>

              {movementData.length === 0 ? (
                <EmptyState
                  message={
                    report
                      ? "No stock movements recorded yet."
                      : "Stock movement data unavailable."
                  }
                />
              ) : (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={movementData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} vertical={false} />

                      <XAxis dataKey="date" tick={{ fill: chartText, fontSize: 11 }} axisLine={false} tickLine={false} />

                      <YAxis allowDecimals={false} tick={{ fill: chartText, fontSize: 11 }} axisLine={false} tickLine={false} />

                      <Tooltip
                        contentStyle={{
                          backgroundColor: isDark ? "#1E293B" : "#FFFFFF",
                          border: `1px solid ${chartGrid}`,
                          borderRadius: "12px",
                          color: chartText
                        }}
                        labelStyle={{ color: chartText }}
                        itemStyle={{ color: chartText }}
                      />

                      <Legend wrapperStyle={{ color: chartText, fontSize: 12 }} />

                      <Line
                        type="monotone"
                        dataKey="stockIn"
                        name="Stock In"
                        stroke="#16A34A"
                        strokeWidth={3}
                      />

                      <Line
                        type="monotone"
                        dataKey="stockOut"
                        name="Stock Out"
                        stroke="#DC2626"
                        strokeWidth={3}
                      />

                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* CATEGORY DISTRIBUTION */}

            <div className={CARD}>
              <h3 className="text-lg font-semibold mb-4">
                Inventory by Category
              </h3>

              <p className="text-xs text-gray-500 mb-3">
                Distribution by number of products
              </p>

              {categoryData.length === 0 ? (
                <EmptyState
                  message={
                    report
                      ? "Add products to view category distribution."
                      : "Category data unavailable."
                  }
                />
              ) : (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>

                      <Pie
                        data={categoryData}
                        dataKey="products"
                        nameKey="category"
                        innerRadius={55}
                        outerRadius={95}
                        paddingAngle={3}
                        label={({ percent }) =>
                          `${(percent * 100).toFixed(0)}%`
                        }
                      >
                        {categoryData.map((item, index) => (
                          <Cell
                            key={item.category}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        contentStyle={{
                          backgroundColor: isDark ? "#1E293B" : "#FFFFFF",
                          border: `1px solid ${chartGrid}`,
                          borderRadius: "12px",
                          color: chartText
                        }}
                        labelStyle={{ color: chartText }}
                        itemStyle={{ color: chartText }}
                      />

                      <Legend wrapperStyle={{ color: chartText, fontSize: 12 }} />

                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

          </div>

          {/* INVENTORY STOCK SUMMARY */}

          <div className={CARD}>
            <h3 className="text-lg font-semibold mb-4">
              Inventory Stock Summary
            </h3>

            {products.length === 0 ? (
              <EmptyState
                message={
                  report
                    ? "No inventory products available."
                    : "Inventory summary unavailable."
                }
              />
            ) : (
              <div className="overflow-x-auto">

                <table className="w-full text-sm whitespace-nowrap">

                  <thead className="text-left text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/60 border-b dark:border-slate-700">
                    <tr>
                      <th className="py-3 pr-4">Product</th>
                      <th className="pr-4">Category</th>
                      <th className="pr-4">Quantity</th>
                      <th className="pr-4">Unit Price ({currency})</th>
                      <th>Stock Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {products.map((product) => {
                      const quantity = product.quantity;

                      const status =
                        quantity == null
                          ? "Unknown"
                          : quantity === 0
                          ? "Out of Stock"
                          : quantity <= 5
                          ? "Critical"
                          : quantity <= 20
                          ? "Low Stock"
                          : "In Stock";

                      const statusColor =
                        status === "Out of Stock"
                          ? "text-rose-600 dark:text-rose-400"
                          : status === "Critical"
                          ? "text-rose-600 dark:text-rose-400"
                          : status === "Low Stock"
                          ? "text-amber-600 dark:text-amber-400"
                          : status === "In Stock"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-gray-500";

                      return (
                        <tr
                          key={product._id}
                          className="border-b border-slate-100 dark:border-slate-700 hover:bg-indigo-50/40 dark:hover:bg-indigo-500/5 transition-colors"
                        >
                          <td className="py-4 pr-4 font-medium">
                            {product.name}
                          </td>

                          <td className="pr-4">
                            {product.category || "Uncategorized"}
                          </td>

                          <td className="pr-4">
                            {formatNumber(quantity)}
                          </td>

                          <td className="pr-4">
                            {formatCurrency(product.price)}
                          </td>

                          <td className={`font-medium ${statusColor}`}>
                            {status}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>

                </table>

              </div>
            )}

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-4">
              Alert threshold: 5 units. Prices are displayed in {currency}.
              Database base currency: USD.
            </p>
          </div>

          {/* RECENT STOCK TRANSACTIONS */}

          <div className={CARD}>

            <h3 className="text-lg font-semibold mb-4">
              Recent Stock Transactions
            </h3>

            {transactions.length === 0 ? (
              <EmptyState
                message={
                  report
                    ? "No stock transactions recorded yet."
                    : "Transaction data unavailable."
                }
              />
            ) : (
              <div className="overflow-x-auto">

                <table className="w-full text-sm whitespace-nowrap">

                  <thead className="text-left text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/60 border-b dark:border-slate-700">
                    <tr>
                      <th className="py-3 pr-4">Date (UTC)</th>
                      <th className="pr-4">Product</th>
                      <th className="pr-4">Type</th>
                      <th className="pr-4">Quantity</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>

                  <tbody>
                    {transactions.map((tx) => (
                      <tr
                        key={tx._id}
                        className="border-b border-slate-100 dark:border-slate-700 hover:bg-indigo-50/40 dark:hover:bg-indigo-500/5 transition-colors"
                      >
                        <td className="py-4 pr-4">
                          {tx.createdAt
                            ? new Date(tx.createdAt)
                                .toISOString()
                                .slice(0, 10)
                            : "N/A"}
                        </td>

                        <td className="pr-4">
                          {tx.product?.name || "Unavailable product"}
                        </td>

                        <td className="pr-4">
                          <span
                            className={
                              tx.type === "IN"
                                ? "text-green-600 font-medium"
                                : tx.type === "OUT"
                                ? "text-red-600 font-medium"
                                : "text-gray-500"
                            }
                          >
                            {tx.type}
                          </span>
                        </td>

                        <td className="pr-4">
                          {formatNumber(tx.quantity)}
                        </td>

                        <td>
                          {tx.remarks || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>

              </div>
            )}

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-4">
              Latest 20 recorded stock transactions.
              Stock-out movements do not necessarily represent sales.
            </p>

          </div>

          {/* STOCK IN VS STOCK OUT */}

          <div className={CARD}>

            <h3 className="text-lg font-semibold mb-4">
              Stock In vs Stock Out
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">

              <div className="bg-green-50 dark:bg-green-950 rounded-xl p-4">
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                  <ArrowDownLeft size={20} />
                  <span className="text-sm font-medium">
                    Total Stock In
                  </span>
                </div>

                <h3 className="text-2xl font-bold mt-2">
                  <AnimatedNumber value={summary.stockIn} formatter={formatNumber} />
                </h3>
              </div>

              <div className="bg-red-50 dark:bg-red-950 rounded-xl p-4">
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                  <ArrowUpRight size={20} />
                  <span className="text-sm font-medium">
                    Total Stock Out
                  </span>
                </div>

                <h3 className="text-2xl font-bold mt-2">
                  <AnimatedNumber value={summary.stockOut} formatter={formatNumber} />
                </h3>
              </div>

            </div>

            {movementData.length === 0 ? (
              <EmptyState
                message={
                  report
                    ? "Stock movement analysis will appear when transactions are recorded."
                    : "Stock movement analysis unavailable."
                }
              />
            ) : (
              <div className="h-72">

                <ResponsiveContainer width="100%" height="100%">

                  <BarChart data={movementData}>

                    <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} vertical={false} />

                    <XAxis dataKey="date" tick={{ fill: chartText, fontSize: 11 }} axisLine={false} tickLine={false} />

                    <YAxis allowDecimals={false} tick={{ fill: chartText, fontSize: 11 }} axisLine={false} tickLine={false} />

                    <Tooltip
                        contentStyle={{
                          backgroundColor: isDark ? "#1E293B" : "#FFFFFF",
                          border: `1px solid ${chartGrid}`,
                          borderRadius: "12px",
                          color: chartText
                        }}
                        labelStyle={{ color: chartText }}
                        itemStyle={{ color: chartText }}
                      />

                    <Legend wrapperStyle={{ color: chartText, fontSize: 12 }} />

                    <Bar
                      dataKey="stockIn"
                      name="Stock In"
                      fill="#16A34A"
                      radius={[5, 5, 0, 0]}
                    />

                    <Bar
                      dataKey="stockOut"
                      name="Stock Out"
                      fill="#DC2626"
                      radius={[5, 5, 0, 0]}
                    />

                  </BarChart>

                </ResponsiveContainer>

              </div>
            )}

          </div>

          {/* FOOTER */}

          <div className="text-xs text-center text-slate-500 dark:text-slate-400 py-3">
            InventraNexus | Inventory Analytics |
            Live MongoDB Inventory Records
          </div>

        </>
      )}

    </div>
  );
};

export default Reports;

