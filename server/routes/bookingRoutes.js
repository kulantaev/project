const express = require('express');
const router = express.Router();
const bookingsController = require('../controllers/bookingsController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', bookingsController.getAll);
router.get('/stats', bookingsController.getStats);
router.get('/:id', bookingsController.getOne);
router.get('/:id/services', bookingsController.getServices);
router.post('/', bookingsController.create);
router.post('/:id/services', bookingsController.addService);
router.put('/:id', bookingsController.update);
router.delete('/:id', bookingsController.delete);

module.exports = router;