const { rateLimit } = require("express-rate-limit");


/**
 * @description Limit repeated login and registration
 * requests from the same IP address.
 */
const authLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 20,

    standardHeaders: "draft-8",

    legacyHeaders: false,

    message: {
        message: "Too many authentication requests. Please try again later."
    }

});


/**
 * @description Limit AI generation requests per authenticated user.
 * Must be used after the authentication middleware.
 */
const aiLimiter = rateLimit({

    windowMs: 10 * 60 * 1000,

    limit: 6,

    standardHeaders: "draft-8",

    legacyHeaders: false,

    keyGenerator: (req) => req.user.id,

    message: {
        message: "AI generation limit reached. Please try again later."
    }

});


module.exports = {
    authLimiter,
    aiLimiter
};