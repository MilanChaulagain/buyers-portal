const prisma = require('../config/prisma');
const { NotFoundError } = require('../utils/errors');

class PropertyService {
  /**
   * Get all properties with favourite flag for specific user
   */
  async getAllProperties(userId) {
    const properties = await prisma.property.findMany({
      include: {
        favourites: {
          where: { userId },
          select: { id: true },
        },
      },
      orderBy: { id: 'asc' },
    });

    // Transform data to include isFavourited flag
    return properties.map((property) => ({
      id: property.id,
      title: property.title,
      location: property.location,
      price: property.price,
      imageUrl: property.imageUrl,
      isFavourited: property.favourites.length > 0,
    }));
  }

  /**
   * Get single property by ID
   */
  async getPropertyById(propertyId, userId = null) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      include: userId
        ? {
            favourites: {
              where: { userId },
              select: { id: true },
            },
          }
        : undefined,
    });

    if (!property) {
      throw new NotFoundError('Property not found');
    }

    return {
      ...property,
      isFavourited: userId ? property.favourites?.length > 0 : false,
    };
  }

  /**
   * Check if property exists
   */
  async propertyExists(propertyId) {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      select: { id: true },
    });

    return !!property;
  }
}

module.exports = new PropertyService();
