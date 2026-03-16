const Room = require('../models/Room');

class RoomsController {
    async getAll(req, res) {
        try {
            const rooms = await Room.findAll();
            res.json(rooms);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getOne(req, res) {
        try {
            const room = await Room.findById(req.params.id);
            if (!room) {
                return res.status(404).json({ error: 'Номер не найден' });
            }
            res.json(room);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async create(req, res) {
        try {
            const room = await Room.create(req.body);
            res.status(201).json(room);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async update(req, res) {
        try {
            const room = await Room.update(req.params.id, req.body);
            if (!room) {
                return res.status(404).json({ error: 'Номер не найден' });
            }
            res.json(room);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async delete(req, res) {
        try {
            await Room.delete(req.params.id);
            res.json({ message: 'Номер удален' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getAvailable(req, res) {
        try {
            const { checkIn, checkOut } = req.query;
            const rooms = await Room.findAvailable(checkIn, checkOut);
            res.json(rooms);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getStats(req, res) {
        try {
            const stats = await Room.getStats();
            res.json(stats);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new RoomsController();