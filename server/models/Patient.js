const db = require('./db');

class Patient {
    static async create(patientData) {
        const { first_name, last_name, middle_name, birth_date, passport_number, phone, email, address, medical_history } = patientData;
        
        const query = `
            INSERT INTO patients (first_name, last_name, middle_name, birth_date, passport_number, phone, email, address, medical_history)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *
        `;
        const values = [first_name, last_name, middle_name, birth_date, passport_number, phone, email, address, medical_history];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    static async findAll() {
        const query = 'SELECT * FROM patients ORDER BY id DESC';
        const result = await db.query(query);
        return result.rows;
    }

    static async findById(id) {
        const query = 'SELECT * FROM patients WHERE id = $1';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    static async update(id, patientData) {
        const { first_name, last_name, middle_name, birth_date, passport_number, phone, email, address, medical_history } = patientData;
        
        const query = `
            UPDATE patients 
            SET first_name = $1, last_name = $2, middle_name = $3, birth_date = $4, 
                passport_number = $5, phone = $6, email = $7, address = $8, medical_history = $9
            WHERE id = $10 RETURNING *
        `;
        const values = [first_name, last_name, middle_name, birth_date, passport_number, phone, email, address, medical_history, id];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    static async delete(id) {
        const query = 'DELETE FROM patients WHERE id = $1';
        await db.query(query, [id]);
        return true;
    }

    static async search(searchTerm) {
        const query = `
            SELECT * FROM patients 
            WHERE first_name ILIKE $1 OR last_name ILIKE $1 OR passport_number ILIKE $1 OR phone ILIKE $1
            ORDER BY id DESC
        `;
        const result = await db.query(query, [`%${searchTerm}%`]);
        return result.rows;
    }
}

module.exports = Patient;