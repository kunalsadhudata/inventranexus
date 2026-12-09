import AnimatedNumber from "../components/ui/AnimatedNumber";
import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { RefreshCw, ShoppingBag } from "lucide-react";
import API from "../api/axios";
import { useCurrency } from "../context/CurrencyContext";

export default function CustomerOrders() {
  const { formatCurrency } = useCurrency();
  const location = useLocation();

  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await API.get("/orders");
      setOrders(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const [cancelling, setCancelling] = useState(false);

  const handleCancelOrder = async (order) => {
    if (cancelling) return;

    const confirmed = window.confirm(
      `Cancel order ${order.orderCode}? Stock will be restored automatically.`
    );

    if (!confirmed) return;

    setCancelling(true);
    setError("");

    try {
      await API.put(`/orders/${order._id}/cancel`);

      setSelectedOrder(null);
      await loadOrders();

      window.alert(
        "Order cancelled successfully. Stock restored."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to cancel order."
      );
    } finally {
      setCancelling(false);
    }
  };

  const completed = orders.filter(
    (order) => order.status === "Completed"
  );

  const cancelled = orders.filter(
    (order) => order.status === "Cancelled"
  );

  const sales = completed.reduce(
    (sum, order) => sum + order.totalAmount,
    0
  );

  const filtered = orders.filter((order) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      order.orderCode,
      order.customerName,
      order.customerEmail,
    ].some((value) =>
      String(value || "").toLowerCase().includes(query)
    );

    return (
      matchesSearch &&
      (status === "All" || order.status === status)
    );
  });

  const card =
    "bg-white/90 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm p-5";

  return (
    <div className="space-y-6 text-gray-900 dark:text-gray-100">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Customer Orders
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Monitor sales orders and transaction history
          </p>
        </div>

        <button
          onClick={loadOrders}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white transition-colors px-4 py-2 rounded-lg"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {location.state?.message && (
        <div className="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 p-4 rounded-lg">
          {location.state.message}
        </div>
      )}

      {error && (
        <div className="bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300 p-4 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {[
          ["Total Orders", orders.length, "text-indigo-600 dark:text-indigo-400"],
          ["Completed Orders", completed.length, "text-emerald-600 dark:text-emerald-400"],
          ["Cancelled Orders", cancelled.length, "text-rose-600 dark:text-rose-400"],
          ["Simulated Sales", <AnimatedNumber value={sales} formatter={formatCurrency} />, "text-cyan-600 dark:text-cyan-400"],
        ].map(([label, value, color]) => (
          <div key={label} className={card}>
            <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
            <p className={`text-2xl font-bold mt-2 ${color}`}>
              {typeof value === "number" ? <AnimatedNumber value={value} /> : value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search orders or customers..."
          className="border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
        >
          <option value="All">All Statuses</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        <button
          onClick={() => {
            setSearch("");
            setStatus("All");
          }}
          className="border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors"
        >
          Clear Filters
        </button>

        <span className="text-sm text-slate-500 dark:text-slate-400">
          Showing {filtered.length} of {orders.length}
        </span>
      </div>

      <div className={`${card} overflow-x-auto`}>
        {loading ? (
          <p>Loading orders...</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 rounded-xl bg-slate-50 dark:bg-slate-900/40 text-slate-500 dark:text-slate-400">
            <ShoppingBag size={42} className="mx-auto mb-4 text-indigo-400" />
            <p className="font-semibold text-slate-800 dark:text-slate-100">
              No orders found
            </p>
            <p className="mt-2 text-sm">
              {orders.length === 0
                ? "Sales orders will appear here after checkout."
                : "Try adjusting your search or status filter."}
            </p>
          </div>
        ) : (
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-slate-50 dark:bg-slate-900/60">
              <tr>
                {[
                  "Order ID",
                  "Customer",
                  "Date",
                  "Units",
                  "Amount",
                  "Payment",
                  "Status",
                  "Actions",
                ].map((heading) => (
                  <th key={heading} className="p-3">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filtered.map((order) => (
                <tr
                  key={order._id}
                  className="border-b border-slate-100 dark:border-slate-700 hover:bg-indigo-50/30 dark:hover:bg-indigo-500/5 transition-colors"
                >
                  <td className="p-3 font-medium text-indigo-600 dark:text-indigo-400">
                    {order.orderCode}
                  </td>

                  <td className="p-3">
                    {order.customerName}
                  </td>

                  <td className="p-3">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>

                  <td className="p-3">
                    {order.totalQuantity}
                  </td>

                  <td className="p-3 font-medium">
                    {formatCurrency(order.totalAmount)}
                  </td>

                  <td className="p-3">
                    {order.paymentMethod}
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {order.paymentStatus}
                    </p>
                  </td>

                  <td className="p-3">
                    <span
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                        order.status === "Completed"
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                          : "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>

                  <td className="p-3">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      View Details
                    </button>
                                        {order.status === "Completed" && (
                      <button
                        onClick={() => handleCancelOrder(order)}
                        disabled={cancelling}
                        className="ml-2 text-rose-600 dark:text-rose-400 hover:text-red-800 text-sm font-medium disabled:opacity-50"
                      >
                        Cancel Order
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Order Details</h2>

              <button
                onClick={() => setSelectedOrder(null)}
                className="text-2xl"
              >
                &times;
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500 dark:text-slate-400">Order ID</p>
                <p className="break-all">
                  {selectedOrder.orderCode}
                </p>
              </div>

              <div>
                <p className="text-slate-500 dark:text-slate-400">Customer</p>
                <p>{selectedOrder.customerName}</p>
              </div>

              <div>
                <p className="text-slate-500 dark:text-slate-400">Email</p>
                <p>{selectedOrder.customerEmail || "—"}</p>
              </div>

              <div>
                <p className="text-slate-500 dark:text-slate-400">Phone</p>
                <p>{selectedOrder.customerPhone || "—"}</p>
              </div>

              <div>
                <p className="text-slate-500 dark:text-slate-400">Payment</p>
                <p>
                  {selectedOrder.paymentMethod} —{" "}
                  {selectedOrder.paymentStatus}
                </p>
              </div>

              <div>
                <p className="text-slate-500 dark:text-slate-400">Status</p>
                <p>{selectedOrder.status}</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-slate-50 dark:bg-slate-900/60">
                  <tr>
                    <th className="p-3">Product</th>
                    <th className="p-3">Quantity</th>
                    <th className="p-3">Unit Price</th>
                    <th className="p-3">Total</th>
                  </tr>
                </thead>

                <tbody>
                  {selectedOrder.items.map((item, index) => (
                    <tr
                      key={index}
                      className="border-b border-slate-100 dark:border-slate-700 hover:bg-indigo-50/30 dark:hover:bg-indigo-500/5 transition-colors"
                    >
                      <td className="p-3">{item.name}</td>
                      <td className="p-3">{item.quantity}</td>
                      <td className="p-3">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="p-3">
                        {formatCurrency(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-4">
              <strong>Total Amount</strong>
              <strong className="text-emerald-600 dark:text-emerald-400 text-xl">
                {formatCurrency(selectedOrder.totalAmount)}
              </strong>
            </div>

            <button
              onClick={() => setSelectedOrder(null)}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white transition-colors py-3 rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}