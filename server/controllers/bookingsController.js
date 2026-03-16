const Booking = require('../models/Booking');

class BookingsController {
    async getAll(req, res) {
        try {
            const bookings = await Booking.findAll();
            res.json(bookings);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getOne(req, res) {
        try {
            const booking = await Booking.findById(req.params.id);
            if (!booking) {
                return res.status(404).json({ error: 'Бронирование не найдено' });
            }
            res.json(booking);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async create(req, res) {
        try {
            const booking = await Booking.create(req.body);
            res.status(201).json(booking);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async update(req, res) {
        try {
            const booking = await Booking.update(req.params.id, req.body);
            if (!booking) {
                return res.status(404).json({ error: 'Бронирование не найдено' });
            }
            res.json(booking);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async delete(req, res) {
        try {
            await Booking.delete(req.params.id);
            res.json({ message: 'Бронирование удалено' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async addService(req, res) {
        try {
            const { serviceId, serviceDate, quantity, price } = req.body;
            const bookingService = await Booking.addService(req.params.id, serviceId, serviceDate, quantity, price);
            res.status(201).json(bookingService);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getServices(req, res) {
        try {
            const services = await Booking.getServices(req.params.id);
            res.json(services);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getStats(req, res) {
        try {
            const stats = await Booking.getStats();
            res.json(stats);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new BookingsController();