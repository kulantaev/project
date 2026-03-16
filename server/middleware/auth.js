const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
    try {
        const authHeader = req.header('Authorization');
        console.log('Auth header:', authHeader);
        
        if (!authHeader) {
            console.log('No Authorization header');
            return res.status(401).json({ error: 'Доступ запрещен. Требуется авторизация.' });
        }

        const token = authHeader.replace('Bearer ', '');
        console.log('Token extracted:', token ? 'Yes' : 'No');

        if (!token) {
            console.log('No token after Bearer');
            return res.status(401).json({ error: 'Доступ запрещен. Требуется авторизация.' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        console.log('Token decoded:', decoded);
        
        req.user = decoded;
        next();
    } catch (error) {
        console.error('Auth middleware error:', error.message);
        res.status(401).json({ error: 'Недействительный токен' });
    }
};

module.exports = { authenticate };