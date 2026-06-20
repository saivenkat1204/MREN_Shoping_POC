import { Link, Outlet } from 'react-router-dom';
import useAuthStore from '../store/auth.store';

export default function RootLayout() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const logout = useAuthStore((state) => state.logout);
  const isAdmin = user?.role === 'admin';

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* TODO: Add Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">
            <Link to="/">E-Commerce</Link>
          </h1>
          <nav className="flex items-center gap-2">
            <Link to="/" className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-100">
              Home
            </Link>
            {isAdmin && (
              <>
                <Link
                  to="/admin/products/create"
                  className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-100"
                >
                  Upload Product
                </Link>
                <Link to="/admin" className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-100">
                  Admin
                </Link>
              </>
            )}
            {!isAuthenticated ? (
              <Link to="/auth/login" className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-100">
                Sign In
              </Link>
            ) : (
              <button
                type="button"
                onClick={logout}
                className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-100"
              >
                Sign Out
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* TODO: Add Footer */}
      <footer className="bg-gray-800 text-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center">© 2026 E-Commerce Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
