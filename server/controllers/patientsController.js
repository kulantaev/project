const Patient = require('../models/Patient');

class PatientsController {
    async getAll(req, res) {
        try {
            const patients = await Patient.findAll();
            res.json(patients);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getOne(req, res) {
        try {
            const patient = await Patient.findById(req.params.id);
            if (!patient) {
                return res.status(404).json({ error: 'Пациент не найден' });
            }
            res.json(patient);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async create(req, res) {
        try {
            const patient = await Patient.create(req.body);
            res.status(201).json(patient);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async update(req, res) {
        try {
            const patient = await Patient.update(req.params.id, req.body);
            if (!patient) {
                return res.status(404).json({ error: 'Пациент не найден' });
            }
            res.json(patient);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async delete(req, res) {
        try {
            await Patient.delete(req.params.id);
            res.json({ message: 'Пациент удален' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async search(req, res) {
        try {
            const patients = await Patient.search(req.query.q);
            res.json(patients);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new PatientsController();