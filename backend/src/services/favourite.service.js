const prisma = require('../config/prisma');
const { NotFoundError, ConflictError } = require('../utils/errors');

class FavouriteService {
  /**
   * Get all favourited properties for a user
   */
  async getUserFavourites(userId) {
    const favourites = await prisma.favourite.findMany({
      where: { userId },
      include: {
        property: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Return only property data
    return favourites.map((fav) => ({
      id: fav.property.id,
      title: fav.property.title,
      location: fav.property.location,
      price: fav.property.price,
      imageUrl: fav.property.imageUrl,
    }));
  }

  /**
   * Add property to favourites
   */
  async addFavourite(userId, propertyId) {
    // Check if property exists
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      throw new NotFoundError('Property not found');
    }

    // Check if already favourited
    const existingFavourite = await prisma.favourite.findFirst({
      where: {
        userId,
        propertyId,
      },
    });

    if (existingFavourite) {
      throw new ConflictError('Already in favourites');
    }

    // Create favourite
    const favourite = await prisma.favourite.create({
      data: {
        userId,
        propertyId,
      },
      include: {
        property: true,
      },
    });

    return favourite;
  }

  /**
   * Remove property from favourites
   */
  async removeFavourite(userId, propertyId) {
    // Find the favourite
    const favourite = await prisma.favourite.findFirst({
      where: {
        userId,
        propertyId,
      },
    });

    if (!favourite) {
      throw new NotFoundError('Favourite not found');
    }

    // Delete the favourite
    await prisma.favourite.delete({
      where: { id: favourite.id },
    });

    return { message: 'Removed from favourites' };
  }

  /**
   * Check if property is favourited by user
   */
  async isFavourited(userId, propertyId) {
    const favourite = await prisma.favourite.findFirst({
      where: {
        userId,
        propertyId,
      },
    });

    return !!favourite;
  }

  /**
   * Toggle favourite status
   */
  async toggleFavourite(userId, propertyId) {
    const isFavourited = await this.isFavourited(userId, propertyId);

    if (isFavourited) {
      return await this.removeFavourite(userId, propertyId);
    } else {
      return await this.addFavourite(userId, propertyId);
    }
  }
}

module.exports = new FavouriteService();
