
import React, { useEffect, useMemo, useState } from "react";
import API from "../api/axios";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  BrainCircuit,
  TrendingUp,
  Package,
  AlertTriangle,
  RefreshCw,
  Download,
  Search,
  Activity,
  Boxes,
} from "lucide-react";

const COLORS = ["#8b5cf6", "#06b6d4", "#f59e0b"];

const StatCard = ({ title, value, subtitle, icon: Icon, color }) => (
  <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#151923] p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
        <h2 className="text-3xl font-bold mt-2 text-gray-900 dark:text-white">
          {value}
        </h2>
        <p className="text-xs mt-2 text-gray-500 dark:text-gray-400">
          {subtitle}
        </p>
      </div>
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={23} />
      </div>
    </div>
  </div>
);

const Forecasting = () => {
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const fetchForecast = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/forecast");

      if (!response.data.success) {
        throw new Error("Forecast data could not be loaded.");
      }

      setData(response.data.forecasts || []);
      setSummary(response.data.summary || {});
    } catch (err) {
      console.error("Forecast API error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load forecasting data. Check backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecast();
  }, []);

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchesSearch =
        item.name?.toLowerCase().includes(search.toLowerCase()) ||
        item.category?.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || item.demandLevel === filter;

      return matchesSearch && matchesFilter;
    });
  }, [data, search, filter]);

  const demandChart = useMemo(() => {
    return [...data]
      .sort((a, b) => b.demandLast30Days - a.demandLast30Days)
      .slice(0, 8)
      .map((item) => ({
        name:
          item.name.length > 16
            ? item.name.slice(0, 16) + "..."
            : item.name,
        demand: item.demandLast30Days,
        forecast: item.predictedDemandNext30Days,
      }));
  }, [data]);

  const demandDistribution = [
    {
      name: "High",
      value: data.filter((item) => item.demandLevel === "High").length,
    },
    {
      name: "Medium",
      value: data.filter((item) => item.demandLevel === "Medium").length,
    },
    {
      name: "Low",
      value: data.filter((item) => item.demandLevel === "Low").length,
    },
  ];

  const exportCSV = () => {
    const headers = [
      "Product",
      "Category",
      "Current Stock",
      "Last 30 Days Demand",
      "Previous 30 Days Demand",
      "Predicted Next 30 Days",
      "Demand Level",
      "Reorder Required",
      "Recommended Reorder Quantity",
    ];

    const rows = data.map((item) => [
      item.name,
      item.category,
      item.currentStock,
      item.demandLast30Days,
      item.previous30DaysDemand,
      item.predictedDemandNext30Days,
      item.demandLevel,
      item.reorderRequired ? "Yes" : "No",
      item.recommendedReorderQuantity,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Inventra_Forecasting_Report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const demandLevelStyle = {
    High: "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400",
    Medium:
      "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    Low: "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400",
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-500">
        <RefreshCw className="animate-spin mr-3" size={22} />
        Loading AI forecasting data...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 rounded-2xl border border-red-200 dark:border-red-900 bg-white dark:bg-[#151923]">
        <AlertTriangle className="text-red-500 mb-3" size={30} />
        <h2 className="font-bold text-gray-900 dark:text-white">
          Forecasting data unavailable
        </h2>
        <p className="text-sm text-gray-500 mt-2">{error}</p>
        <button
          onClick={fetchForecast}
          className="mt-4 px-4 py-2 rounded-lg bg-violet-600 text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BrainCircuit className="text-violet-500" size={27} />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              AI Forecasting & Analytics
            </h1>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Inventory demand intelligence powered by actual stock dispatch
            history.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchForecast}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white"
          >
            <Download size={17} />
            Export Report
          </button>
        </div>
      </div>

      {/* METHOD NOTE */}
      <div className="rounded-xl border border-violet-200 dark:border-violet-900 bg-violet-50 dark:bg-violet-500/5 p-4">
        <div className="flex items-start gap-3">
          <Activity className="text-violet-600 mt-1" size={20} />
          <div>
            <h3 className="font-semibold text-violet-800 dark:text-violet-300">
              Demand forecasting methodology
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Uses actual OUT stock transactions from the last 30 days as a
              baseline for the next 30 days. OUT transactions are treated as
              dispatch demand. This is a historical baseline, not a trained
              machine learning model.
            </p>
          </div>
        </div>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Products"
          value={summary.totalProducts ?? 0}
          subtitle="Products analysed"
          icon={Package}
          color="bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"
        />

        <StatCard
          title="Total Demand"
          value={summary.totalDemand ?? 0}
          subtitle="Units dispatched in 30 days"
          icon={TrendingUp}
          color="bg-violet-100 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400"
        />

        <StatCard
          title="High Demand Products"
          value={summary.highDemandProducts ?? 0}
          subtitle="Demand of 100+ units"
          icon={Activity}
          color="bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
        />

        <StatCard
          title="Reorder Required"
          value={summary.reorderProducts ?? 0}
          subtitle="Stock below baseline demand"
          icon={AlertTriangle}
          color="bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400"
        />
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#151923] p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white">
                Product Demand Analysis
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Top 8 products by recent dispatch demand
              </p>
            </div>
            <TrendingUp className="text-violet-500" />
          </div>

          {demandChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={demandChart}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#64748b"
                  opacity={0.2}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11 }}
                  stroke="#94a3b8"
                />
                <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <Tooltip />
                <Bar
                  dataKey="demand"
                  name="Actual dispatch demand"
                  fill="#8b5cf6"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="forecast"
                  name="Baseline forecast"
                  fill="#06b6d4"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-20 text-center text-gray-500">
              No product data available.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#151923] p-5">
          <h2 className="font-bold text-gray-900 dark:text-white">
            Demand Distribution
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Products by demand classification
          </p>

          {data.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={demandDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={78}
                    innerRadius={48}
                    paddingAngle={4}
                  >
                    {demandDistribution.map((entry, index) => (
                      <Cell key={entry.name} fill={COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              <div className="space-y-3">
                {demandDistribution.map((item, index) => (
                  <div
                    key={item.name}
                    className="flex justify-between items-center text-sm"
                  >
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: COLORS[index] }}
                      />
                      {item.name} Demand
                    </div>
                    <strong className="text-gray-900 dark:text-white">
                      {item.value}
                    </strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="py-20 text-center text-gray-500">
              No demand data available.
            </p>
          )}
        </div>
      </div>

      {/* REORDER RECOMMENDATIONS */}
      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#151923] p-5">
        <div className="flex items-center gap-2 mb-4">
          <Boxes className="text-amber-500" size={22} />
          <h2 className="font-bold text-gray-900 dark:text-white">
            Smart Reorder Recommendations
          </h2>
        </div>

        <div className="space-y-3">
          {data.filter((item) => item.reorderRequired).length > 0 ? (
            data
              .filter((item) => item.reorderRequired)
              .map((item) => (
                <div
                  key={item.productId}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50"
                >
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {item.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      {item.category} · Current stock: {item.currentStock}
                    </p>
                  </div>

                  <div className="text-sm">
                    <span className="text-gray-500 dark:text-gray-400">
                      Suggested reorder:{" "}
                    </span>
                    <strong className="text-amber-600 dark:text-amber-400">
                      {item.recommendedReorderQuantity} units
                    </strong>
                  </div>
                </div>
              ))
          ) : (
            <p className="text-sm text-gray-500">
              No reorder recommendations at this time.
            </p>
          )}
        </div>
      </div>

      {/* PRODUCT TABLE */}
      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#151923] overflow-hidden">
        <div className="p-5 border-b border-gray-200 dark:border-gray-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white">
              Product Forecast Details
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Historical demand and next 30-day baseline
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="pl-9 pr-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent text-sm text-gray-900 dark:text-white outline-none"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#151923] text-sm text-gray-800 dark:text-white"
            >
              <option value="All">All Demand</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-gray-800/60 text-gray-500 dark:text-gray-400">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Current Stock</th>
                <th className="p-4">30-Day Demand</th>
                <th className="p-4">Next 30-Day Baseline</th>
                <th className="p-4">Demand Level</th>
                <th className="p-4">Reorder</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredData.map((item) => (
                <tr
                  key={item.productId}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800/40"
                >
                  <td className="p-4">
                    <p className="font-medium text-gray-900 dark:text-white">
                      {item.name}
                    </p>
                    <p className="text-xs text-gray-500">{item.category}</p>
                  </td>

                  <td className="p-4 text-gray-700 dark:text-gray-300">
                    {item.currentStock}
                  </td>

                  <td className="p-4 text-gray-700 dark:text-gray-300">
                    {item.demandLast30Days}
                  </td>

                  <td className="p-4 text-gray-700 dark:text-gray-300">
                    {item.predictedDemandNext30Days}
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        demandLevelStyle[item.demandLevel]
                      }`}
                    >
                      {item.demandLevel}
                    </span>
                  </td>

                  <td className="p-4">
                    {item.reorderRequired ? (
                      <span className="text-red-600 dark:text-red-400 font-semibold">
                        {item.recommendedReorderQuantity} units
                      </span>
                    ) : (
                      <span className="text-green-600 dark:text-green-400">
                        Not required
                      </span>
                    )}
                  </td>
                </tr>
              ))}

              {filteredData.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="p-8 text-center text-gray-500"
                  >
                    No matching products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-800 text-xs text-gray-500 flex justify-between">
          <span>
            Showing {filteredData.length} of {data.length} products
          </span>
          <span>
            Products with history: {summary.productsWithHistory ?? 0}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Forecasting;
