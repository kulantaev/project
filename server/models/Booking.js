const db = require('./db');

class Booking {
    static async create(bookingData) {
        const { patient_id, room_id, check_in_date, check_out_date, total_price, notes } = bookingData;
        
        const query = `
            INSERT INTO bookings (patient_id, room_id, check_in_date, check_out_date, total_price, notes)
            VALUES ($1, $2, $3, $4, $5, $6) RETURNING *
        `;
        const values = [patient_id, room_id, check_in_date, check_out_date, total_price, notes];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    static async findAll() {
        const query = `
            SELECT b.*, 
                   p.first_name, p.last_name, p.middle_name,
                   r.room_number, r.room_type
            FROM bookings b
            JOIN patients p ON b.patient_id = p.id
            JOIN rooms r ON b.room_id = r.id
            ORDER BY b.check_in_date DESC
        `;
        const result = await db.query(query);
        return result.rows;
    }

    static async findById(id) {
        const query = `
            SELECT b.*, 
                   p.first_name, p.last_name, p.middle_name, p.phone,
                   r.room_number, r.room_type, r.price_per_day
            FROM bookings b
            JOIN patients p ON b.patient_id = p.id
            JOIN rooms r ON b.room_id = r.id
            WHERE b.id = $1
        `;
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    static async update(id, bookingData) {
        const { check_in_date, check_out_date, status, notes } = bookingData;
        
        const query = `
            UPDATE bookings 
            SET check_in_date = $1, check_out_date = $2, status = $3, notes = $4
            WHERE id = $5 RETURNING *
        `;
        const values = [check_in_date, check_out_date, status, notes, id];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    static async delete(id) {
        const query = 'DELETE FROM bookings WHERE id = $1';
        await db.query(query, [id]);
        return true;
    }

    static async addService(bookingId, serviceId, serviceDate, quantity, price) {
        const query = `
            INSERT INTO booking_services (booking_id, service_id, service_date, quantity, price)
            VALUES ($1, $2, $3, $4, $5) RETURNING *
        `;
        const values = [bookingId, serviceId, serviceDate, quantity, price];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    static async getServices(bookingId) {
        const query = `
            SELECT bs.*, s.service_name, s.category
            FROM booking_services bs
            JOIN services s ON bs.service_id = s.id
            WHERE bs.booking_id = $1
            ORDER BY bs.service_date
        `;
        const result = await db.query(query, [bookingId]);
        return result.rows;
    }

    static async getStats() {
        const query = `
            SELECT 
                COUNT(*) as total_bookings,
                COUNT(CASE WHEN status = 'active' THEN 1 END) as active_bookings,
                SUM(total_price) as total_revenue
            FROM bookings
            WHERE status != 'cancelled'
        `;
        const result = await db.query(query);
        return result.rows[0];
    }
}

module.exports = Booking;