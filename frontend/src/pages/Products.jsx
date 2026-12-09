import { useState, useEffect } from "react";
import API from "../api/axios";

import { useCurrency } from "../context/CurrencyContext";
import AnimatedNumber from "../components/ui/AnimatedNumber";

const categories = [
  "Electronics",
  "Clothing",
  "Food & Beverage",
  "Home & Kitchen",
  "Sports",
];



const Products = () => {
  const { formatCurrency } = useCurrency();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [editingProduct, setEditingProduct] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [filterCategory, setFilterCategory] = useState("All");

  const [searchQuery, setSearchQuery] = useState("");

  const [products, setProducts] = useState([]);
const [suppliersList, setSuppliersList] = useState([]);

useEffect(() => {
  const loadData = async () => {
    try {
      const [productsRes, suppliersRes] = await Promise.all([
        API.get("/products"),
        API.get("/suppliers"),
      ]);

      setProducts(
        productsRes.data.map((p) => ({
          _id: p._id,
          id: p.productCode || p._id,
          name: p.name,
          category: p.category,
          stock: p.quantity,
          price: p.price,
          supplier: p.supplier?.name || "Unassigned",
supplierId: p.supplier?._id || "",
          expiry: p.expiry ? p.expiry.slice(0, 10) : "",
        }))
      );

      setSuppliersList(suppliersRes.data);
    } catch (error) {
      console.error("Failed to load inventory:", error);
    }
  };

  loadData();
}, []);


  const [newProduct, setNewProduct] = useState({
    name: "",
    category: "",
    stock: 0,
    price: 0,
    supplier: "",
    expiry: "",
  });

  const getStatus = (stock) => {
    if (stock === 0) return "Out of Stock";
    if (stock <= 5) return "Critical";
    if (stock <= 20) return "Low Stock";
    return "In Stock";
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "In Stock":
        return "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400";
      case "Low Stock":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-amber-400";
      case "Critical":
        return "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400";
      case "Out of Stock":
        return "bg-gray-200 text-gray-700 dark:bg-gray-600/30 dark:text-gray-300";
      default:
        return "";
    }
  };

  const resetProductForm = () => {
  setNewProduct({
    name: "",
    category: "",
    stock: 0,
    price: 0,
    supplier: "",
    expiry: "",
  });

  setEditingProduct(null);
};

const handleOpenAdd = () => {
  resetProductForm();
  setIsModalOpen(true);
};

const handleEdit = (product) => {
  setEditingProduct(product);

  setNewProduct({
    name: product.name,
    category: product.category,
    stock: product.stock,
    price: product.price,
    supplier: product.supplierId || "",
    expiry: product.expiry || "",
  });

  setIsModalOpen(true);
};

const handleCloseModal = () => {
  if (isSaving) return;

  setIsModalOpen(false);
  resetProductForm();
};

const handleAddProduct = async () => {
  if (isSaving) return;

  if (!newProduct.name.trim() || !newProduct.category) {
    alert("Please enter product name and category.");
    return;
  }

  const price = Number(newProduct.price);
  const quantity = Number(newProduct.stock);

  if (
    newProduct.price === "" ||
    !Number.isFinite(price) ||
    price < 0
  ) {
    alert("Please enter a valid non-negative price.");
    return;
  }

  if (
    !editingProduct &&
    (
      newProduct.stock === "" ||
      !Number.isSafeInteger(quantity) ||
      quantity < 0
    )
  ) {
    alert("Stock must be a non-negative whole number.");
    return;
  }

  setIsSaving(true);

  try {
    const payload = {
      name: newProduct.name.trim(),
      category: newProduct.category,
      price: price,
      supplier: newProduct.supplier || null,
      expiry: newProduct.expiry || null,
    };

    let response;

    if (editingProduct) {
      response = await API.put(
        `/products/${editingProduct._id}`,
        payload
      );
    } else {
      response = await API.post("/products", {
        ...payload,
        quantity: quantity,
      });
    }

    const p = response.data;

    const entry = {
      _id: p._id,
      id: p.productCode || p._id,
      name: p.name,
      category: p.category,
      stock: p.quantity,
      price: p.price,
      supplier: p.supplier?.name || "Unassigned",
      supplierId: p.supplier?._id || "",
      expiry: p.expiry ? p.expiry.slice(0, 10) : "",
    };

    if (editingProduct) {
      setProducts((prev) =>
        prev.map((product) =>
          product._id === entry._id ? entry : product
        )
      );
    } else {
      setProducts((prev) => [...prev, entry]);
    }

    setIsModalOpen(false);
    resetProductForm();

  } catch (error) {
    console.error("Failed to save product:", error);

    alert(
      error.response?.data?.message ||
      "Failed to save product."
    );
  } finally {
    setIsSaving(false);
  }
};



const handleDelete = async (id) => {
  const product = products.find((p) => p.id === id);

  if (!product) return;

  if (!window.confirm(`Delete ${product.name}?`)) {
    return;
  }

  try {
    await API.delete(`/products/${product._id}`);

    setProducts((prev) =>
      prev.filter((p) => p._id !== product._id)
    );
  } catch (error) {
    console.error("Failed to delete product:", error);
    alert(
      error.response?.data?.message ||
      "Failed to delete product."
    );
  }
};

  const availableCategories = [
  ...new Set([
    ...categories,
    ...products.map((p) => p.category),
  ]),
].filter(Boolean);

const filteredProducts = products.filter((p) => {
  const query = searchQuery.trim().toLowerCase();

  const matchesCategory =
    filterCategory === "All" ||
    p.category === filterCategory;

  const matchesSearch = [
    p.name,
    p.id,
    p.category,
    p.supplier,
  ].some((value) =>
    String(value || "").toLowerCase().includes(query)
  );

  return matchesCategory && matchesSearch;
});

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Product Management
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Manage your inventory products and stock levels
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700"
        >
          + Add Product
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: "In Stock", color: "text-green-600 dark:text-green-400" },
          { label: "Low Stock", color: "text-amber-600 dark:text-amber-400" },
          { label: "Critical", color: "text-red-600 dark:text-red-400" },
          { label: "Out of Stock", color: "text-gray-600 dark:text-gray-400" },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-slate-200 dark:border-slate-700/70 shadow-sm p-6"
          >
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {item.label}
            </p>
           <p className={`text-3xl font-bold mt-2 ${item.color}`}>
  <AnimatedNumber
    value={
      products.filter(
        (p) => getStatus(p.stock) === item.label
      ).length
    }
  />
</p>
          </div>
        ))}
      </div>

      {/* Filter */}
<div className="flex flex-wrap items-center gap-4">

  <input
    type="search"
    placeholder="Search products, ID or supplier..."
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    className="w-full sm:w-80 border bg-white dark:bg-slate-900 dark:border-slate-700 text-gray-900 dark:text-white rounded-lg px-4 py-2"
  />

  <select
    value={filterCategory}
    onChange={(e) => setFilterCategory(e.target.value)}
    className="border bg-white dark:bg-slate-900 dark:border-slate-700 text-gray-900 dark:text-white rounded-lg px-4 py-2"
  >
    <option value="All">All Categories</option>

    {availableCategories.map((cat) => (
      <option key={cat} value={cat}>
        {cat}
      </option>
    ))}
  </select>

  <button
    onClick={() => {
      setSearchQuery("");
      setFilterCategory("All");
    }}
    className="border dark:border-slate-700 dark:text-white rounded-lg px-4 py-2 hover:bg-gray-100 dark:hover:bg-slate-800"
  >
    Clear Filters
  </button>

  <span className="text-sm text-gray-500 dark:text-gray-400">
    Showing {filteredProducts.length} of {products.length} products
  </span>

</div>

{filteredProducts.length === 0 && (
  <div className="text-center py-6 text-gray-500 dark:text-gray-400">
    No products match your search.
  </div>
)}



      {/* Table */}
      <div className="bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-slate-200 dark:border-slate-700/70 shadow-sm overflow-x-auto">
        <table className="w-full min-w-[1000px] text-sm">
          <thead className="bg-slate-50 dark:bg-slate-900 text-gray-700 dark:text-gray-200">
            <tr>
              <th className="px-6 py-3 text-left">Product ID</th>
              <th className="px-6 py-3 text-left">Name</th>
              <th className="px-6 py-3 text-left">Category</th>
              <th className="px-6 py-3 text-center">Stock</th>
              <th className="px-6 py-3 text-center">Price</th>
              <th className="px-6 py-3 text-left">Supplier</th>
              <th className="px-6 py-3 text-center">Expiry</th>
              <th className="px-6 py-3 text-center">Status</th>
              <th className="px-6 py-3 text-center">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y dark:divide-slate-800">
            {filteredProducts.map((p) => {
              const status = getStatus(p.stock);
              return (
                <tr key={p.id} className="hover:bg-indigo-50/50 dark:hover:bg-slate-800">
                  <td className="px-4 py-4 font-mono text-xs text-indigo-600 dark:text-cyan-400 whitespace-nowrap" title={p.id}>{String(p.id || "").slice(0, 12)}...</td>

                  <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">
                    {p.name}
                  </td>

                  <td className="px-6 py-4 text-gray-700 dark:text-gray-200">
                    {p.category}
                  </td>

                  <td className="px-6 py-4 text-center font-semibold">
                    <span
                      className={
                        p.stock === 0
                          ? "text-gray-500 dark:text-gray-400"
                          : p.stock <= 5
                          ? "text-red-600 dark:text-red-400"
                          : p.stock <= 20
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-green-600 dark:text-green-400"
                      }
                    >
                      {p.stock}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-center text-gray-700 dark:text-gray-200">
                    {formatCurrency(p.price)}
                  </td>

                  <td className="px-6 py-4 text-gray-700 dark:text-gray-200">
                    {p.supplier}
                  </td>

                  <td className="px-6 py-4 text-center text-gray-700 dark:text-gray-200">
                    {p.expiry}
                  </td>

                  <td className="px-6 py-4 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                        status
                      )}`}
                    >
                      {status}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-center">
  <div className="flex items-center justify-center gap-3">
    <button
      onClick={() => handleEdit(p)}
      className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 font-medium transition-colors"
    >
      Edit
    </button>

    <button
      onClick={() => handleDelete(p.id)}
      className="px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors"
    >
      Delete
    </button>
  </div>
</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal */}
{isModalOpen && (
  <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div className="bg-white dark:bg-slate-900 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl p-6 relative">

      <button
        onClick={handleCloseModal}
        disabled={isSaving}
        className="absolute top-4 right-4 text-gray-500 dark:text-gray-300 disabled:opacity-50"
      >
        ✕
      </button>

      <h2 className="text-xl font-semibold mb-6 text-gray-900 dark:text-white">
        {editingProduct ? "Edit Product" : "Add New Product"}
      </h2>

      <div className="space-y-4">

        {/* Product Name */}
        <div>
          <label className="block text-sm font-medium mb-1 dark:text-gray-300">
            Product Name
          </label>

          <input
            placeholder="Product Name"
            value={newProduct.name}
            disabled={isSaving}
            className="w-full border dark:border-slate-600 dark:bg-slate-800 dark:text-white rounded-lg px-4 py-2"
            onChange={(e) =>
              setNewProduct({
                ...newProduct,
                name: e.target.value,
              })
            }
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium mb-1 dark:text-gray-300">
            Category
          </label>

          <select
            value={newProduct.category}
            disabled={isSaving}
            className="w-full border dark:border-slate-600 dark:bg-slate-800 dark:text-white rounded-lg px-4 py-2"
            onChange={(e) =>
              setNewProduct({
                ...newProduct,
                category: e.target.value,
              })
            }
          >
            <option value="">Select Category</option>

            {[...new Set([
              ...categories,
              ...products.map((p) => p.category),
            ])].filter(Boolean).map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Stock Quantity */}
        <div>
          <label className="block text-sm font-medium mb-1 dark:text-gray-300">
            Stock Quantity
          </label>

          <input
            type="number"
            min="0"
            step="1"
            value={newProduct.stock}
            disabled={!!editingProduct || isSaving}
            className="w-full border dark:border-slate-600 dark:bg-slate-800 dark:text-white rounded-lg px-4 py-2 disabled:opacity-60 disabled:cursor-not-allowed"
            onChange={(e) =>
              setNewProduct({
                ...newProduct,
                stock: e.target.value,
              })
            }
          />

          {editingProduct && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Stock quantity cannot be changed through product editing.
            </p>
          )}
        </div>

        {/* Price */}
        <div>
          <label className="block text-sm font-medium mb-1 dark:text-gray-300">
            Price
          </label>

          <input
            type="number"
            min="0"
            step="0.01"
            value={newProduct.price}
            disabled={isSaving}
            className="w-full border dark:border-slate-600 dark:bg-slate-800 dark:text-white rounded-lg px-4 py-2"
            onChange={(e) =>
              setNewProduct({
                ...newProduct,
                price: e.target.value,
              })
            }
          />
        </div>

        {/* Supplier */}
        <div>
          <label className="block text-sm font-medium mb-1 dark:text-gray-300">
            Supplier
          </label>

          <select
            value={newProduct.supplier}
            disabled={isSaving}
            className="w-full border dark:border-slate-600 dark:bg-slate-800 dark:text-white rounded-lg px-4 py-2"
            onChange={(e) =>
              setNewProduct({
                ...newProduct,
                supplier: e.target.value,
              })
            }
          >
            <option value="">Unassigned</option>

            {suppliersList.map((sup) => (
              <option key={sup._id} value={sup._id}>
                {sup.name}
              </option>
            ))}
          </select>
        </div>

        {/* Expiry Date */}
        <div>
          <label className="block text-sm font-medium mb-1 dark:text-gray-300">
            Expiry Date (Optional)
          </label>

          <input
            type="date"
            value={newProduct.expiry}
            disabled={isSaving}
            className="w-full border dark:border-slate-600 dark:bg-slate-800 dark:text-white rounded-lg px-4 py-2"
            onChange={(e) =>
              setNewProduct({
                ...newProduct,
                expiry: e.target.value,
              })
            }
          />
        </div>

      </div>

      {/* Modal Actions */}
      <div className="flex justify-end gap-3 mt-6">

        <button
          onClick={handleCloseModal}
          disabled={isSaving}
          className="px-4 py-2 border dark:border-slate-600 rounded-lg dark:text-white disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          onClick={handleAddProduct}
          disabled={isSaving}
          className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving
            ? "Saving..."
            : editingProduct
            ? "Save Changes"
            : "Add Product"}
        </button>

      </div>
    </div>
  </div>
)}

    </div>
  );
};

export default Products;
