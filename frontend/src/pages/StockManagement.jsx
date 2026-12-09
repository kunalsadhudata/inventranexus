import AnimatedNumber from "../components/ui/AnimatedNumber";
import { useEffect, useState } from "react";
import API from "../api/axios";



import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Package,
  History,
  RefreshCw,
} from "lucide-react";

const StockManagement = () => {
  const [products, setProducts] = useState([]);
  const [history, setHistory] = useState([]);
  const [movementType, setMovementType] = useState("IN");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [remarks, setRemarks] = useState("");
  const [search, setSearch] = useState("");
  const [historyFilter, setHistoryFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    setLoading(true);

    try {
      const [productResponse, historyResponse] =
        await Promise.all([
          API.get("/products"),
          API.get("/stock/history"),
        ]);

      setProducts(productResponse.data);
      setHistory(historyResponse.data);
      return true;
    } catch (err) {
      setError("Failed to load inventory data.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectedProduct = products.find(
    (p) => p._id === productId
  );

  const totalStock = products.reduce(
    (sum, p) => sum + p.quantity,
    0
  );

  const totalIn = history
    .filter((t) => t.type === "IN")
    .reduce((sum, t) => sum + t.quantity, 0);

  const totalOut = history
    .filter((t) => t.type === "OUT")
    .reduce((sum, t) => sum + t.quantity, 0);

  const enteredQuantity = Number(quantity);

  const validQuantity =
    quantity !== "" &&
    Number.isSafeInteger(enteredQuantity) &&
    enteredQuantity > 0;

  const projectedStock =
    selectedProduct && validQuantity
      ? selectedProduct.quantity +
        (movementType === "IN"
          ? enteredQuantity
          : -enteredQuantity)
      : null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving || loading) return;

    setError("");
    setSuccess("");

    if (!selectedProduct) {
      setError("Please select a product.");
      return;
    }

    if (!validQuantity) {
      setError("Enter a positive whole number.");
      return;
    }

    if (
      movementType === "OUT" &&
      enteredQuantity > selectedProduct.quantity
    ) {
      setError("Insufficient stock.");
      return;
    }

    setSaving(true);

    try {
      const response = await API.post(
        `/stock/${movementType.toLowerCase()}`,
        {
          productId,
          quantity: enteredQuantity,
          remarks: remarks.trim(),
        }
      );

      const updated = response.data.product;
      const transaction = response.data.transaction;

      setProducts((prev) =>
        prev.map((p) =>
          p._id === updated._id
            ? { ...p, quantity: updated.quantity }
            : p
        )
      );

      setHistory((prev) => [
        { ...transaction, product: selectedProduct },
        ...prev,
      ]);

      setSuccess(
        `Stock ${movementType} successful. ` +
        `New stock: ${updated.quantity} units.`
      );

      setQuantity("");
      setRemarks("");

      await loadData();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Stock movement could not be confirmed. Refresh before retrying."
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredHistory = history.filter((t) => {
    const query = search.trim().toLowerCase();

    const matchesType =
      historyFilter === "All" ||
      t.type === historyFilter;

    const matchesSearch = [
      t.product?.name,
      t.product?.productCode,
      t.product?.category,
      t.remarks,
      t._id,
    ].some((value) =>
      String(value || "").toLowerCase().includes(query)
    );

    return matchesType && matchesSearch;
  });

  const inputClass =
    "w-full border dark:border-slate-600 bg-white " +
    "dark:bg-slate-800 text-gray-900 dark:text-white " +
    "rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none disabled:opacity-50";

  const cardClass =
    "bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-slate-200 dark:border-slate-700/70 shadow-sm p-6";

  const stats = [
    {
      label: "Current Stock",
      value: <AnimatedNumber value={totalStock} />,
      icon: Package,
      color: "text-indigo-600 dark:text-cyan-400",
    },
    {
      label: "Total Stock IN",
      value: <AnimatedNumber value={totalIn} />,
      icon: ArrowDownToLine,
      color: "text-green-600 dark:text-green-400",
    },
    {
      label: "Total Stock OUT",
      value: <AnimatedNumber value={totalOut} />,
      icon: ArrowUpFromLine,
      color: "text-red-600 dark:text-red-400",
    },
    {
      label: "Transactions",
      value: <AnimatedNumber value={history.length} />,
      icon: History,
      color: "text-violet-600 dark:text-violet-400",
    },
  ];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Stock Management
          </h1>

          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Manage inventory movements and track stock history
          </p>
        </div>

        <button
          onClick={() => {
            setError("");
            loadData();
          }}
          disabled={loading || saving}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.label} className={cardClass}>
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-500 dark:text-gray-300">
                  {item.label}
                </p>
                <Icon className={item.color} size={20} />
              </div>

              <p className={`text-3xl font-bold mt-3 ${item.color}`}>
                {loading ? "..." : item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Stock Movement Form */}
      <div className={cardClass}>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-5">
          Record Stock Movement
        </h2>

        <div className="flex gap-3 mb-6">
          {["IN", "OUT"].map((type) => (
            <button
              key={type}
              disabled={saving}
              onClick={() => {
                setMovementType(type);
                setError("");
                setSuccess("");
              }}
              className={`px-5 py-2 rounded-lg font-medium ${
                movementType === type
                  ? type === "IN"
                    ? "bg-green-600 text-white"
                    : "bg-red-600 text-white"
                  : "bg-gray-100 dark:bg-slate-800 dark:text-white"
              }`}
            >
              Stock {type}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div>
              <label className="block text-sm font-medium mb-2 dark:text-gray-300">
                Product
              </label>

              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                disabled={saving || loading}
                required
                className={inputClass}
              >
                <option value="">Select Product</option>

                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} — {p.quantity} units
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 dark:text-gray-300">
                Quantity
              </label>

              <input
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                disabled={saving}
                required
                placeholder="Enter quantity"
                className={inputClass}
              />
            </div>

          </div>

          {selectedProduct && (
            <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800 rounded-lg p-4">

              <div>
                <p className="text-sm text-gray-500 dark:text-gray-300">
                  Current Stock
                </p>
                <p className="text-xl font-bold dark:text-white">
                  {selectedProduct.quantity}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500 dark:text-gray-300">
                  Projected Stock
                </p>
                <p className={`text-xl font-bold ${
                  projectedStock !== null && projectedStock < 0
                    ? "text-red-600 dark:text-red-400"
                    : "text-indigo-600 dark:text-cyan-400"
                }`}>
                  {projectedStock === null ? "—" : projectedStock}
                </p>
              </div>

            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2 dark:text-gray-300">
              Remarks (Optional)
            </label>

            <textarea
              rows={3}
              maxLength={500}
              value={remarks}
              disabled={saving}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Reason for stock movement..."
              className={inputClass}
            />
          </div>

          {error && (
            <div role="alert" className="bg-red-100 text-red-700 rounded-lg p-3">
              {error}
            </div>
          )}

          {success && (
            <div role="status" className="bg-green-100 text-green-700 rounded-lg p-3">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={saving || loading}
            className={`px-6 py-3 rounded-lg text-white font-medium disabled:opacity-50 ${
              movementType === "IN"
                ? "bg-green-600 hover:bg-green-700"
                : "bg-red-600 hover:bg-red-700"
            }`}
          >
            {saving
              ? "Processing..."
              : `Confirm Stock ${movementType}`}
          </button>
        </form>
      </div>

      {/* Transaction History */}
      <div className={cardClass}>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-5">
          Stock Transaction History
        </h2>

        <div className="flex flex-wrap items-center gap-4 mb-5">

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search transaction history..."
            className={`${inputClass} sm:w-80`}
          />

          <select
            value={historyFilter}
            onChange={(e) => setHistoryFilter(e.target.value)}
            className={`${inputClass} sm:w-40`}
          >
            <option value="All">All Movements</option>
            <option value="IN">Stock IN</option>
            <option value="OUT">Stock OUT</option>
          </select>

          <button
            onClick={() => {
              setSearch("");
              setHistoryFilter("All");
            }}
            className="border dark:border-slate-600 dark:text-white rounded-lg px-4 py-2"
          >
            Clear Filters
          </button>

          <span className="text-sm text-gray-500 dark:text-gray-400">
            Showing {filteredHistory.length} of {history.length}
          </span>

        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">

            <thead className="bg-slate-50 dark:bg-slate-800 text-gray-700 dark:text-gray-200">
              <tr>
                {[
                  "Date & Time",
                  "Product",
                  "Type",
                  "Quantity",
                  "Previous Stock",
                  "Closing Stock",
                  "Remarks",
                ].map((heading) => (
                  <th key={heading} className="px-4 py-3 whitespace-nowrap">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y dark:divide-slate-800 text-gray-700 dark:text-gray-200">

              {filteredHistory.map((t) => (
                <tr
                  key={t._id}
                  className="hover:bg-indigo-50/50 dark:hover:bg-slate-800"
                >
                  <td className="px-4 py-3 whitespace-nowrap">
                    {new Date(t.createdAt).toLocaleString("en-IN")}
                  </td>

                  <td className="px-4 py-3 font-medium">
                    {t.product?.name || "Unavailable product"}
                  </td>

                  <td className="px-4 py-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      t.type === "IN"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}>
                      {t.type}
                    </span>
                  </td>

                  <td className={`px-4 py-3 font-semibold ${
                    t.type === "IN"
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-600 dark:text-red-400"
                  }`}>
                    {t.type === "IN" ? "+" : "-"}
                    {t.quantity}
                  </td>

                  <td className="px-4 py-3">
                    {t.previousQuantity ?? "—"}
                  </td>

                  <td className="px-4 py-3">
                    {t.newQuantity ?? "—"}
                  </td>

                  <td className="px-4 py-3">
                    {t.remarks || "—"}
                  </td>
                </tr>
              ))}

              {filteredHistory.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500">
                    {loading
                      ? "Loading transactions..."
                      : "No matching transactions found."}
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
          Historical transactions may not contain previous
          and closing stock values.
        </p>
      </div>

    </div>
  );
};

export default StockManagement;
