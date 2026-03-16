const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const patientRoutes = require('./routes/patientRoutes');
const roomRoutes = require('./routes/roomRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const serviceRoutes = require('./routes/serviceRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// СТАТИЧЕСКИЕ ФАЙЛЫ - ЭТО ДОЛЖНО БЫТЬ ПЕРЕД API РОУТАМИ
app.use(express.static(path.join(__dirname, '../public')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/services', serviceRoutes);

// Test route
app.get('/api/test', (req, res) => {
    res.json({ message: 'Server is running!' });
});

// ВАЖНО: Этот маршрут должен быть ПОСЛЕ статических файлов
// Он сработает только если не найден статический файл
app.get('*', (req, res) => {
    // Проверяем, не запрашивают ли файл с расширением
    if (req.url.includes('.')) {
        return res.status(404).send('File not found');
    }
    res.sendFile(path.join(__dirname, '../public/index.html'));
});
// Тестовый маршрут для проверки авторизации
app.get('/api/auth/check', (req, res) => {
    const authHeader = req.header('Authorization');
    console.log('Check auth header:', authHeader);
    
    if (!authHeader) {
        return res.status(401).json({ authenticated: false });
    }
    
    try {
        const token = authHeader.replace('Bearer ', '');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        res.json({ authenticated: true, user: decoded });
    } catch (error) {
        res.status(401).json({ authenticated: false });
    }
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser`);
});