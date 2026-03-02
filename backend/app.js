const express = require('express');
const path = require('path');
const cors = require('cors');

// routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');

// database
const connectDB = require('./config/db');

const app = express();

// connect to MongoDB
connectDB();

// middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// api routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

module.exports = app;
