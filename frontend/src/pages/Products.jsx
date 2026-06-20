import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../services/product.service';
import useAuthStore from '../store/auth.store';
import { placeOrder } from '../services/order.service';

export default function Products() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAdmin = user?.role === 'admin';
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderingId, setOrderingId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');

        const payload = await getProducts({ admin: isAdmin });

        if (Array.isArray(payload)) {
          setProducts(payload);
        } else if (Array.isArray(payload?.data)) {
          setProducts(payload.data);
        } else {
          setProducts([]);
        }
      } catch (err) {
        setError(err?.message || 'Failed to load products');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [isAdmin]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-8">
        <p className="text-gray-700">Loading products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-8">
        <p className="text-red-600 font-medium">{error}</p>
      </div>
    );
  }

  const handlePlaceOrder = async (product) => {
    if (!isAuthenticated) {
      alert('Please sign in to place an order');
      return;
    }

    try {
      setOrderingId(product._id || product.productId || product.id);
      await placeOrder({
        productId: product._id || product.productId || product.id,
        quantity: 1,
      });
      alert('Order placed successfully. Confirmation email sent.');
      const payload = await getProducts({ admin: isAdmin });
      setProducts(Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : []);
    } catch (err) {
      alert(err?.message || 'Failed to place order');
    } finally {
      setOrderingId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold text-gray-900">Products</h1>
        <p className="text-gray-600 mt-2">Browse available items from the backend API.</p>
      </div>

      {products.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8">
          <p className="text-gray-600">No products found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <article key={product._id || product.id || product.productId} className="bg-white rounded-lg shadow overflow-hidden">
              <img
                src={product.image}
                alt={product.productName || product.name}
                className="w-full h-48 object-cover"
                loading="lazy"
              />
              <div className="p-4 space-y-2">
                <p className="text-xs text-gray-500">{product.category}</p>
                {isAdmin && (
                  <span
                    className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                      product.isActive === false
                        ? 'bg-gray-200 text-gray-700'
                        : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {product.isActive === false ? 'Inactive' : 'Active'}
                  </span>
                )}
                <h2 className="text-lg font-semibold text-gray-900">{product.productName || product.name}</h2>
                <p className="text-sm text-gray-600">{product.companyName}</p>
                <p className="text-xl font-bold text-blue-700">${Number(product.price).toFixed(2)}</p>
                {!isAdmin && (
                  <button
                    type="button"
                    onClick={() => handlePlaceOrder(product)}
                    disabled={orderingId === (product._id || product.productId || product.id)}
                    className="inline-block mt-2 text-sm font-medium bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700 disabled:opacity-60"
                  >
                    {orderingId === (product._id || product.productId || product.id)
                      ? 'Placing...'
                      : 'Place Order'}
                  </button>
                )}
                {isAdmin && (
                  <Link
                    to={`/admin/products/${product._id || product.productId || product.id}/edit`}
                    className="inline-block mt-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    Edit Product
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
