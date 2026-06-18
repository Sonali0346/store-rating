const axios = require('axios');
const { Pool } = require('pg');

const API = 'http://localhost:5000/api';
const db = new Pool({ connectionString: process.env.DATABASE_URL || 'postgresql://postgres:Snehal_123@localhost:5432/store_rating_db' });

const results = [];

const ok = (name) => { results.push({ name, ok: true }); console.log(`✓ ${name}`); };
const fail = (name, err) => { results.push({ name, ok: false, err }); console.log(`✗ ${name}: ${err}`); };

(async () => {
  try {
    // Register user
    const user = { email: `test${Date.now()}@example.com`, password: 'Test@1234', name: 'Test User With Sufficient Len', role: 'user' };
    let res = await axios.post(`${API}/auth/register`, user);
    if (res.data && res.data.token) ok('Register'); else fail('Register', 'no token');
    const token = res.data.token;

    // Login
    res = await axios.post(`${API}/auth/login`, { email: user.email, password: user.password });
    if (res.data && res.data.token) ok('Login'); else fail('Login', 'no token');

    // Create admin directly in DB for testing
    const bcrypt = require('bcrypt');
    const hashed = await bcrypt.hash('Admin@1234', 10);
    await db.query('INSERT INTO users (name, email, password, role) VALUES ($1,$2,$3,$4)', ['Admin Test', `admin${Date.now()}@example.com`, hashed, 'admin']);
    const adminLogin = await axios.post(`${API}/auth/login`, { email: `admin${Date.now()}@example.com`, password: 'Admin@1234' }).catch(()=>null);
    // The admin we inserted email may not match due to timestamp; instead fetch an admin from DB
    const adminRes = await db.query("SELECT id, email FROM users WHERE role='admin' ORDER BY created_at DESC LIMIT 1");
    const adminEmail = adminRes.rows[0].email;
    const adminLoginRes = await axios.post(`${API}/auth/login`, { email: adminEmail, password: 'Admin@1234' });
    const adminToken = adminLoginRes.data.token;
    if (adminToken) ok('Admin Login'); else fail('Admin Login', 'no token');

    // Admin create store
    res = await axios.post(`${API}/admin/stores`, { name: 'A Very Large Store Name For Test Purposes', address: '123 Test Ave' }, { headers: { Authorization: `Bearer ${adminToken}` } });
    if (res.data && res.data.store) ok('Admin Create Store'); else fail('Admin Create Store', 'no store');
    const storeId = res.data.store.id;

    // Submit rating as user
    res = await axios.post(`${API}/stores/${storeId}/rating`, { rating: 5 }, { headers: { Authorization: `Bearer ${token}` } });
    if (res.data && res.data.rating) ok('Submit Rating'); else fail('Submit Rating', 'no rating');

    // Update rating
    res = await axios.put(`${API}/stores/${storeId}/rating`, { rating: 4 }, { headers: { Authorization: `Bearer ${token}` } });
    if (res.data && res.data.rating) ok('Update Rating'); else fail('Update Rating', 'no rating');

    // Admin dashboard
    res = await axios.get(`${API}/admin/dashboard`, { headers: { Authorization: `Bearer ${adminToken}` } });
    if (res.data && typeof res.data.totalUsers === 'number') ok('Admin Dashboard'); else fail('Admin Dashboard', 'missing data');

  } catch (err) {
    console.error('Test run error', err.message || err);
  } finally {
    await db.end();
    const passed = results.filter(r=>r.ok).length;
    const failed = results.filter(r=>!r.ok).length;
    console.log(`\nResults: Passed ${passed}, Failed ${failed}`);
    process.exit(failed>0?1:0);
  }
})();
