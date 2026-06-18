const { pool } = require('../config/db');

const getStoreRatings = async (req, res, next) => {
  try {
    const { storeId } = req.params;
    const user = req.user;

    const store = await pool.query('SELECT id FROM stores WHERE id = $1', [storeId]);
    if (!store.rows.length) {
      return res.status(404).json({ message: 'Store not found' });
    }

    const ratings = await pool.query(
      `SELECT r.id, r.rating, r.created_at, r.updated_at, u.id AS user_id, u.name AS user_name, u.email AS user_email
       FROM ratings r
       JOIN users u ON u.id = r.user_id
       WHERE r.store_id = $1
       ORDER BY r.created_at DESC`,
      [storeId]
    );

    res.json({ storeId: Number(storeId), ratings: ratings.rows });
  } catch (error) {
    next(error);
  }
};

const getStoreSummary = async (req, res, next) => {
  try {
    const { storeId } = req.params;

    const store = await pool.query('SELECT id FROM stores WHERE id = $1', [storeId]);
    if (!store.rows.length) {
      return res.status(404).json({ message: 'Store not found' });
    }

    const summary = await pool.query(
      'SELECT COUNT(*) AS rating_count, AVG(rating)::numeric(10,2) AS average_rating FROM ratings WHERE store_id = $1',
      [storeId]
    );

    res.json({
      storeId: Number(storeId),
      ratingCount: Number(summary.rows[0].rating_count),
      averageRating: summary.rows[0].average_rating ? Number(summary.rows[0].average_rating) : 0,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStoreRatings,
  getStoreSummary,
};
