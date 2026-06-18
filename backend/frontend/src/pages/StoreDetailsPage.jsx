import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';

const StoreDetailsPage = () => {
  const { id } = useParams();
  const { token } = useAuth();
  const [store, setStore] = useState(null);

  useEffect(() => {
    const load = async () => {
      const res = await axios.get(`http://localhost:5000/api/stores/${id}/details`, { headers: { Authorization: token ? `Bearer ${token}` : undefined } });
      setStore(res.data);
    };
    load();
  }, [id, token]);

  if (!store) return <Layout><div className="p-6">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="card max-w-2xl mx-auto">
        <h1 className="text-2xl font-semibold">{store.store.name}</h1>
        <div className="text-sm text-gray-500">{store.store.address}</div>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card">Average Rating<div className="text-xl font-bold">{store.averageRating}</div></div>
          <div className="card">Total Ratings<div className="text-xl font-bold">{store.ratingCount}</div></div>
          <div className="card">Your Rating<div className="text-xl font-bold">{store.userRating ? store.userRating.rating : '—'}</div></div>
        </div>
      </div>
    </Layout>
  );
};

export default StoreDetailsPage;
