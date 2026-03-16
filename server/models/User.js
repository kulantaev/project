const db = require('./db');
const bcrypt = require('bcrypt');

class User {
    static async create(userData) {
        const { username, password, email, full_name, role } = userData;
        
        try {
            // Хеширование пароля
            const hashedPassword = await bcrypt.hash(password, 10);
            console.log('Password hashed successfully');
            
            const query = `
                INSERT INTO users (username, password, email, full_name, role)
                VALUES ($1, $2, $3, $4, $5) RETURNING id, username, email, full_name, role, created_at
            `;
            const values = [username, hashedPassword, email, full_name, role || 'admin'];
            
            console.log('Executing insert query');
            const result = await db.query(query, values);
            console.log('User created with ID:', result.rows[0].id);
            
            return result.rows[0];
        } catch (error) {
            console.error('Error in User.create:', error);
            throw error;
        }
    }

    static async findByUsername(username) {
        try {
            const query = 'SELECT * FROM users WHERE username = $1';
            const result = await db.query(query, [username]);
            return result.rows[0];
        } catch (error) {
            console.error('Error in User.findByUsername:', error);
            throw error;
        }
    }

    static async findById(id) {
        try {
            const query = 'SELECT id, username, email, full_name, role, created_at FROM users WHERE id = $1';
            const result = await db.query(query, [id]);
            return result.rows[0];
        } catch (error) {
            console.error('Error in User.findById:', error);
            throw error;
        }
    }

    static async verifyPassword(user, password) {
        try {
            console.log('Verifying password...');
            const isValid = await bcrypt.compare(password, user.password);
            console.log('Password verification result:', isValid);
            return isValid;
        } catch (error) {
            console.error('Error in User.verifyPassword:', error);
            throw error;
        }
    }
}

module.exports = User;