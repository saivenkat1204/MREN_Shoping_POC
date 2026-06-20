import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProductSummary } from '../services/product.service';
import { getAdminOrderSummary, getAdminOrders } from '../services/order.service';
import { getAdminUserSummary } from '../services/user.service';

const sections = [
  { key: 'products', label: 'Products', icon: '🛍️' },
  { key: 'orders', label: 'Orders', icon: '📦' },
  { key: 'payments', label: 'Payments', icon: '💳' },
  { key: 'users', label: 'Users', icon: '👤' },
  { key: 'settings', label: 'Settings', icon: '⚙️' },
];

export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState('products');
  const [totalProducts, setTotalProducts] = useState(0);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [totalOrdersCount, setTotalOrdersCount] = useState(0);
  const [todayPaymentsAmount, setTodayPaymentsAmount] = useState(0);
  const [todayPaymentSuccessRate, setTodayPaymentSuccessRate] = useState(0);
  const [todaySuccessfulOrders, setTodaySuccessfulOrders] = useState(0);
  const [activeUsersCount, setActiveUsersCount] = useState(0);
  const [newUsersThisMonth, setNewUsersThisMonth] = useState(0);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const sectionTitle = useMemo(() => {
    const current = sections.find((item) => item.key === activeSection);
    return current ? current.label : 'Dashboard';
  }, [activeSection]);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const [productSummary, orderSummary, userSummary] = await Promise.all([
          getProductSummary(),
          getAdminOrderSummary(),
          getAdminUserSummary(),
        ]);

        setTotalProducts(productSummary?.data?.totalProducts ?? productSummary?.data?.totalValidProducts ?? 0);
        setPendingOrdersCount(orderSummary?.data?.pendingOrders ?? 0);
        setTotalOrdersCount(orderSummary?.data?.totalOrders ?? 0);
        setTodayPaymentsAmount(orderSummary?.data?.todayPaymentsAmount ?? 0);
        setTodayPaymentSuccessRate(orderSummary?.data?.todayPaymentSuccessRate ?? 0);
        setTodaySuccessfulOrders(orderSummary?.data?.todaySuccessfulOrders ?? 0);
        setActiveUsersCount(userSummary?.data?.activeUsers ?? 0);
        setNewUsersThisMonth(userSummary?.data?.newUsersThisMonth ?? 0);
      } catch (error) {
        console.error('Failed to load product summary:', error);
        setTotalProducts(0);
        setPendingOrdersCount(0);
        setTotalOrdersCount(0);
        setTodayPaymentsAmount(0);
        setTodayPaymentSuccessRate(0);
        setTodaySuccessfulOrders(0);
        setActiveUsersCount(0);
        setNewUsersThisMonth(0);
      }
    };

    fetchSummary();
  }, []);

  useEffect(() => {
    const loadAdminOrders = async () => {
      if (activeSection !== 'orders') return;

      try {
        setOrdersLoading(true);
        const response = await getAdminOrders();
        setOrders(Array.isArray(response?.data) ? response.data : []);
      } catch (error) {
        console.error('Failed to load admin orders:', error);
        setOrders([]);
      } finally {
        setOrdersLoading(false);
      }
    };

    loadAdminOrders();
  }, [activeSection]);

  const summaryStats = [
    { label: 'Total Products', value: String(totalProducts), note: 'All products from database' },
    { label: 'Pending Orders', value: String(pendingOrdersCount), note: `Out of ${totalOrdersCount} total orders` },
    { label: 'Today Payments', value: `$${Number(todayPaymentsAmount).toFixed(2)}`, note: `${todayPaymentSuccessRate}% success rate` },
    { label: 'Active Users', value: String(activeUsersCount), note: `+${newUsersThisMonth} this month` },
  ];

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Manage products, orders, payments, users, and settings from one place.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {summaryStats.map((stat) => (
          <article key={stat.label} className="bg-white rounded-lg shadow p-5 border border-gray-100">
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.note}</p>
          </article>
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="bg-white rounded-lg shadow p-4 h-fit">
          <h2 className="text-lg font-semibold mb-3">Admin Menu</h2>
          <nav className="space-y-2">
            {sections.map((section) => (
              <button
                key={section.key}
                type="button"
                onClick={() => setActiveSection(section.key)}
                className={`w-full text-left px-3 py-2 rounded-lg border transition ${
                  activeSection === section.key
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
              >
                <span className="mr-2">{section.icon}</span>
                {section.label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="lg:col-span-3 bg-white rounded-lg shadow p-6">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">{sectionTitle}</h3>

          {activeSection === 'products' && (
            <div className="space-y-3">
              <p className="text-gray-600">Manage product catalog, inventory, and pricing.</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Link
                  to="/admin/products/create"
                  className="rounded-lg border p-4 hover:bg-gray-50 transition"
                >
                  Create Product
                </Link>
                <Link to="/products" className="rounded-lg border p-4 hover:bg-gray-50 transition">
                  Update Product
                </Link>
                <Link to="/admin/products/inventory" className="rounded-lg border p-4 hover:bg-gray-50 transition">
                  Track Inventory
                </Link>
              </div>
            </div>
          )}

          {activeSection === 'orders' && (
            <div className="space-y-3">
              <p className="text-gray-600">View and process customer orders.</p>
              <div className="rounded-lg border overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-4 py-2">Order ID</th>
                      <th className="text-left px-4 py-2">Customer</th>
                      <th className="text-left px-4 py-2">Items</th>
                      <th className="text-left px-4 py-2">Total</th>
                      <th className="text-left px-4 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordersLoading && (
                      <tr className="border-t">
                        <td className="px-4 py-3" colSpan={5}>Loading orders...</td>
                      </tr>
                    )}
                    {!ordersLoading && orders.length === 0 && (
                      <tr className="border-t">
                        <td className="px-4 py-3 text-gray-500" colSpan={5}>No orders found</td>
                      </tr>
                    )}
                    {!ordersLoading && orders.map((order) => (
                      <tr key={order._id} className="border-t align-top">
                        <td className="px-4 py-2">{order._id}</td>
                        <td className="px-4 py-2">
                          <p>{order.userName}</p>
                          <p className="text-xs text-gray-500">{order.userEmail}</p>
                        </td>
                        <td className="px-4 py-2">{order.items?.map((i) => `${i.productName} x ${i.quantity}`).join(', ')}</td>
                        <td className="px-4 py-2">${Number(order.totalAmount || 0).toFixed(2)}</td>
                        <td className="px-4 py-2">
                          <span className="px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs font-medium uppercase">
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeSection === 'payments' && (
            <div className="space-y-3">
              <p className="text-gray-600">Monitor payment transactions and refunds.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-lg border p-4">
                  <p className="font-semibold">Today Successful Transactions</p>
                  <p className="text-2xl mt-2">{todaySuccessfulOrders}</p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="font-semibold">Today Payments Amount</p>
                  <p className="text-2xl mt-2">${Number(todayPaymentsAmount).toFixed(2)}</p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'users' && (
            <div className="space-y-3">
              <p className="text-gray-600">Manage user accounts, roles, and activity.</p>
              <ul className="space-y-2 text-sm">
                <li className="rounded-lg border p-3">Promote user to admin</li>
                <li className="rounded-lg border p-3">Suspend suspicious account</li>
                <li className="rounded-lg border p-3">Review user activity logs</li>
              </ul>
            </div>
          )}

          {activeSection === 'settings' && (
            <div className="space-y-3">
              <p className="text-gray-600">Configure platform-level settings.</p>
              <div className="space-y-2 text-sm">
                <div className="rounded-lg border p-3">Store information</div>
                <div className="rounded-lg border p-3">Shipping and tax rules</div>
                <div className="rounded-lg border p-3">Notification preferences</div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}