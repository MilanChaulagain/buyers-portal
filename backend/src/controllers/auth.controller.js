const authService = require('../services/auth.service');
const { successResponse } = require('../utils/response');

class AuthController {
  /**
   * POST /api/register
   * Register a new user
   */
  async register(req, res, next) {
    try {
      const user = await authService.register(req.body);
      return successResponse(res, user, 'Registration successful', 201);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/login
   * Login user and return JWT token
   */
  async login(req, res, next) {
    try {
      const result = await authService.login(req.body);
      return successResponse(res, result, 'Login successful');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/me
   * Get current user profile
   */
  async getProfile(req, res, next) {
    try {
      const user = await authService.getUserProfile(req.user.userId);
      return successResponse(res, user, 'Profile retrieved');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
