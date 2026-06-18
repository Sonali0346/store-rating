const axios = require('axios');
const { Pool } = require('pg');

const API_URL = 'http://localhost:5000/api';
const db = new Pool({
  connectionString: 'postgresql://postgres:Snehal_123@localhost:5432/store_rating_db',
});

const tests = {
  passed: [],
  failed: [],
};

// Test helper
async function test(name, fn) {
  try {
    await fn();
    tests.passed.push(name);
    console.log(`✓ ${name}`);
  } catch (err) {
    tests.failed.push({ name, error: err.message });
    console.log(`✗ ${name}: ${err.message}`);
  }
}

(async () => {
// Test 1: Signup
let signupUser = { email: `test${Date.now()}@store.com`, password: 'Test@1234', name: 'Test User', role: 'user' };
let signupToken = null;
let signupUserId = null;

await test('Signup creates user', async () => {
  const res = await axios.post(`${API_URL}/auth/register`, signupUser);
  if (!res.data.user || !res.data.token) throw new Error('No user or token returned');
  signupToken = res.data.token;
  signupUserId = res.data.user.id;
});

// Test 1b: Verify user in DB
await test('Signup stores user in PostgreSQL', async () => {
  const res = await db.query('SELECT * FROM users WHERE email = $1', [signupUser.email]);
  if (res.rowCount === 0) throw new Error('User not found in DB');
  if (res.rows[0].role !== 'user') throw new Error('User role incorrect');
});

// Test 2: Login
let loginToken = null;
let loginUserId = null;

await test('Login returns JWT token', async () => {
  const res = await axios.post(`${API_URL}/auth/login`, {
    email: signupUser.email,
    password: signupUser.password,
  });
  if (!res.data.token || !res.data.user) throw new Error('No token or user returned');
  loginToken = res.data.token;
  loginUserId = res.data.user.id;
});

// Test 3: Create admin for testing (insert directly)
let adminUser = { email: `admin${Date.now()}@store.com`, password: 'Admin@1234', name: 'Admin User', role: 'admin' };
let adminToken = null;

await test('Create admin user for testing', async () => {
  const bcrypt = require('bcrypt');
  const hashedPassword = await bcrypt.hash(adminUser.password, 10);
  await db.query(
    'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)',
    [adminUser.name, adminUser.email, hashedPassword, 'admin']
  );
});

// Test 3b: Admin login
await test('Admin login returns JWT token', async () => {
  const res = await axios.post(`${API_URL}/auth/login`, {
    email: adminUser.email,
    password: adminUser.password,
  });
  if (!res.data.token) throw new Error('No token returned');
  adminToken = res.data.token;
});

// Test 4: Create test stores
let store1Id = null;
let store2Id = null;

await test('Admin can create store', async () => {
  const res = await axios.post(
    `${API_URL}/admin/stores`,
    { name: 'Coffee Shop', address: '123 Main St' },
    { headers: { Authorization: `Bearer ${adminToken}` } }
  );
  if (!res.data.storeId) throw new Error('No storeId returned');
  store1Id = res.data.storeId;
});

await test('Admin can create second store', async () => {
  const res = await axios.post(
    `${API_URL}/admin/stores`,
    { name: 'Pizza Place', address: '456 Oak Ave' },
    { headers: { Authorization: `Bearer ${adminToken}` } }
  );
  if (!res.data.storeId) throw new Error('No storeId returned');
  store2Id = res.data.storeId;
});

// Test 5: Store listing
await test('User can fetch stores list', async () => {
  const res = await axios.get(`${API_URL}/stores`, {
    headers: { Authorization: `Bearer ${loginToken}` },
  });
  if (!res.data.stores || res.data.stores.length === 0) throw new Error('No stores returned');
});

// Test 6: Submit rating
let ratingId1 = null;

await test('User can submit rating for store', async () => {
  const res = await axios.post(
    `${API_URL}/stores/${store1Id}/rating`,
    { rating: 5 },
    { headers: { Authorization: `Bearer ${loginToken}` } }
  );
  if (!res.data || res.data.message !== 'Rating submitted successfully') throw new Error('Rating not submitted');
});

// Test 6b: Verify rating in DB
await test('Rating is stored in PostgreSQL', async () => {
  const res = await db.query(
    'SELECT * FROM ratings WHERE user_id = $1 AND store_id = $2',
    [signupUserId, store1Id]
  );
  if (res.rowCount === 0) throw new Error('Rating not found in DB');
  if (res.rows[0].rating !== 5) throw new Error('Rating value incorrect');
  ratingId1 = res.rows[0].id;
});

// Test 7: Update rating
await test('User can update their rating', async () => {
  const res = await axios.put(
    `${API_URL}/stores/${store1Id}/rating`,
    { rating: 4 },
    { headers: { Authorization: `Bearer ${loginToken}` } }
  );
  if (!res.data || res.data.message !== 'Rating updated successfully') throw new Error('Rating not updated');
});

// Test 7b: Verify updated rating in DB
await test('Updated rating is reflected in PostgreSQL', async () => {
  const res = await db.query(
    'SELECT * FROM ratings WHERE user_id = $1 AND store_id = $2',
    [signupUserId, store1Id]
  );
  if (res.rows[0].rating !== 4) throw new Error('Rating not updated in DB');
});

// Test 8: Admin dashboard
await test('Admin can view dashboard stats', async () => {
  const res = await axios.get(`${API_URL}/admin/dashboard`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  if (!res.data || typeof res.data.totalUsers !== 'number') throw new Error('Dashboard data missing');
});

// Test 8b: Admin can view all users
await test('Admin can view all users', async () => {
  const res = await axios.get(`${API_URL}/admin/users`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  if (!res.data.users || !Array.isArray(res.data.users)) throw new Error('Users list missing');
});

// Test 8c: Admin can view all stores
await test('Admin can view all stores', async () => {
  const res = await axios.get(`${API_URL}/admin/stores`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  if (!res.data.stores || !Array.isArray(res.data.stores)) throw new Error('Stores list missing');
});

// Test 9: Create store owner
let ownerUser = { email: `owner${Date.now()}@store.com`, password: 'Owner@1234', name: 'Store Owner', role: 'owner' };
let ownerToken = null;
let ownerUserId = null;

await test('Admin can create store owner', async () => {
  const res = await axios.post(
    `${API_URL}/admin/users`,
    ownerUser,
    { headers: { Authorization: `Bearer ${adminToken}` } }
  );
  if (!res.data.user) throw new Error('User not created');
  ownerUserId = res.data.user.id;
});

// Test 9b: Owner login
await test('Store owner can login', async () => {
  const res = await axios.post(`${API_URL}/auth/login`, {
    email: ownerUser.email,
    password: ownerUser.password,
  });
  if (!res.data.token) throw new Error('No token returned');
  ownerToken = res.data.token;
});

// Test 10: Store owner dashboard - view ratings
await test('Store owner can view store ratings', async () => {
  const res = await axios.get(`${API_URL}/owner/store/${store1Id}/ratings`, {
    headers: { Authorization: `Bearer ${ownerToken}` },
  });
  if (!res.data || !Array.isArray(res.data.ratings)) throw new Error('Ratings list missing');
});

// Test 10b: Store owner can view store summary
await test('Store owner can view store summary', async () => {
  const res = await axios.get(`${API_URL}/owner/store/${store1Id}/summary`, {
    headers: { Authorization: `Bearer ${ownerToken}` },
  });
  if (!res.data || typeof res.data.averageRating !== 'number') throw new Error('Summary data missing');
});

// Final report
console.log('\n========== TEST REPORT ==========');
console.log(`Passed: ${tests.passed.length}`);
console.log(`Failed: ${tests.failed.length}`);
if (tests.failed.length > 0) {
  console.log('\nFailed tests:');
  tests.failed.forEach((f) => console.log(`  - ${f.name}: ${f.error}`));
}
console.log('==================================\n');

await db.end();
process.exit(tests.failed.length > 0 ? 1 : 0);
})();
