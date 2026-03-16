const { Pool } = require('pg');
require('dotenv').config();

// Добавьте логирование для отладки
console.log('Database config:', {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    // password: process.env.DB_PASSWORD // не логируем пароль
});

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'sanatorium',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
});

// Тест подключения
pool.connect((err, client, release) => {
    if (err) {
        console.error('Ошибка подключения к базе данных:', err.stack);
    } else {
        console.log('Успешно подключено к PostgreSQL');
        release();
    }
});

module.exports = {
    query: (text, params) => {
        console.log('Executing query:', text, params);
        return pool.query(text, params);
    }
};