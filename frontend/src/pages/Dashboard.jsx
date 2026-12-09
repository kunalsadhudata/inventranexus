import { useState, useEffect } from "react";
import API from "../api/axios";
import { useCurrency } from "../context/CurrencyContext";

import {
  Package,
  AlertTriangle,
  Users,
  DollarSign,
} from "lucide-react";


import AnimatedNumber from "../components/ui/AnimatedNumber";
import StatCard from "../components/ui/StatCard";


import {
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const Dashboard = () => {
  const { formatCurrency } = useCurrency();
  const [commerceSummary, setCommerceSummary] = useState(null);

  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);

  const [stockMovements, setStockMovements] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [productRes, supplierRes, lowStockRes, movementRes, reportRes] =
  await Promise.all([
    API.get("/products"),
    API.get("/suppliers"),
    API.get("/reports/low-stock"),
    API.get("/reports/stock-movement"),
    API.get("/reports/overview"),
  ]);
        setProducts(productRes.data);
        setSuppliers(supplierRes.data);
        setLowStockItems(lowStockRes.data);
        setStockMovements(movementRes.data);
        setCommerceSummary(reportRes.data.summary);
      } catch (err) {
        console.error("Dashboard loading failed:", err);
        setError("Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);



const totalProducts = products.length;

const totalLowStock = lowStockItems.length;

const activeSuppliers = suppliers.filter(
  (supplier) => supplier.status === "Active"
).length;



  /* -------------------- DATA -------------------- */



  const categoryColors = [
  "#6366F1",
  "#06B6D4",
  "#10B981",
  "#F59E0B",
  "#EC4899",
  "#8B5CF6",
  "#14B8A6",
];

const categoryCounts = products.reduce((acc, product) => {
  const category = product.category || "Uncategorized";
  acc[category] = (acc[category] || 0) + 1;
  return acc;
}, Object.create(null));

const distributionData = Object.entries(categoryCounts).map(
  ([name, value], index) => ({
    name,
    value,
    color: categoryColors[index % categoryColors.length],
  })
);


  const movementByCategory = stockMovements.reduce(
  (acc, transaction) => {
    const category =
      transaction.product?.category || "Uncategorized";

    if (!acc[category]) {
      acc[category] = {
        name: category,
        stockIn: 0,
        stockOut: 0,
      };
    }

    if (transaction.type === "IN") {
      acc[category].stockIn += Number(transaction.quantity);
    }

    if (transaction.type === "OUT") {
      acc[category].stockOut += Number(transaction.quantity);
    }

    return acc;
  },
  Object.create(null)
);

const turnoverData = Object.values(movementByCategory);

const handleViewLowStock = async () => {
  try {
    const { data } = await API.get("/reports/low-stock");

    if (data.length === 0) {
      alert("All products are sufficiently stocked!");
      return;
    }

    let message = "Low Stock Items:\n\n";

    data.forEach((item) => {
      message += `${item.name} (Qty: ${item.quantity})\n`;
    });

    alert(message);
  } catch (error) {
    console.error("Error loading low-stock items:", error);
    alert("Failed to load low-stock items.");
  }
};

  return (
    <div className="space-y-6">

      {/* ---------------- HEADER ---------------- */}

      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Inventory & Business Overview
        </p>
      </div>

     {/* ---------------- INVENTORY STATUS BANNER ---------------- */}

<div className="rounded-2xl p-8 text-white shadow-lg bg-gradient-to-r from-indigo-800 via-indigo-600 to-cyan-800">

  <p className="text-sm opacity-80">
    ⚡ Inventory Status Summary
  </p>

  <h2 className="text-2xl font-semibold mt-3">
    {loading ? "Checking inventory..." : error ? "Inventory status unavailable" : totalLowStock === 0 ? "Inventory sufficiently stocked" : `${totalLowStock} products require attention`}
  </h2>

  <p className="opacity-90 mt-2">
    Monitor inventory availability and identify products requiring replenishment.
  </p>

</div>
      {/* ---------------- STATS ---------------- */}

     <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">

  <StatCard
    title="Total Products"
    color="blue"
    icon={<Package size={26} />}
    value={
      loading ? "Loading..." : error ? "Unavailable" :
      <AnimatedNumber value={totalProducts} />
    }
  />

  <StatCard
    title="Low Stock Items"
    color="red"
    icon={<AlertTriangle size={26} />}
    value={
      loading ? "Loading..." : error ? "Unavailable" :
      <AnimatedNumber value={totalLowStock} />
    }
  />

  <StatCard
    title="Active Suppliers"
    color="green"
    icon={<Users size={26} />}
    value={
      loading ? "Loading..." : error ? "Unavailable" :
      <AnimatedNumber value={activeSuppliers} />
    }
  />

  <StatCard
    title="Monthly Simulated Sales"
    color="blue"
    icon={<DollarSign size={26} />}
    value={
      loading ? "Loading..." :
      error || commerceSummary?.monthlySimulatedSales == null
        ? "Unavailable"
        : formatCurrency(commerceSummary.monthlySimulatedSales)
    }
  />

</div>

      {/* ---------------- SALES + PIE ---------------- */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        {/* Stock Movement Summary */}
<div className="bg-white/90 dark:bg-slate-900/80 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 backdrop-blur-xl shadow-sm p-6">

  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
    Stock Movement Summary
  </h2>

  <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
    Recorded incoming and outgoing inventory units
  </p>

  <div className="h-[300px]">
  {loading ? (
    <div className="h-full grid place-items-center text-slate-400">
      Loading stock movements...
    </div>
  ) : error ? (
    <div className="h-full grid place-items-center text-red-500">
      Stock movements unavailable
    </div>
  ) : stockMovements.length === 0 ? (
    <div className="h-full grid place-items-center text-slate-400">
      No stock transactions recorded
    </div>
  ) : (
    <>
      <div className="flex flex-wrap gap-6 mb-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Total Stock IN
          </p>
          <p className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">
            {turnoverData.reduce((sum, row) => sum + Number(row.stockIn), 0).toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Total Stock OUT
          </p>
          <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            {turnoverData.reduce((sum, row) => sum + Number(row.stockOut), 0).toLocaleString()}
          </p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={turnoverData}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#94a3b8"
            strokeOpacity={0.2}
          />
          <XAxis
            dataKey="name"
            tick={false}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0f172a",
              border: "1px solid #334155",
              borderRadius: 12,
              color: "#ffffff"
            }}
            labelStyle={{ color: "#ffffff" }}
            itemStyle={{ color: "#e2e8f0" }}
          />
          <Legend />
          <Bar
            dataKey="stockIn"
            name="Stock IN"
            fill="#06b6d4"
            radius={[6, 6, 0, 0]}
          />
          <Bar
            dataKey="stockOut"
            name="Stock OUT"
            fill="#6366f1"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>

      <p className="text-xs text-slate-500 dark:text-slate-400 text-center mt-2">
        {stockMovements.length} recorded transactions · Grouped by category
      </p>
    </>
  )}
</div>

</div>

        {/* Inventory Distribution */}
        <div className="bg-white/90 dark:bg-slate-900/80 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 backdrop-blur-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Inventory Distribution
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
            Products by category
          </p>

          {loading ? (
  <div className="h-[300px] flex items-center justify-center text-gray-400">
    Loading inventory data...
  </div>
) : error ? (
  <div className="h-[300px] flex items-center justify-center text-red-500">
    Unable to load inventory data.
  </div>
) : distributionData.length === 0 ? (
  <div className="h-[300px] flex flex-col items-center justify-center text-gray-400">
    <Package size={40} className="mb-3" />
    <p className="font-medium">No inventory data available</p>
    <p className="text-sm mt-1">
      Add products to view category distribution.
    </p>
  </div>
) : (
  <ResponsiveContainer width="100%" height={300}>
    <PieChart>
      <Pie
        data={distributionData}
        dataKey="value"
        nameKey="name"
        innerRadius={72} outerRadius={110} paddingAngle={3} stroke="none"
        labelLine={false} label={({ percent }) =>
          `${(percent * 100).toFixed(0)}%`
        }
      >
        {distributionData.map((entry) => (
          <Cell key={entry.name} fill={entry.color} />
        ))}
      </Pie><Legend />
      <Tooltip />
    </PieChart>
  </ResponsiveContainer>
)}
        </div>
      </div>

      {/* ---------------- TURNOVER + ALERTS ---------------- */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">


        {/* Stock Movement by Category */}
<div className="bg-white/90 dark:bg-slate-900/80 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 backdrop-blur-xl shadow-sm p-6">
  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
    Stock Movement by Category
  </h2>

  <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
    Total recorded incoming and outgoing inventory units
  </p>

  {loading ? (
    <div className="h-[250px] flex items-center justify-center text-gray-400">
      Loading stock movements...
    </div>
  ) : error ? (
    <div className="h-[250px] flex items-center justify-center text-red-500">
      Unable to load stock movements.
    </div>
  ) : turnoverData.length === 0 ? (
    <div className="h-[250px] flex flex-col items-center justify-center text-gray-400">
      <Package size={40} className="mb-3" />
      <p className="font-medium">No stock movements recorded</p>
      <p className="text-sm mt-1">
        Stock IN and OUT transactions will appear here.
      </p>
    </div>
  ) : (
    <div className="space-y-6">
      {turnoverData.map((item) => {
        const maxMovement = Math.max(
          ...turnoverData.map((row) =>
            Math.max(row.stockIn, row.stockOut)
          ),
          1
        );

        return (
          <div key={item.name}>
            <p className="font-semibold text-gray-700 dark:text-gray-300 mb-3">
              {item.name}
            </p>

            <div className="flex justify-between text-sm mb-1">
              <span className="text-cyan-700 dark:text-cyan-400">Stock IN</span>
              <span>{item.stockIn} units</span>
            </div>

            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full mb-3">
              <div
                className="h-3 bg-cyan-500 rounded-full"
                style={{
                  width: `${(item.stockIn / maxMovement) * 100}%`,
                }}
              />
            </div>

            <div className="flex justify-between text-sm mb-1">
              <span className="text-indigo-700 dark:text-indigo-400">Stock OUT</span>
              <span>{item.stockOut} units</span>
            </div>

            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full">
              <div
                className="h-3 bg-indigo-500 rounded-full"
                style={{
                  width: `${(item.stockOut / maxMovement) * 100}%`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  )}
</div>


       {/* Recent Alerts */}
<div className="bg-white/90 dark:bg-slate-900/80 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 backdrop-blur-xl shadow-sm p-6">
  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
    Recent Alerts
  </h2>

  {loading ? (
    <p className="text-gray-400">Loading alerts...</p>
  ) : error ? (
    <p className="text-red-500">Unable to load alerts.</p>
  ) : (
    <div className="space-y-6 text-sm">

      {lowStockItems.map((product) => (
        <div key={product._id}>
          <p className="font-semibold text-orange-500">
            Low Stock Alert
          </p>
          <p className="text-gray-600 dark:text-gray-400">
            {product.name} has only {product.quantity} units remaining
          </p>
          <p className="text-gray-400 text-xs mt-1">
            Current inventory status
          </p>
        </div>
      ))}

      {stockMovements
        .filter((transaction) => transaction.type === "IN")
        .slice(0, 5)
        .map((transaction) => (
          <div key={transaction._id}>
            <p className="font-semibold text-green-500">
              Restock Complete
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              {transaction.product?.name || "Unknown product"}:
              {" "}{transaction.quantity} units added
            </p>
            <p className="text-gray-400 text-xs mt-1">
              {new Date(transaction.createdAt).toLocaleString()}
            </p>
          </div>
        ))}

      {lowStockItems.length === 0 &&
        !stockMovements.some((item) => item.type === "IN") && (
          <div className="h-[200px] flex flex-col items-center justify-center text-gray-400">
            <AlertTriangle size={36} className="mb-3" />
            <p>No inventory alerts</p>
          </div>
        )}

    </div>
  )}
</div>      </div>



      {/* ---------------- STOCK REPLENISHMENT ---------------- */}

<div className="bg-white/90 dark:bg-slate-900/80 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 backdrop-blur-xl shadow-sm p-8 flex justify-between items-center">

  <div>
    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
      Stock Replenishment
    </h2>

    <p className="text-gray-500 dark:text-gray-400 mt-2">
      {loading
        ? "Checking inventory..."
        : error
        ? "Unable to load inventory status."
        : totalLowStock === 0
        ? "All products are sufficiently stocked."
        : `${totalLowStock} product(s) require stock review.`}
    </p>

    <p className="text-sm text-gray-400 mt-1">
      Low-stock threshold: 5 units or fewer.
    </p>

    <p className="text-sm text-gray-400 mt-1">
      Review low-stock products before placing purchase orders.
    </p>
  </div>

  <button
    onClick={handleViewLowStock}
    disabled={loading || !!error || totalLowStock === 0}
    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl shadow transition disabled:opacity-50 disabled:cursor-not-allowed"
  >
    View Low Stock Items
  </button>

</div>

    </div>
  );
};

export default Dashboard;

