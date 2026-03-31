const express = require('express');
const propertyController = require('../controllers/property.controller');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

// All property routes require authentication
router.use(authMiddleware);

router.get('/', propertyController.getAllProperties.bind(propertyController));
router.get('/:id', propertyController.getPropertyById.bind(propertyController));

module.exports = router;
