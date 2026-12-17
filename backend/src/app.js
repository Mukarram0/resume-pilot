const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const path = require("node:path");

const errorHandler = require("./middlewares/error.middleware");

const authRouter = require("./routes/auth.route");
const interviewRouter = require("./routes/interview.routes");

const app = express();

const isProduction = process.env.NODE_ENV === "production";


// Hide unnecessary framework information
app.disable("x-powered-by");


// Configure trusted reverse proxies for deployment
const proxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);

if (!Number.isSafeInteger(proxyHops) || proxyHops < 0) {
    throw new Error("Invalid TRUST_PROXY_HOPS configuration.");
}

app.set("trust proxy", proxyHops);


// Frontend origin configuration
if (isProduction && !process.env.CLIENT_URL) {
    throw new Error("CLIENT_URL is not configured.");
}

const clientOrigin = new URL(
    process.env.CLIENT_URL || "http://localhost:5173"
).origin;


// CORS configuration
app.use(cors({
    origin: clientOrigin,
    credentials: true
}));


// CSRF protection for state-changing requests
app.use((req, res, next) => {

    const safeMethods = ["GET", "HEAD", "OPTIONS"];

    if (safeMethods.includes(req.method)) {
        return next();
    }

    const origin = req.get("Origin");

    if (origin !== clientOrigin) {

        return res.status(403).json({
            message: "Request origin is not allowed."
        });
    }

    next();
});


// Request parsing middleware
app.use(express.json({ limit: "100kb" }));

app.use(cookieParser());


// API routes
app.use("/api/auth", authRouter);

app.use("/api/interview", interviewRouter);


// Handle undefined API routes
app.use("/api", (req, res) => {

    return res.status(404).json({
        message: "API endpoint not found."
    });
});


// Serve the React frontend in production
if (isProduction) {

    const frontendPath = path.resolve(
        __dirname,
        "../../frontend/dist"
    );

    app.use(express.static(frontendPath));


    /**
     * Serve the React application for client-side routes.
     * This allows React Router pages to work after refreshing.
     */
    app.get("/{*splat}", (req, res) => {

        res.sendFile(
            path.join(frontendPath, "index.html")
        );
    });
}


// Handle remaining undefined routes
app.use((req, res) => {

    return res.status(404).json({
        message: "Route not found."
    });
});


// Global error handling middleware
app.use(errorHandler);


module.exports = app;