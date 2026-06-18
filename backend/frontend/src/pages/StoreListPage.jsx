import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchStores, submitRating, updateRating } from '../services/api';
import Layout from '../components/Layout';
import StoreCard from '../components/StoreCard';

const StoreListPage = () => {
  const { token } = useAuth();
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ search: '', address: '' });
  const [ratings, setRatings] = useState({});

  const loadStores = async () => {
    const response = await fetchStores(token, filters);
    setStores(response.stores.map(s => ({ ...s, average_rating: s.average_rating || 0 })));
  };

  useEffect(() => {
    if (token) loadStores();
  }, [token]);

  const handleRateChange = (storeId, value) => {
    setRatings({ ...ratings, [storeId]: value });
  };

  const handleSubmit = async (storeId) => {
    await submitRating(token, storeId, ratings[storeId] || 0);
    loadStores();
  };

  const handleUpdate = async (storeId) => {
    await updateRating(token, storeId, ratings[storeId] || 0);
    loadStores();
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Stores</h1>
        <div className="flex gap-3">
          <input className="input" placeholder="Search by name" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
          <input className="input" placeholder="Search by address" value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} />
          <button className="btn-primary" onClick={loadStores}>Search</button>
        </div>
      </div>

      <div className="grid gap-4">
        {stores.map((store) => (
          <StoreCard
            key={store.id}
            store={store}
            ratingValue={ratings[store.id]}
            onRateChange={(v) => handleRateChange(store.id, v)}
            onSubmit={handleSubmit}
            onUpdate={handleUpdate}
          />
        ))}
      </div>
    </Layout>
  );
};

export default StoreListPage;
