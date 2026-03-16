const express = require('express');
const router = express.Router();
const patientsController = require('../controllers/patientsController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', patientsController.getAll);
router.get('/search', patientsController.search);
router.get('/:id', patientsController.getOne);
router.post('/', patientsController.create);
router.put('/:id', patientsController.update);
router.delete('/:id', patientsController.delete);

module.exports = router;