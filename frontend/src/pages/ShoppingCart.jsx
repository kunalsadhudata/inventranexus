
import { useEffect, useState } from "react";
import {
  ShoppingCart as CartIcon,
  Package,
  Plus,
  Minus,
  Trash2,
  RefreshCw,
} from "lucide-react";
import API from "../api/axios";
import { useCurrency } from "../context/CurrencyContext";

const ShoppingCart = () => {
  const { formatCurrency } = useCurrency();

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({
    items: [],
    itemCount: 0,
    totalQuantity: 0,
    totalAmount: 0,
    canCheckout: false,
  });

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    const [productsRes, cartRes] = await Promise.all([
      API.get("/products"),
      API.get("/cart"),
    ]);

    setProducts(productsRes.data);
    setCart(cartRes.data);
  };

  const refresh = async () => {
    setLoading(true);
    setError("");

    try {
      await loadData();
    } catch (err) {
      setError("Failed to load shopping cart.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const performAction = async (action, message) => {
    if (busy) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await action();
      await loadData();
      setSuccess(message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Cart operation failed. Please refresh."
      );
    } finally {
      setBusy(false);
    }
  };

  const addProduct = (productId) =>
    performAction(
      () => API.post("/cart", { productId, quantity: 1 }),
      "Product added to cart."
    );

  const updateQuantity = (id, quantity) => {
    if (quantity < 1) return;

    performAction(
      () => API.put(`/cart/${id}`, { quantity }),
      "Quantity updated."
    );
  };

  const removeItem = (id) =>
    performAction(
      () => API.delete(`/cart/${id}`),
      "Product removed from cart."
    );

  const clearCart = () => {
    if (!window.confirm("Clear all cart items?")) return;

    performAction(
      () => API.delete("/cart"),
      "Cart cleared successfully."
    );
  };

  const getProduct = (item) => {
    const reference = item.product || item.productId;

    const id =
      typeof reference === "object"
        ? reference?._id
        : reference;

    return (
      products.find((p) => p._id === id) ||
      (typeof reference === "object" ? reference : null)
    );
  };

  const getCartQuantity = (productId) =>
    cart.items
      .filter((item) => getProduct(item)?._id === productId)
      .reduce((sum, item) => sum + item.quantity, 0);

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.category} ${product.productCode || ""}`
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  const panel =
    "bg-white/90 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm p-6";

  const inputStyle =
    "w-full border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 bg-slate-50 dark:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/30";

  return (
    <div className="space-y-6 text-slate-900 dark:text-white">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Shopping Cart
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Create internal sales carts and manage order items
          </p>
        </div>

        <button
          onClick={refresh}
          disabled={loading || busy}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white transition-colors px-4 py-2 rounded-lg disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={panel}>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Cart Products
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-indigo-600 dark:text-indigo-400 mt-2">
            {cart.itemCount}
          </h2>
        </div>

        <div className={panel}>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Total Quantity
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-cyan-600 dark:text-cyan-400 mt-2">
            {cart.totalQuantity}
          </h2>
        </div>

        <div className={panel}>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Cart Total
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400 mt-2">
            {formatCurrency(cart.totalAmount)}
          </h2>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300 p-3 rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 p-3 rounded-lg">
          {success}
        </div>
      )}

      {loading ? (
        <div className={panel}>Loading shopping cart...</div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          {/* Product Catalog */}
          <div className={`${panel} xl:col-span-3`}>
            <div className="flex items-center gap-2 mb-5">
              <Package size={20} />
              <h2 className="text-xl font-semibold">
                Product Catalog
              </h2>
            </div>

            <input
              type="search"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`${inputStyle} mb-4`}
            />

            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Showing {filteredProducts.length} of{" "}
              {products.length} products
            </p>

            <div className="space-y-3 max-h-[650px] overflow-y-auto">
              {filteredProducts.map((product) => {
                const remaining =
                  product.quantity - getCartQuantity(product._id);

                return (
                  <div
                    key={product._id}
                    className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex justify-between items-center gap-3 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:bg-indigo-50/30 dark:hover:bg-indigo-500/5 transition-all"
                  >
                    <div>
                      <h3 className="font-semibold">
                        {product.name}
                      </h3>

                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {product.category}
                      </p>

                      <p
                        className={`text-xs mt-1 ${
                          product.quantity === 0
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-emerald-600 dark:text-emerald-400"
                        }`}
                      >
                        {product.quantity === 0
                          ? "Out of Stock"
                          : `${product.quantity} units in stock`}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-semibold mb-2">
                        {formatCurrency(product.price)}
                      </p>

                      <button
                        onClick={() => addProduct(product._id)}
                        disabled={busy || remaining <= 0}
                        className="inline-flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white transition-colors text-sm px-3 py-2 rounded-lg disabled:opacity-40"
                      >
                        <Plus size={15} />
                        Add
                      </button>
                    </div>
                  </div>
                );
              })}

              {filteredProducts.length === 0 && (
                <p className="text-center text-slate-500 dark:text-slate-400 py-8">
                  No matching products.
                </p>
              )}
            </div>
          </div>

          {/* Cart */}
          <div className={`${panel} xl:col-span-2 self-start`}>
            <div className="flex justify-between items-center mb-5">
              <div className="flex items-center gap-2">
                <CartIcon size={20} />
                <h2 className="text-xl font-semibold">
                  Current Cart
                </h2>
              </div>

              {cart.items.length > 0 && (
                <button
                  onClick={clearCart}
                  disabled={busy}
                  className="text-sm text-rose-600 dark:text-rose-400"
                >
                  Clear Cart
                </button>
              )}
            </div>

            {cart.items.length === 0 ? (
              <div className="text-center py-12 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-dashed border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                <CartIcon
                  size={44}
                  className="mx-auto mb-4 text-indigo-400"
                />
                <p className="font-semibold text-slate-800 dark:text-slate-100">Your cart is empty.</p>
                <p className="text-sm mt-1">
                  Add products from the catalog.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.items.map((item) => {
                  const product = getProduct(item);

                  const name =
                    item.productName ||
                    item.name ||
                    product?.name ||
                    "Unavailable product";

                  const price =
                    item.unitPrice ??
                    item.price ??
                    product?.price;

                  const available =
                    product?.quantity ??
                    item.availableStock;

                  const lineTotal =
                    item.lineTotal ??
                    item.subtotal ??
                    (price == null
                      ? null
                      : price * item.quantity);

                  return (
                    <div
                      key={item._id}
                      className="border-b dark:border-slate-700 pb-4"
                    >
                      <div className="flex justify-between gap-3">
                        <div>
                          <h3 className="font-semibold">
                            {name}
                          </h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            {price == null
                              ? "Price unavailable"
                              : `${formatCurrency(price)} / unit`}
                          </p>
                        </div>

                        <button
                          onClick={() => removeItem(item._id)}
                          disabled={busy}
                          className="text-rose-600 dark:text-rose-400"
                          title="Remove product"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>

                      <div className="flex justify-between items-center mt-3">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() =>
                              updateQuantity(
                                item._id,
                                item.quantity - 1
                              )
                            }
                            disabled={busy || item.quantity <= 1}
                            className="border border-slate-200 dark:border-slate-600 rounded-lg p-2 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Minus size={14} />
                          </button>

                          <span className="font-semibold">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() =>
                              updateQuantity(
                                item._id,
                                item.quantity + 1
                              )
                            }
                            disabled={
                              busy ||
                              (available != null &&
                                item.quantity >= available)
                            }
                            className="border border-slate-200 dark:border-slate-600 rounded-lg p-2 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <p className="font-semibold">
                          {lineTotal == null
                            ? "—"
                            : formatCurrency(lineTotal)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Order Summary */}
            <div className="mt-6 border-t dark:border-slate-700 pt-5 space-y-3">
              <h3 className="font-semibold">
                Order Summary
              </h3>

              <div className="flex justify-between text-sm">
                <span>Total Products</span>
                <span>{cart.itemCount}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span>Total Units</span>
                <span>{cart.totalQuantity}</span>
              </div>

              <div className="flex justify-between font-bold text-lg border-t border-slate-200 dark:border-slate-700 pt-3">
                <span>Total Amount</span>
                <span>
                  {formatCurrency(cart.totalAmount)}
                </span>
              </div>

              {cart.itemCount > 0 && (
                <p
                  className={`text-sm ${
                    cart.canCheckout
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {cart.canCheckout
                    ? "Stock availability verified."
                    : "Resolve stock availability issues."}
                </p>
              )}

              <button
                onClick={() => window.location.assign("/checkout")} disabled={busy || loading || !cart.canCheckout}
                className="w-full bg-gradient-to-r from-indigo-600 to-cyan-700 hover:from-indigo-700 hover:to-cyan-800 text-white py-3 rounded-xl font-semibold shadow-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Proceed to Checkout
              </button>

              <p className="text-xs text-center text-slate-500 dark:text-slate-400">
                Stock is verified before order confirmation.
                Cart items do not reserve or deduct inventory.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShoppingCart;

