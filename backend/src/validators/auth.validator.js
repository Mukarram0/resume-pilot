
const { z } = require("zod");

// Validate registration details
const registerSchema = z.object({

    username: z.string()
        .trim()
        .min(3, "Username must contain at least 3 characters.")
        .max(30, "Username must not exceed 30 characters."),

    email: z.string()
        .trim()
        .pipe(z.email("Please provide a valid email address.")),

    password: z.string()
        .min(8, "Password must contain at least 8 characters.")
        .refine(
            (password) => Buffer.byteLength(password, "utf8") <= 72,
            "Password must not exceed 72 bytes."
        )
});

// Validate login details
const loginSchema = z.object({

    email: z.string()
        .trim()
        .pipe(z.email("Please provide a valid email address.")),

    password: z.string()
        .min(1, "Password is required.")
});

module.exports = {
    registerSchema,
    loginSchema
};
