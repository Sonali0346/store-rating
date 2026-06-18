const { pool } = require('../config/db');

const submitRating = async (req, res, next) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.userId;

    const storeExists = await pool.query('SELECT id FROM stores WHERE id = $1', [storeId]);
    if (!storeExists.rows.length) {
      return res.status(404).json({ message: 'Store not found' });
    }

    const existingRating = await pool.query(
      'SELECT id FROM ratings WHERE user_id = $1 AND store_id = $2',
      [userId, storeId]
    );
    if (existingRating.rows.length) {
      return res.status(400).json({ message: 'Rating already exists. Use update endpoint.' });
    }

    const result = await pool.query(
      'INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3) RETURNING id, user_id, store_id, rating, created_at',
      [userId, storeId, rating]
    );

    res.status(201).json({ rating: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

const updateRating = async (req, res, next) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.userId;

    const result = await pool.query(
      'UPDATE ratings SET rating = $1, updated_at = NOW() WHERE user_id = $2 AND store_id = $3 RETURNING id, user_id, store_id, rating, updated_at',
      [rating, userId, storeId]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: 'Rating not found' });
    }

    res.json({ rating: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitRating,
  updateRating,
};
