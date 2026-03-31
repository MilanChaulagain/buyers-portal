const propertyService = require('../services/property.service');
const { successResponse } = require('../utils/response');

class PropertyController {
  /**
   * GET /api/properties
   * Get all properties with favourite flags for logged-in user
   */
  async getAllProperties(req, res, next) {
    try {
      const properties = await propertyService.getAllProperties(req.user.userId);
      return successResponse(res, properties, 'Properties retrieved');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/properties/:id
   * Get single property by ID
   */
  async getPropertyById(req, res, next) {
    try {
      const propertyId = parseInt(req.params.id);
      const property = await propertyService.getPropertyById(propertyId, req.user.userId);
      return successResponse(res, property, 'Property retrieved');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PropertyController();
