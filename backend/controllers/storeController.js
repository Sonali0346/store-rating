const { pool } = require('../config/db');

const getStores = async (req, res, next) => {
  try {
    const { search, address } = req.query;
    let query = `SELECT s.id, s.name, s.address, s.owner_id, s.created_at,
      COALESCE( (SELECT AVG(rating)::numeric(10,2) FROM ratings r WHERE r.store_id = s.id), 0) AS average_rating
      FROM stores s`;
    const values = [];
    const conditions = [];

    if (search) {
      values.push(`%${search}%`);
      conditions.push(`name ILIKE $${values.length}`);
    }
    if (address) {
      values.push(`%${address}%`);
      conditions.push(`address ILIKE $${values.length}`);
    }

    if (conditions.length) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }
    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, values);
    res.json({ stores: result.rows });
  } catch (error) {
    next(error);
  }
};

const getStoreById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT id, name, address, owner_id, created_at FROM stores WHERE id = $1', [id]);
    if (!result.rows.length) {
      return res.status(404).json({ message: 'Store not found' });
    }
    res.json({ store: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

const getStoreDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const storeRes = await pool.query('SELECT id, name, address, owner_id, created_at FROM stores WHERE id = $1', [id]);
    if (!storeRes.rows.length) return res.status(404).json({ message: 'Store not found' });
    const store = storeRes.rows[0];

    const summary = await pool.query('SELECT COUNT(*) AS rating_count, AVG(rating)::numeric(10,2) AS average_rating FROM ratings WHERE store_id = $1', [id]);
    const average = summary.rows[0].average_rating ? Number(summary.rows[0].average_rating) : 0;

    let userRating = null;
    if (req.user && req.user.userId) {
      const ur = await pool.query('SELECT id, rating, created_at, updated_at FROM ratings WHERE store_id = $1 AND user_id = $2', [id, req.user.userId]);
      if (ur.rows.length) userRating = ur.rows[0];
    }

    res.json({ store, averageRating: average, ratingCount: Number(summary.rows[0].rating_count), userRating });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStores,
  getStoreById,
  getStoreDetails,
};
