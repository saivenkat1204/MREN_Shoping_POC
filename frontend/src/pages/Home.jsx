import { Link } from 'react-router-dom';
import useAuthStore from '../store/auth.store';

export default function Home() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === 'admin';

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-lg shadow p-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to E-Commerce</h1>
        <p className="text-xl text-gray-600 mb-6">
          Build your perfect online store with our modern MERN stack platform.
        </p>
        <div className="flex gap-4">
          <Link
            to="/products"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Browse Products
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
            >
              Admin Dashboard
            </Link>
          )}
          <Link
            to="/auth/login"
            className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
          >
            Sign In
          </Link>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-3xl mb-3">🛍️</div>
          <h2 className="text-xl font-bold mb-2">Wide Selection</h2>
          <p className="text-gray-600">Browse thousands of products from various categories.</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-3xl mb-3">🚀</div>
          <h2 className="text-xl font-bold mb-2">Fast Checkout</h2>
          <p className="text-gray-600">Quick and secure payment processing for your convenience.</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-3xl mb-3">📦</div>
          <h2 className="text-xl font-bold mb-2">Reliable Delivery</h2>
          <p className="text-gray-600">Track your orders and get fast, reliable shipping.</p>
        </div>
      </div>
    </div>
  );
}
