import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, RefreshCw } from "lucide-react";
import API from "../api/axios";
import { useCurrency } from "../context/CurrencyContext";

export default function SupplierDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { formatCurrency } = useCurrency();

  const [supplier, setSupplier] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;

    const loadSupplier = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await API.get(`/suppliers/${id}`);

        if (active) setSupplier(res.data);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Failed to load supplier."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSupplier();

    return () => {
      active = false;
    };
  }, [id, refresh]);

  const getStatus = (quantity) => {
    if (quantity === 0) return "Out of Stock";
    if (quantity <= 5) return "Critical";
    if (quantity <= 20) return "Low Stock";
    return "In Stock";
  };

  const getStatusColor = (quantity) => {
    if (quantity === 0)
      return "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300";
    if (quantity <= 5)
      return "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400";
    if (quantity <= 20)
      return "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400";
    return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400";
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <button
          onClick={() => navigate("/suppliers")}
          className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400"
        >
          <ArrowLeft size={18} />
          Back to Suppliers
        </button>

        <button
          onClick={() => setRefresh((n) => n + 1)}
          className="flex items-center gap-2 border border-slate-200 dark:border-slate-600 px-4 py-2.5 rounded-xl hover:bg-indigo-50 dark:hover:bg-slate-700 transition-colors"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {loading ? (
        <p>Loading supplier details...</p>
      ) : error ? (
        <div className="bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400 p-4 rounded-lg">
          {error}
        </div>
      ) : supplier ? (
        <>
          <div className="bg-white/90 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-200/70 dark:border-slate-700/70 shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  {supplier.name}
                </h1>

                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {supplier.supplierCode}
                </p>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-sm ${
                  supplier.status === "Active"
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                }`}
              >
                {supplier.status}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              {[
                ["Category", supplier.category],
                ["Contact Person", supplier.contactPerson],
                ["Email", supplier.email],
                ["Phone", supplier.phone],
                ["Address", supplier.address],
                [
                  "Supplier Since",
                  supplier.createdAt
                    ? new Date(
                        supplier.createdAt
                      ).toLocaleDateString("en-IN")
                    : "—",
                ],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {label}
                  </p>
                  <p className="font-medium mt-1 break-words">
                    {value || "—"}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              [
                "Linked Products",
                supplier.productCount,
                "text-indigo-600 dark:text-indigo-400",
              ],
              [
                "Available Stock",
                supplier.totalStock,
                "text-emerald-600 dark:text-emerald-400",
              ],
              [
                "Critical Products",
                supplier.criticalStock,
                "text-rose-600 dark:text-rose-400",
              ],
              [
                "Out of Stock",
                supplier.outOfStock,
                "text-amber-600 dark:text-amber-400",
              ],
            ].map(([label, value, color]) => (
              <div
                key={label}
                className="bg-white/90 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-5 border border-slate-200/70 dark:border-slate-700/70 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
              >
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {label}
                </p>

                <p className={`text-2xl font-bold tracking-tight mt-3 ${color}`}>
                  {value ?? 0}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-white/90 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-200/70 dark:border-slate-700/70 shadow-sm">
            <h2 className="font-semibold">
              Inventory Value at Selling Price
            </h2>

            <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400 mt-3">
              {formatCurrency(supplier.inventoryValue || 0)}
            </p>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Current stock multiplied by product selling
              price. This is not realized revenue.
            </p>
          </div>

          <div className="bg-white/90 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm overflow-x-auto">
            <h2 className="font-semibold p-5">
              Linked Products
            </h2>

            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="bg-indigo-50/60 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300">
                <tr>
                  {[
                    "Product",
                    "Category",
                    "Quantity",
                    "Unit Price",
                    "Inventory Value",
                    "Status",
                  ].map((heading) => (
                    <th key={heading} className="p-4">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {(supplier.products || []).map((product) => (
                  <tr
                    key={product._id}
                    className="border-t border-slate-100 dark:border-slate-700/60 hover:bg-indigo-50/40 dark:hover:bg-slate-700/40 transition-colors"
                  >
                    <td className="p-4 font-medium">
                      {product.name}
                    </td>

                    <td className="p-4">
                      {product.category}
                    </td>

                    <td className="p-4">
                      {product.quantity}
                    </td>

                    <td className="p-4">
                      {formatCurrency(product.price)}
                    </td>

                    <td className="p-4">
                      {formatCurrency(
                        product.price * product.quantity
                      )}
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${getStatusColor(
                          product.quantity
                        )}`}
                      >
                        {getStatus(product.quantity)}
                      </span>
                    </td>
                  </tr>
                ))}

                {!supplier.products?.length && (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center text-slate-500 dark:text-slate-400"
                    >
                      No products linked to this supplier.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
  );
}