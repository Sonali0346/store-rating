import { useEffect, useState } from 'react';
import { fetchStores, submitRating, updateRating } from '../services/api';
import StoreCard from '../components/StoreCard';
import Layout from '../components/Layout';

const HomePage = () => {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [ratings, setRatings] = useState({});

  const load = async (q) => {
    const res = await fetchStores(null, { search: q });
    setStores(res.stores || []);
  };

  useEffect(() => {
    load('');
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const handleRateChange = (storeId, value) => {
    setRatings({ ...ratings, [storeId]: value });
  };

  const handleSubmit = async (storeId) => {
    await submitRating(null, storeId, ratings[storeId] || 0);
    load(search);
  };

  const handleUpdate = async (storeId) => {
    await updateRating(null, storeId, ratings[storeId] || 0);
    load(search);
  };

  return (
    <Layout>
      <section className="card text-center mb-6">
        <h1 className="text-4xl font-bold mb-2">Store Rating System</h1>
        <p className="text-gray-600 mb-4">Discover local stores and share honest ratings.</p>
        <div>
          <button className="btn-primary">Get Started</button>
        </div>
      </section>

      <section className="card mb-6">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <input
            className="input"
            placeholder="Search stores by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      <section>
        <div className="store-list">
          {stores.map((s) => (
            <StoreCard
              key={s.id}
              store={s}
              ratingValue={ratings[s.id]}
              onRateChange={(v) => handleRateChange(s.id, v)}
              onSubmit={handleSubmit}
              onUpdate={handleUpdate}
            />
          ))}
        </div>
      </section>
    </Layout>
  );
};

export default HomePage;
