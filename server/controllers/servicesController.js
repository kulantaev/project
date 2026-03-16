const Service = require('../models/Service');

class ServicesController {
    async getAll(req, res) {
        try {
            const services = await Service.findAll();
            res.json(services);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getOne(req, res) {
        try {
            const service = await Service.findById(req.params.id);
            if (!service) {
                return res.status(404).json({ error: 'Услуга не найдена' });
            }
            res.json(service);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async create(req, res) {
        try {
            const service = await Service.create(req.body);
            res.status(201).json(service);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async update(req, res) {
        try {
            const service = await Service.update(req.params.id, req.body);
            if (!service) {
                return res.status(404).json({ error: 'Услуга не найдена' });
            }
            res.json(service);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async delete(req, res) {
        try {
            await Service.delete(req.params.id);
            res.json({ message: 'Услуга удалена' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getCategories(req, res) {
        try {
            const categories = await Service.getCategories();
            res.json(categories);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new ServicesController();