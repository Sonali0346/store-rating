import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import Layout from '../components/Layout';

const OwnerDashboard = () => {
  const { user, token, logout } = useAuth();
  const [storeId, setStoreId] = useState('');
  const [ratings, setRatings] = useState([]);
  const [summary, setSummary] = useState(null);
  const [message, setMessage] = useState('');

  const api = axios.create({
    baseURL: 'http://localhost:5000/api/owner',
    headers: { Authorization: `Bearer ${token}` },
  });

  const loadRatings = async () => {
    setMessage('');
    try {
      const [ratingRes, summaryRes] = await Promise.all([
        api.get(`/store/${storeId}/ratings`),
        api.get(`/store/${storeId}/summary`),
      ]);
      setRatings(ratingRes.data.ratings);
      setSummary(summaryRes.data);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to load store data');
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Store Owner Dashboard</h1>
          <div className="text-sm text-gray-500">{user?.name} ({user?.role})</div>
        </div>
        <button className="btn-primary" onClick={logout}>Logout</button>
      </div>

      <div className="card mb-6">
        <label className="text-sm font-medium">Store ID</label>
        <div className="flex gap-3 mt-2">
          <input className="input" value={storeId} onChange={(e) => setStoreId(e.target.value)} />
          <button className="btn-primary" onClick={loadRatings}>Load Store</button>
        </div>
      </div>

      {message && <p className="message">{message}</p>}

      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="card">
            <div className="text-sm text-gray-500">Store ID</div>
            <div className="text-2xl font-semibold">{summary.storeId}</div>
          </div>
          <div className="card">
            <div className="text-sm text-gray-500">Total Ratings</div>
            <div className="text-2xl font-semibold">{summary.ratingCount}</div>
          </div>
          <div className="card">
            <div className="text-sm text-gray-500">Average Rating</div>
            <div className="text-2xl font-semibold">{summary.averageRating}</div>
          </div>
        </div>
      )}

      <div className="card">
        <h2 className="font-semibold mb-3">User Ratings</h2>
        <ul>
          {ratings.map((rating) => (
            <li key={rating.id} className="py-2 border-b border-gray-100">{rating.user_name} ({rating.user_email}) — {rating.rating} stars</li>
          ))}
        </ul>
      </div>
    </Layout>
  );
};

export default OwnerDashboard;
