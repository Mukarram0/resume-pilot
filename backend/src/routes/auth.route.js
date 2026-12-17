const express = require("express");

const authMiddleware = require("../middlewares/auth.middleware");
const authController = require("../controllers/auth.controller");
const { authLimiter } = require("../middlewares/rateLimit.middleware");

const authRouter = express.Router();


/**
 * @route POST /api/auth/register
 * @description Register a new user.
 * @access Public
 */
authRouter.post(
    "/register",
    authLimiter,
    authController.registerUserController
);


/**
 * @route POST /api/auth/login
 * @description Authenticate an existing user.
 * @access Public
 */
authRouter.post(
    "/login",
    authLimiter,
    authController.loginUserController
);


/**
 * @route POST /api/auth/logout
 * @description Revoke the token and clear the cookie.
 * @access Public
 */
authRouter.post(
    "/logout",
    authController.logoutUserController
);


/**
 * @route GET /api/auth/get-me
 * @description Fetch authenticated user details.
 * @access Private
 */
authRouter.get(
    "/get-me",
    authMiddleware.authUser,
    authController.getMeController
);


module.exports = authRouter;