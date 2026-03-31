const favouriteService = require('../services/favourite.service');
const { successResponse } = require('../utils/response');

class FavouriteController {
  /**
   * GET /api/favourites
   * Get all favourited properties for logged-in user
   */
  async getUserFavourites(req, res, next) {
    try {
      const favourites = await favouriteService.getUserFavourites(req.user.userId);
      return successResponse(res, favourites, 'Favourites retrieved');
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/favourites/:propertyId
   * Add property to favourites
   */
  async addFavourite(req, res, next) {
    try {
      const propertyId = parseInt(req.params.propertyId);
      const favourite = await favouriteService.addFavourite(req.user.userId, propertyId);
      return successResponse(res, favourite, 'Added to favourites', 201);
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/favourites/:propertyId
   * Remove property from favourites
   */
  async removeFavourite(req, res, next) {
    try {
      const propertyId = parseInt(req.params.propertyId);
      await favouriteService.removeFavourite(req.user.userId, propertyId);
      return successResponse(res, null, 'Removed from favourites');
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/favourites/:propertyId/toggle
   * Toggle favourite status (add if not favourited, remove if favourited)
   */
  async toggleFavourite(req, res, next) {
    try {
      const propertyId = parseInt(req.params.propertyId);
      const result = await favouriteService.toggleFavourite(req.user.userId, propertyId);
      return successResponse(res, result, 'Favourite toggled');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new FavouriteController();
