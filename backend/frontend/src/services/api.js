import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

export const loginUser = async (credentials) => {
  const response = await API.post('/auth/login', credentials);
  return response.data;
};

export const registerUser = async (data) => {
  const response = await API.post('/auth/register', data);
  return response.data;
};

export const fetchStores = async (token, filters = {}) => {
  const response = await API.get('/stores', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: filters,
  });
  return response.data;
};

export const submitRating = async (token, storeId, rating) => {
  const response = await API.post(
    `/stores/${storeId}/rating`,
    { rating },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return response.data;
};

export const updateRating = async (token, storeId, rating) => {
  const response = await API.put(
    `/stores/${storeId}/rating`,
    { rating },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return response.data;
};
