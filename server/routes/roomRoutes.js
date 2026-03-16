const express = require('express');
const router = express.Router();
const roomsController = require('../controllers/roomsController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', roomsController.getAll);
router.get('/available', roomsController.getAvailable);
router.get('/stats', roomsController.getStats);
router.get('/:id', roomsController.getOne);
router.post('/', roomsController.create);
router.put('/:id', roomsController.update);
router.delete('/:id', roomsController.delete);

module.exports = router;