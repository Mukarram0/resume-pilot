const jwt = require("jsonwebtoken");
const { createHash } = require("node:crypto");

const userModel = require("../models/user.model");
const blacklistTokenModel = require("../models/blacklist.model");

async function authUser(req, res, next) {

    const token = req.cookies?.token;

    if (!token || typeof token !== "string") {
        return res.status(401).json({
            message: "User is not logged in."
        });
    }

    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured.");
    }

    let decoded;

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"]
        });
    } catch (error) {
        if (["JsonWebTokenError", "TokenExpiredError", "NotBeforeError"].includes(error.name)) {
            return res.status(401).json({
                message: "Invalid or expired session. Please log in again."
            });
        }

        throw error;
    }

    if (
        typeof decoded?.id !== "string" ||
        !/^[a-fA-F0-9]{24}$/.test(decoded.id) ||
        !Number.isFinite(decoded.exp)
    ) {
        return res.status(401).json({
            message: "Invalid authentication token."
        });
    }

    const tokenHash = createHash("sha256")
        .update(token)
        .digest("hex");

    const isBlacklisted = await blacklistTokenModel.exists({
        token: { $in: [tokenHash, token] }
    });

    if (isBlacklisted) {
        return res.status(401).json({
            message: "Session is no longer valid."
        });
    }

    const user = await userModel.findById(decoded.id)
        .select("_id username");

    if (!user) {
        return res.status(401).json({
            message: "User not found."
        });
    }

    req.user = {
        id: user._id.toString(),
        username: user.username
    };

    next();
}

module.exports = { authUser };