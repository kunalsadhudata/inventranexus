import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, CreditCard, ShoppingCart } from "lucide-react";
import API from "../api/axios";
import { useCurrency } from "../context/CurrencyContext";

export default function Checkout() {
  const navigate = useNavigate();
  const { formatCurrency } = useCurrency();

  const checkoutKey = useRef(crypto.randomUUID());
  const submitting = useRef(false);

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    paymentMethod: "Cash",
  });

  useEffect(() => {
    API.get("/cart")
      .then((res) => setCart(res.data))
      .catch(() => setError("Unable to load cart."))
      .finally(() => setLoading(false));
  }, []);

  const updateField = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const placeOrder = async (e) => {
    e.preventDefault();

    if (submitting.current) return;

    if (!form.customerName.trim()) {
      setError("Customer name is required.");
      return;
    }

    if (!cart?.canCheckout) {
      setError("Cart is empty or stock is unavailable.");
      return;
    }

    submitting.current = true;
    setProcessing(true);
    setError("");

    try {
      await API.post("/orders/checkout", {
        ...form,
        customerName: form.customerName.trim(),
        checkoutKey: checkoutKey.current,
      });

      navigate("/orders", {
        state: { message: "Order placed successfully." },
        replace: true,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Checkout could not be confirmed. Retry using this page."
      );
    } finally {
      submitting.current = false;
      setProcessing(false);
    }
  };

  const card =
    "bg-white/90 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm p-6";

  const input =
    "w-full border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 bg-slate-50 dark:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all";

  return (
    <div className="space-y-6 text-gray-900 dark:text-gray-100">
      <Link
        to="/cart"
        className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400"
      >
        <ArrowLeft size={18} />
        Back to Shopping Cart
      </Link>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Checkout</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Enter customer details and confirm the sales order
        </p>
      </div>

      {error && (
        <div className="bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300 p-4 rounded-lg">
          {error}
        </div>
      )}

      {loading ? (
        <p>Loading checkout...</p>
      ) : (
        <form
          onSubmit={placeOrder}
          className="grid grid-cols-1 xl:grid-cols-3 gap-6"
        >
          <div className="xl:col-span-2 space-y-6">
            <div className={card}>
              <h2 className="text-xl font-semibold mb-5">
                Customer Information
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm mb-2">
                    Customer Name *
                  </label>
                  <input
                    className={input}
                    name="customerName"
                    value={form.customerName}
                    onChange={updateField}
                    placeholder="Enter customer name"
                    maxLength={120}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2">
                    Email Address (Optional)
                  </label>
                  <input
                    className={input}
                    type="email"
                    name="customerEmail"
                    value={form.customerEmail}
                    onChange={updateField}
                    placeholder="customer@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2">
                    Phone Number (Optional)
                  </label>
                  <input
                    className={input}
                    type="tel"
                    name="customerPhone"
                    value={form.customerPhone}
                    onChange={updateField}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>
            </div>

            <div className={card}>
              <h2 className="flex items-center gap-2 text-xl font-semibold mb-5">
                <CreditCard size={22} />
                Payment Method
              </h2>

              <div className="grid grid-cols-3 gap-3">
                {["Cash", "Card", "UPI"].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        paymentMethod: method,
                      }))
                    }
                    className={`border-2 rounded-xl py-5 font-semibold transition-all ${
                      form.paymentMethod === method
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                        : "border-slate-200 dark:border-slate-600 hover:border-indigo-300 dark:hover:border-indigo-400"
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>

              <div className="mt-5 bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300 border border-amber-200 dark:border-amber-500/20 rounded-xl p-4 text-sm">
                Demo payment only. No real money will be
                collected or transferred.
              </div>
            </div>
          </div>

          <div className={`${card} h-fit space-y-5`}>
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <ShoppingCart size={22} />
              Order Summary
            </h2>

            <div className="flex justify-between">
              <span>Total Products</span>
              <strong>{cart?.itemCount || 0}</strong>
            </div>

            <div className="flex justify-between">
              <span>Total Units</span>
              <strong>{cart?.totalQuantity || 0}</strong>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-700 pt-4 flex justify-between">
              <span className="font-semibold">Total Amount</span>
              <strong className="text-emerald-600 dark:text-emerald-400 text-xl">
                {formatCurrency(cart?.totalAmount || 0)}
              </strong>
            </div>

            <button
              type="submit"
              disabled={processing || !cart?.canCheckout}
              className="w-full bg-gradient-to-r from-indigo-600 to-cyan-700 hover:from-indigo-700 hover:to-cyan-800 text-white rounded-xl shadow-sm transition-all py-3 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {processing ? "Processing Order..." : "Confirm Order"}
            </button>

            <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
              Stock will be deducted only after successful checkout.
              Final availability and prices are verified by the server.
            </p>
          </div>
        </form>
      )}
    </div>
  );
}