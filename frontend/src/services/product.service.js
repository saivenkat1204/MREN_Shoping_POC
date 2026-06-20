import api from '../config/api';

const buildAdminParams = (admin = false) => (admin ? { admin: 'true' } : {});

const getErrorMessage = (error, fallbackMessage) => {
  return error?.response?.data?.message || fallbackMessage;
};

export const getProducts = async (options = {}) => {
  const { admin = false } = options;
  try {
    const response = await api.get('/products', {
      params: buildAdminParams(admin),
    });
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Failed to fetch products'));
  }
};

export const getProductById = async (id, options = {}) => {
  if (!id) {
    throw new Error('Product id is required');
  }

  const { admin = false } = options;
  try {
    const response = await api.get(`/products/${id}`, {
      params: buildAdminParams(admin),
    });
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Failed to fetch product details'));
  }
};

export const getProductSummary = async () => {
  try {
    const response = await api.get('/products/stats/summary');
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Failed to fetch product summary'));
  }
};

export const updateProduct = async (id, payload) => {
  if (!id) {
    throw new Error('Product id is required');
  }

  try {
    const response = await api.put(`/products/${id}`, payload);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Failed to update product'));
  }
};

export const getInventoryProducts = async () => {
  try {
    const response = await api.get('/products/inventory');
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Failed to fetch inventory products'));
  }
};

export const getInventorySummary = async () => {
  try {
    const response = await api.get('/products/inventory/summary');
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Failed to fetch inventory summary'));
  }
};

export const updateProductInventory = async (id, payload) => {
  if (!id) {
    throw new Error('Product id is required');
  }

  try {
    const response = await api.patch(`/products/${id}/inventory`, payload);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Failed to update product inventory'));
  }
};
