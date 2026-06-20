import api from '../config/api';

const getErrorMessage = (error, fallback) => error?.response?.data?.message || fallback;

export const getAdminUserSummary = async () => {
  try {
    const response = await api.get('/users/admin/summary');
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Failed to fetch user summary'));
  }
};
