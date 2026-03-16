const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

class AuthController {
    async register(req, res) {
        try {
            console.log('Register request:', req.body);
            
            // Проверка обязательных полей
            const { username, password, email, full_name } = req.body;
            
            if (!username || !password || !email || !full_name) {
                return res.status(400).json({ 
                    error: 'Все поля обязательны для заполнения' 
                });
            }
            
            // Проверка существующего пользователя
            const existingUser = await User.findByUsername(username);
            if (existingUser) {
                return res.status(400).json({ 
                    error: 'Пользователь с таким именем уже существует' 
                });
            }
            
            // Создание пользователя
            const user = await User.create(req.body);
            console.log('User created:', user);
            
            // Генерация токена
            const token = jwt.sign(
                { id: user.id, username: user.username, role: user.role },
                process.env.JWT_SECRET || 'your-secret-key',
                { expiresIn: '24h' }
            );
            
            res.status(201).json({ 
                user, 
                token,
                message: 'Регистрация успешна' 
            });
        } catch (error) {
            console.error('Register error:', error);
            res.status(500).json({ 
                error: 'Ошибка сервера: ' + error.message 
            });
        }
    }

    async login(req, res) {
        try {
            console.log('Login request:', req.body);
            
            const { username, password } = req.body;
            
            if (!username || !password) {
                return res.status(400).json({ 
                    error: 'Имя пользователя и пароль обязательны' 
                });
            }

            const user = await User.findByUsername(username);
            console.log('User found:', user ? 'Yes' : 'No');
            
            if (!user) {
                return res.status(401).json({ 
                    error: 'Неверное имя пользователя или пароль' 
                });
            }

            const isValidPassword = await User.verifyPassword(user, password);
            console.log('Password valid:', isValidPassword);
            
            if (!isValidPassword) {
                return res.status(401).json({ 
                    error: 'Неверное имя пользователя или пароль' 
                });
            }

            const token = jwt.sign(
                { id: user.id, username: user.username, role: user.role },
                process.env.JWT_SECRET || 'your-secret-key',
                { expiresIn: '24h' }
            );

            res.json({
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    full_name: user.full_name,
                    role: user.role
                },
                token
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ 
                error: 'Ошибка сервера: ' + error.message 
            });
        }
    }

    async getProfile(req, res) {
        try {
            const user = await User.findById(req.user.id);
            res.json(user);
        } catch (error) {
            console.error('Profile error:', error);
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new AuthController();