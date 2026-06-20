import api from '../config/api';

const getErrorMessage = (error, fallback) => error?.response?.data?.message || fallback;

export const placeOrder = async (payload) => {
  try {
    const response = await api.post('/orders', payload);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Failed to place order'));
  }
};

export const getMyOrders = async () => {
  try {
    const response = await api.get('/orders/my');
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Failed to fetch your orders'));
  }
};

export const getAdminOrders = async () => {
  try {
    const response = await api.get('/orders/admin');
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Failed to fetch admin orders'));
  }
};

export const getAdminOrderSummary = async () => {
  try {
    const response = await api.get('/orders/admin/summary');
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Failed to fetch admin order summary'));
  }
};

export const updateOrderStatus = async (id, status) => {
  try {
    const response = await api.patch(`/orders/${id}/status`, { status });
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Failed to update order status'));
  }
};
