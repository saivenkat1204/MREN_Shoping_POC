import { useEffect, useState } from 'react';
import {
  getInventoryProducts,
  getInventorySummary,
  updateProductInventory,
} from '../services/product.service';

export default function InventoryTracker() {
  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState({
    totalProducts: 0,
    activeProducts: 0,
    inactiveProducts: 0,
    inStock: 0,
    lowStock: 0,
    outOfStock: 0,
    totalStockUnits: 0,
  });
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');
  const [error, setError] = useState('');

  const loadInventory = async () => {
    try {
      setLoading(true);
      setError('');

      const [inventoryResponse, summaryResponse] = await Promise.all([
        getInventoryProducts(),
        getInventorySummary(),
      ]);

      setProducts(Array.isArray(inventoryResponse?.data) ? inventoryResponse.data : []);
      setSummary(summaryResponse?.data || {
        totalProducts: 0,
        activeProducts: 0,
        inactiveProducts: 0,
        inStock: 0,
        lowStock: 0,
        outOfStock: 0,
        totalStockUnits: 0,
      });
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleFieldChange = (productId, field, value) => {
    setProducts((prev) =>
      prev.map((product) =>
        product._id === productId
          ? {
              ...product,
              [field]: value,
            }
          : product
      )
    );
  };

  const handleSave = async (product) => {
    try {
      const stockQuantity = Number(product.stockQuantity);
      const lowStockThreshold = Number(product.lowStockThreshold);

      if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
        alert('Stock quantity must be a whole number >= 0');
        return;
      }

      if (!Number.isInteger(lowStockThreshold) || lowStockThreshold < 0) {
        alert('Low stock threshold must be a whole number >= 0');
        return;
      }

      setSavingId(product._id);
      await updateProductInventory(product._id, {
        stockQuantity,
        lowStockThreshold,
        isActive: Boolean(product.isActive),
      });

      await loadInventory();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to save inventory changes');
    } finally {
      setSavingId('');
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-8">
        <p className="text-gray-700">Loading inventory...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold text-gray-900">Track Inventory</h1>
        <p className="text-gray-600 mt-2">Monitor stock levels and update quantities.</p>
      </section>

      {error && (
        <section className="bg-white rounded-lg shadow p-6">
          <p className="text-red-600">{error}</p>
        </section>
      )}

      <section className="grid grid-cols-2 md:grid-cols-7 gap-4">
        <div className="bg-white rounded-lg shadow p-4 border">
          <p className="text-xs text-gray-500">Total Products</p>
          <p className="text-2xl font-bold">{summary.totalProducts}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border">
          <p className="text-xs text-gray-500">Active</p>
          <p className="text-2xl font-bold text-green-700">{summary.activeProducts}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border">
          <p className="text-xs text-gray-500">Disabled</p>
          <p className="text-2xl font-bold text-gray-700">{summary.inactiveProducts}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border">
          <p className="text-xs text-gray-500">In Stock</p>
          <p className="text-2xl font-bold text-green-600">{summary.inStock}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border">
          <p className="text-xs text-gray-500">Low Stock</p>
          <p className="text-2xl font-bold text-amber-600">{summary.lowStock}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border">
          <p className="text-xs text-gray-500">Out of Stock</p>
          <p className="text-2xl font-bold text-red-600">{summary.outOfStock}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border col-span-2 md:col-span-2">
          <p className="text-xs text-gray-500">Total Units</p>
          <p className="text-2xl font-bold text-blue-700">{summary.totalStockUnits}</p>
        </div>
      </section>

      <section className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">Product</th>
              <th className="px-4 py-3 text-left">Product ID</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Stock Qty</th>
              <th className="px-4 py-3 text-left">Low Stock Threshold</th>
              <th className="px-4 py-3 text-left">Availability</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id} className="border-t align-top">
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900">{product.productName}</p>
                  <p className="text-xs text-gray-500">{product.companyName}</p>
                </td>
                <td className="px-4 py-3">{product.productId}</td>
                <td className="px-4 py-3">{product.category}</td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    min="0"
                    value={product.stockQuantity}
                    onChange={(e) => handleFieldChange(product._id, 'stockQuantity', e.target.value)}
                    className="w-24 px-2 py-1 border rounded"
                  />
                </td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    min="0"
                    value={product.lowStockThreshold}
                    onChange={(e) =>
                      handleFieldChange(product._id, 'lowStockThreshold', e.target.value)
                    }
                    className="w-24 px-2 py-1 border rounded"
                  />
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleFieldChange(product._id, 'isActive', !product.isActive)}
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      product.isActive
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {product.isActive ? 'Active' : 'Disabled'}
                  </button>
                </td>
                <td className="px-4 py-3">
                  {product.status === 'out_of_stock' && (
                    <span className="px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-700">
                      Out of Stock
                    </span>
                  )}
                  {product.status === 'inactive' && (
                    <span className="px-2 py-1 rounded text-xs font-medium bg-gray-200 text-gray-700">
                      Inactive
                    </span>
                  )}
                  {product.status === 'low_stock' && (
                    <span className="px-2 py-1 rounded text-xs font-medium bg-amber-100 text-amber-700">
                      Low Stock
                    </span>
                  )}
                  {product.status === 'in_stock' && (
                    <span className="px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-700">
                      In Stock
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSave(product)}
                    disabled={savingId === product._id}
                    className="px-3 py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    {savingId === product._id ? 'Saving...' : 'Save'}
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-gray-500" colSpan={8}>
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
