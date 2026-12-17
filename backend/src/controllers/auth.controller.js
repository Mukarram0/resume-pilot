const userModel = require("../models/user.model");
const blacklistTokenModel = require("../models/blacklist.model");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { randomUUID, createHash } = require("node:crypto");

const {
    registerSchema,
    loginSchema
} = require("../validators/auth.validator");

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
};

function setAuthCookie(res, user) {

    const token = jwt.sign(
        {
            id: user._id,
            username: user.username
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "1d",
            algorithm: "HS256",
            jwtid: randomUUID()
        }
    );

    res.cookie("token", token, {
        ...cookieOptions,
        maxAge: 24 * 60 * 60 * 1000
    });
}

function getUserDetails(user) {
    return {
        id: user._id,
        username: user.username,
        email: user.email
    };
}


// Register user
async function registerUserController(req, res) {

    const result = registerSchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            message: result.error.issues[0].message
        });
    }

    const { username, email, password } = result.data;

    const existingUser = await userModel.findOne({
        $or: [{ username }, { email }]
    });

    if (existingUser) {
        return res.status(409).json({
            message: "Username or email already exists."
        });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({
        username,
        email,
        password: hashedPassword
    });

    setAuthCookie(res, user);

    return res.status(201).json({
        message: "User registered successfully.",
        user: getUserDetails(user)
    });
}


// Login user
async function loginUserController(req, res) {

    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            message: "Invalid email or password."
        });
    }

    const { email, password } = result.data;

    const user = await userModel.findOne({ email })
        .select("+password");

    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({
            message: "Invalid email or password."
        });
    }

    setAuthCookie(res, user);

    return res.status(200).json({
        message: "User logged in successfully.",
        user: getUserDetails(user)
    });
}


// Logout user
async function logoutUserController(req, res) {

    const token = req.cookies?.token;

    if (token && typeof token === "string") {

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured.");
        }

        let decoded;

        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET, {
                algorithms: ["HS256"]
            });
        } catch (error) {
            if (!["JsonWebTokenError", "TokenExpiredError", "NotBeforeError"].includes(error.name)) {
                throw error;
            }
        }

        if (decoded) {
            const tokenHash = createHash("sha256")
                .update(token)
                .digest("hex");

            await blacklistTokenModel.updateOne(
                { token: tokenHash },
                { $setOnInsert: { token: tokenHash } },
                { upsert: true }
            );
        }
    }

    res.clearCookie("token", cookieOptions);

    return res.status(200).json({
        message: "User logged out successfully."
    });
}


// Get current user
async function getMeController(req, res) {

    const user = await userModel.findById(req.user.id);

    if (!user) {
        res.clearCookie("token", cookieOptions);

        return res.status(401).json({
            message: "User session is no longer valid."
        });
    }

    return res.status(200).json({
        message: "User details fetched successfully.",
        user: getUserDetails(user)
    });
}

module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController
};