const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const storeRoutes = require('./routes/storeRoutes');
const ratingRoutes = require('./routes/ratingRoutes');
const ownerRoutes = require('./routes/ownerRoutes');
const { errorHandler } = require('./middleware/errorMiddleware');

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// Health check / root route
app.get('/', (req, res) => {
  res.json({ message: 'Store Rating API Running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/stores', ratingRoutes);
app.use('/api/owner', ownerRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (process.env.SKIP_DB === 'true') {
  console.warn('SKIP_DB=true: skipping database connection');
  app.listen(PORT, () => {
    console.log(`Backend running on port ${PORT}`);
  });
} else {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Backend running on port ${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to connect to database:', err);
      process.exit(1);
    });
}
