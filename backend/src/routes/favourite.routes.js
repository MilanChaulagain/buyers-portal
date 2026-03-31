const express = require('express');
const favouriteController = require('../controllers/favourite.controller');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

// All favourite routes require authentication
router.use(authMiddleware);

router.get('/', favouriteController.getUserFavourites.bind(favouriteController));
router.post('/:propertyId', favouriteController.addFavourite.bind(favouriteController));
router.delete('/:propertyId', favouriteController.removeFavourite.bind(favouriteController));
router.post('/:propertyId/toggle', favouriteController.toggleFavourite.bind(favouriteController));

module.exports = router;
