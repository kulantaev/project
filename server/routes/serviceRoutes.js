const express = require('express');
const router = express.Router();
const servicesController = require('../controllers/servicesController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', servicesController.getAll);
router.get('/categories', servicesController.getCategories);
router.get('/:id', servicesController.getOne);
router.post('/', servicesController.create);
router.put('/:id', servicesController.update);
router.delete('/:id', servicesController.delete);

module.exports = router;