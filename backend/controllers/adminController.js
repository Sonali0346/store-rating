const { pool } = require('../config/db');
const bcrypt = require('bcrypt');

const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at',
      [name, email, hashedPassword, role]
    );
    res.status(201).json({ user: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const { search, email, address, role, sortBy, order } = req.query;
    let query = 'SELECT id, name, email, role, address, created_at FROM users';
    const where = [];
    const values = [];
    if (search) {
      values.push(`%${search}%`);
      where.push(`name ILIKE $${values.length}`);
    }
    if (email) {
      values.push(`%${email}%`);
      where.push(`email ILIKE $${values.length}`);
    }
    if (address) {
      values.push(`%${address}%`);
      where.push(`address ILIKE $${values.length}`);
    }
    if (role) {
      values.push(role);
      where.push(`role = $${values.length}`);
    }
    if (where.length) query += ` WHERE ${where.join(' AND ')}`;
    const allowedSort = ['name', 'email', 'created_at', 'role'];
    const sortField = allowedSort.includes(sortBy) ? sortBy : 'created_at';
    const sortOrder = order && order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    query += ` ORDER BY ${sortField} ${sortOrder}`;

    const result = await pool.query(query, values);
    res.json({ users: result.rows });
  } catch (error) {
    next(error);
  }
};

const createStore = async (req, res, next) => {
  try {
    const { name, address, owner_id } = req.body;
    const result = await pool.query(
      'INSERT INTO stores (name, address, owner_id) VALUES ($1, $2, $3) RETURNING id, name, address, owner_id, created_at',
      [name, address, owner_id || null]
    );
    res.status(201).json({ store: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

const getAllStores = async (req, res, next) => {
  try {
    const { search, address, sortBy, order } = req.query;
    let query = 'SELECT id, name, address, owner_id, created_at FROM stores';
    const where = [];
    const values = [];
    if (search) {
      values.push(`%${search}%`);
      where.push(`name ILIKE $${values.length}`);
    }
    if (address) {
      values.push(`%${address}%`);
      where.push(`address ILIKE $${values.length}`);
    }
    if (where.length) query += ` WHERE ${where.join(' AND ')}`;
    const allowedSort = ['name', 'created_at'];
    const sortField = allowedSort.includes(sortBy) ? sortBy : 'created_at';
    const sortOrder = order && order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    query += ` ORDER BY ${sortField} ${sortOrder}`;

    const result = await pool.query(query, values);
    res.json({ stores: result.rows });
  } catch (error) {
    next(error);
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const userCount = await pool.query('SELECT COUNT(*) FROM users');
    const storeCount = await pool.query('SELECT COUNT(*) FROM stores');
    const ratingCount = await pool.query('SELECT COUNT(*) FROM ratings');

    res.json({
      totalUsers: Number(userCount.rows[0].count),
      totalStores: Number(storeCount.rows[0].count),
      totalRatings: Number(ratingCount.rows[0].count),
    });
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT id, name, email, role, address, created_at FROM users WHERE id = $1', [id]);
    if (!result.rows.length) return res.status(404).json({ message: 'User not found' });
    res.json({ user: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

const getStoreRatingsAdmin = async (req, res, next) => {
  try {
    const { storeId } = req.params;
    const store = await pool.query('SELECT id FROM stores WHERE id = $1', [storeId]);
    if (!store.rows.length) return res.status(404).json({ message: 'Store not found' });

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

module.exports = {
  createUser,
  getAllUsers,
  createStore,
  getAllStores,
  getDashboardStats,
  getUserById,
  getStoreRatingsAdmin,
};
