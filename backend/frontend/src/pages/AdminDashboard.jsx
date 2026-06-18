import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import Layout from '../components/Layout';

const AdminDashboard = () => {
  const { user, token, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'user' });
  const [newStore, setNewStore] = useState({ name: '', address: '' });
  const [message, setMessage] = useState('');

  const api = axios.create({
    baseURL: 'http://localhost:5000/api/admin',
    headers: { Authorization: `Bearer ${token}` },
  });

  const loadData = async () => {
    const [statsRes, usersRes, storesRes] = await Promise.all([
      api.get('/dashboard'),
      api.get('/users'),
      api.get('/stores'),
    ]);
    setStats(statsRes.data);
    setUsers(usersRes.data.users);
    setStores(storesRes.data.stores);
  };

  useEffect(() => {
    if (token) loadData();
  }, [token]);

  const createUser = async () => {
    setMessage('');
    try {
      await api.post('/users', newUser);
      setMessage('User created');
      setNewUser({ name: '', email: '', password: '', role: 'user' });
      loadData();
    } catch (err) {
      setMessage(err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Failed to create user');
    }
  };

  const createStore = async () => {
    setMessage('');
    try {
      await api.post('/stores', newStore);
      setMessage('Store created');
      setNewStore({ name: '', address: '' });
      loadData();
    } catch (err) {
      setMessage(err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Failed to create store');
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
          <div className="text-sm text-gray-500">Welcome, {user?.name}</div>
        </div>
        <button className="btn-primary" onClick={logout}>Logout</button>
      </div>

      {message && <p className="message">{message}</p>}

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="card">
            <div className="text-sm text-gray-500">Total Users</div>
            <div className="text-2xl font-semibold">{stats.totalUsers}</div>
          </div>
          <div className="card">
            <div className="text-sm text-gray-500">Total Stores</div>
            <div className="text-2xl font-semibold">{stats.totalStores}</div>
          </div>
          <div className="card">
            <div className="text-sm text-gray-500">Total Ratings</div>
            <div className="text-2xl font-semibold">{stats.totalRatings}</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-3">Create User</h3>
          <input className="input" placeholder="Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} />
          <input className="input" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} />
          <input className="input" placeholder="Password" type="password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} />
          <select className="input" value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
            <option value="user">Normal User</option>
            <option value="owner">Store Owner</option>
          </select>
          <button className="btn-primary mt-2" onClick={createUser}>Add User</button>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-3">Create Store</h3>
          <input className="input" placeholder="Store Name" value={newStore.name} onChange={(e) => setNewStore({ ...newStore, name: e.target.value })} />
          <input className="input" placeholder="Address" value={newStore.address} onChange={(e) => setNewStore({ ...newStore, address: e.target.value })} />
          <button className="btn-primary mt-2" onClick={createStore}>Add Store</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="card">
          <h3 className="font-semibold mb-3">All Users</h3>
          <ul>
            {users.map((u) => (
              <li key={u.id} className="py-2 border-b border-gray-100">{u.name} — {u.email} — {u.role}</li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3 className="font-semibold mb-3">All Stores</h3>
          <ul>
            {stores.map((s) => (
              <li key={s.id} className="py-2 border-b border-gray-100">{s.name} — {s.address}</li>
            ))}
          </ul>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
