import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Package,
  AlertTriangle,
  Plus,
  RefreshCw,
} from "lucide-react";
import API from "../api/axios";
import AnimatedNumber from "../components/ui/AnimatedNumber";

const emptyForm = {
  name: "",
  contactPerson: "",
  email: "",
  phone: "",
  address: "",
  category: "",
  status: "Active",
};

export default function Suppliers() {
  const navigate = useNavigate();

  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [modal, setModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadSuppliers = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await API.get("/suppliers");
      setSuppliers(res.data);
    } catch (err) {
      setError("Failed to load suppliers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setFormError("");
    setModal(true);
  };

  const openEdit = (supplier) => {
    setEditingId(supplier._id);

    setForm(
      Object.fromEntries(
        Object.keys(emptyForm).map((key) => [
          key,
          supplier[key] ?? emptyForm[key],
        ])
      )
    );

    setFormError("");
    setModal(true);
  };

  const saveSupplier = async (e) => {
    e.preventDefault();

    if (saving) return;

    try {
      setSaving(true);
      setFormError("");

      if (editingId) {
        await API.put(`/suppliers/${editingId}`, form);
      } else {
        await API.post("/suppliers", form);
      }

      setModal(false);
      await loadSuppliers();
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          "Failed to save supplier."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteSupplier = async (supplier) => {
    if (!window.confirm(`Delete ${supplier.name}?`)) {
      return;
    }

    try {
      setError("");
      await API.delete(`/suppliers/${supplier._id}`);
      await loadSuppliers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete supplier."
      );
    }
  };

  const filtered = suppliers.filter((supplier) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      supplier.name,
      supplier.supplierCode,
      supplier.contactPerson,
      supplier.category,
      supplier.email,
    ].some((value) =>
      String(value || "").toLowerCase().includes(query)
    );

    const matchesStatus =
      status === "All" || supplier.status === status;

    return matchesSearch && matchesStatus;
  });

  const metrics = [
    {
      label: "Total Suppliers",
      value: suppliers.length,
      icon: Users,
      color: "text-indigo-600 dark:text-indigo-400",
    },
    {
      label: "Active Suppliers",
      value: suppliers.filter(
        (s) => s.status === "Active"
      ).length,
      icon: Users,
      color: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Linked Products",
      value: suppliers.reduce(
        (sum, s) => sum + (s.productCount || 0),
        0
      ),
      icon: Package,
      color: "text-cyan-600 dark:text-cyan-400",
    },
    {
      label: "Products Needing Attention",
      value: suppliers.reduce(
        (sum, s) => sum + (s.stockAttention || 0),
        0
      ),
      icon: AlertTriangle,
      color: "text-rose-600 dark:text-rose-400",
    },
  ];

  const inputClass =
    "w-full border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 bg-slate-50 dark:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Supplier Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage suppliers and monitor linked inventory
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadSuppliers}
            className="flex items-center gap-2 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 hover:bg-indigo-50 dark:hover:bg-slate-700 transition-colors"
          >
            <RefreshCw size={16} /> Refresh
          </button>

          <button
            onClick={openAdd}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-cyan-700 hover:from-indigo-700 hover:to-cyan-800 text-white shadow-sm transition-all px-4 py-2 rounded-lg"
          >
            <Plus size={16} /> Add Supplier
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <div
              key={metric.label}
              className="bg-white/90 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl p-5 border border-slate-200/70 dark:border-slate-700/70 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
            >
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {metric.label}
                </p>
                <Icon
                  size={20}
                  className={metric.color}
                />
              </div>

              <div
                className={`text-2xl font-bold tracking-tight mt-3 ${metric.color}`}
              >
                {loading ? (
                  "—"
                ) : (
                  <AnimatedNumber value={metric.value} />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400 p-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          placeholder="Search suppliers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${inputClass} max-w-xs`}
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={`${inputClass} max-w-[180px]`}
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <button
          onClick={() => {
            setSearch("");
            setStatus("All");
          }}
          className="border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 hover:bg-indigo-50 dark:hover:bg-slate-700 transition-colors"
        >
          Clear Filters
        </button>

        <span className="text-sm text-slate-500 dark:text-slate-400">
          Showing {filtered.length} of {suppliers.length}
        </span>
      </div>

      <div className="bg-white/90 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left whitespace-nowrap">
          <thead className="bg-indigo-50/60 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300">
            <tr>
              {[
                "Supplier",
                "Category",
                "Contact",
                "Status",
                "Products",
                "Stock Units",
                "Attention",
                "Actions",
              ].map((heading) => (
                <th key={heading} className="p-4">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {filtered.map((supplier) => (
              <tr
                key={supplier._id}
                className="border-t border-slate-100 dark:border-slate-700/60 hover:bg-indigo-50/40 dark:hover:bg-slate-700/40 transition-colors"
              >
                <td className="p-4">
                  <button
                    onClick={() =>
                      navigate(`/suppliers/${supplier._id}`)
                    }
                    className="font-semibold text-indigo-600 dark:text-indigo-400 text-left"
                  >
                    {supplier.name}
                  </button>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    <span title={supplier.supplierCode} className="font-mono">{supplier.supplierCode?.length > 16 ? `${supplier.supplierCode.slice(0, 12)}...` : supplier.supplierCode || "—"}</span>
                  </p>
                </td>

                <td className="p-4">
                  {supplier.category}
                </td>

                <td className="p-4">
                  {supplier.contactPerson || "—"}
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {supplier.email}
                  </p>
                </td>

                <td className="p-4">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      supplier.status === "Active"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {supplier.status}
                  </span>
                </td>

                <td className="p-4">
                  {supplier.productCount || 0}
                </td>

                <td className="p-4">
                  {supplier.totalStock || 0}
                </td>

                <td className="p-4">
                  <span
                    className={
                      supplier.stockAttention > 0
                        ? "text-rose-600 dark:text-rose-400 font-semibold"
                        : "text-emerald-600 dark:text-emerald-400"
                    }
                  >
                    {supplier.stockAttention || 0}
                  </span>
                </td>

                <td className="p-4 whitespace-nowrap space-x-4">
                  <button
                    onClick={() =>
                      navigate(`/suppliers/${supplier._id}`)
                    }
                    className="text-indigo-600 dark:text-indigo-400"
                  >
                    View
                  </button>

                  <button
                    onClick={() => openEdit(supplier)}
                    className="text-indigo-600"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deleteSupplier(supplier)}
                    className="text-rose-600 dark:text-rose-400"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {!filtered.length && (
              <tr>
                <td
                  colSpan={8}
                  className="p-8 text-center text-slate-500 dark:text-slate-400"
                >
                  {loading
                    ? "Loading suppliers..."
                    : "No suppliers found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={saveSupplier}
            className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-4"
          >
            <h2 className="text-xl font-semibold">
              {editingId ? "Edit Supplier" : "Add Supplier"}
            </h2>

            {[
              ["name", "Supplier Name", "text"],
              ["contactPerson", "Contact Person", "text"],
              ["email", "Email", "email"],
              ["phone", "Phone", "tel"],
              ["address", "Address", "text"],
              ["category", "Category", "text"],
            ].map(([key, label, type]) => (
              <div key={key}>
                <label className="block text-sm mb-1">
                  {label}
                </label>

                <input
                  type={type}
                  required={key === "name"}
                  value={form[key]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      [key]: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>
            ))}

            <div>
              <label className="block text-sm mb-1">
                Status
              </label>

              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value,
                  })
                }
                className={inputClass}
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>

            {formError && (
              <p className="text-sm text-rose-600 dark:text-rose-400">
                {formError}
              </p>
            )}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => setModal(false)}
                className="border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 hover:bg-indigo-50 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="bg-gradient-to-r from-indigo-600 to-cyan-700 hover:from-indigo-700 hover:to-cyan-800 text-white shadow-sm transition-all rounded-lg px-4 py-2 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Supplier"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}