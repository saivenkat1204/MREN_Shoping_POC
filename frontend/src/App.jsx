import { RouterProvider, createBrowserRouter } from 'react-router-dom';

import RootLayout from './layouts/RootLayout';
import Home from './pages/Home';
import ProductUpload from './pages/ProductUpload';
import AdminDashboard from './pages/AdminDashboard';
import Products from './pages/Products';
import ProductEdit from './pages/ProductEdit';
import InventoryTracker from './pages/InventoryTracker';
import Login from './pages/Login';
import RequireAdmin from './components/RequireAdmin';

// Router with v7 future flags to opt-in early
const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <RootLayout />,
      children: [
        {
          index: true,
          element: <Home />,
        },
        {
          path: 'products',
          element: <Products />,
        },
        {
          path: 'admin/products/create',
          element: (
            <RequireAdmin>
              <ProductUpload />
            </RequireAdmin>
          ),
        },
        {
          path: 'admin/products/:id/edit',
          element: (
            <RequireAdmin>
              <ProductEdit />
            </RequireAdmin>
          ),
        },
        {
          path: 'admin/products/inventory',
          element: (
            <RequireAdmin>
              <InventoryTracker />
            </RequireAdmin>
          ),
        },
        {
          path: 'admin',
          element: (
            <RequireAdmin>
              <AdminDashboard />
            </RequireAdmin>
          ),
        },
        {
          path: 'auth/login',
          element: <Login />,
        },
        // TODO: Add more routes
        // { path: 'products', element: <Products /> },
        // { path: 'products/:id', element: <ProductDetail /> },
        // { path: 'cart', element: <Cart /> },
        // { path: 'checkout', element: <Checkout /> },
        // { path: 'auth/login', element: <Login /> },
        // { path: 'auth/register', element: <Register /> },
        // { path: 'profile', element: <Profile /> },
        // { path: 'orders', element: <Orders /> },
      ],
    },
  ],
  {
    future: {
      v7_startTransition: true,
      v7_relativeSplatPath: true,
      v7_fetcherPersist: true,
      v7_normalizeFormMethod: true,
      v7_skipActionErrorRevalidation: true,
    },
  }
);

function App() {
  return (
    <RouterProvider router={router} />
  );
}

export default App;
