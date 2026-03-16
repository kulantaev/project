const db = require('./db');

class Service {
    static async create(serviceData) {
        const { service_name, description, price, duration_minutes, category } = serviceData;
        
        const query = `
            INSERT INTO services (service_name, description, price, duration_minutes, category)
            VALUES ($1, $2, $3, $4, $5) RETURNING *
        `;
        const values = [service_name, description, price, duration_minutes, category];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    static async findAll() {
        const query = 'SELECT * FROM services WHERE is_active = true ORDER BY category, service_name';
        const result = await db.query(query);
        return result.rows;
    }

    static async findById(id) {
        const query = 'SELECT * FROM services WHERE id = $1';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    static async update(id, serviceData) {
        const { service_name, description, price, duration_minutes, category, is_active } = serviceData;
        
        const query = `
            UPDATE services 
            SET service_name = $1, description = $2, price = $3, 
                duration_minutes = $4, category = $5, is_active = $6
            WHERE id = $7 RETURNING *
        `;
        const values = [service_name, description, price, duration_minutes, category, is_active, id];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    static async delete(id) {
        const query = 'UPDATE services SET is_active = false WHERE id = $1';
        await db.query(query, [id]);
        return true;
    }

    static async getCategories() {
        const query = 'SELECT DISTINCT category FROM services WHERE category IS NOT NULL ORDER BY category';
        const result = await db.query(query);
        return result.rows.map(row => row.category);
    }
}

module.exports = Service;