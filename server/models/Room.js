const db = require('./db');

class Room {
    static async create(roomData) {
        const { room_number, room_type, capacity, price_per_day, description } = roomData;
        
        const query = `
            INSERT INTO rooms (room_number, room_type, capacity, price_per_day, description)
            VALUES ($1, $2, $3, $4, $5) RETURNING *
        `;
        const values = [room_number, room_type, capacity, price_per_day, description];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    static async findAll() {
        const query = 'SELECT * FROM rooms ORDER BY room_number';
        const result = await db.query(query);
        return result.rows;
    }

    static async findAvailable(checkIn, checkOut) {
        const query = `
            SELECT r.* FROM rooms r
            WHERE NOT EXISTS (
                SELECT 1 FROM bookings b
                WHERE b.room_id = r.id
                AND b.status = 'active'
                AND (b.check_in_date, b.check_out_date) OVERLAPS ($1::date, $2::date)
            )
            ORDER BY r.room_number
        `;
        const result = await db.query(query, [checkIn, checkOut]);
        return result.rows;
    }

    static async findById(id) {
        const query = 'SELECT * FROM rooms WHERE id = $1';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    static async update(id, roomData) {
        const { room_number, room_type, capacity, price_per_day, description, is_available } = roomData;
        
        const query = `
            UPDATE rooms 
            SET room_number = $1, room_type = $2, capacity = $3, price_per_day = $4, 
                description = $5, is_available = $6
            WHERE id = $7 RETURNING *
        `;
        const values = [room_number, room_type, capacity, price_per_day, description, is_available, id];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    static async delete(id) {
        const query = 'DELETE FROM rooms WHERE id = $1';
        await db.query(query, [id]);
        return true;
    }

    static async getStats() {
        const query = `
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN is_available THEN 1 ELSE 0 END) as available,
                AVG(price_per_day) as avg_price
            FROM rooms
        `;
        const result = await db.query(query);
        return result.rows[0];
    }
}

module.exports = Room;