const multer = require("multer");

function errorHandler(err, req, res, next) {

    if (res.headersSent) {
        return next(err);
    }

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Invalid JSON request."
        });
    }

    if (err.type === "entity.too.large") {
        return res.status(413).json({
            message: "Request body is too large."
        });
    }

    // File upload errors
    if (err instanceof multer.MulterError) {

        switch (err.code) {

            case "LIMIT_FILE_SIZE":
                return res.status(413).json({
                    message: "Resume file must not exceed 3 MB."
                });

            case "LIMIT_FIELD_VALUE":
                return res.status(413).json({
                    message: "Input field exceeds the allowed size."
                });

            case "LIMIT_UNEXPECTED_FILE":
                return res.status(400).json({
                    message: "Unexpected file field."
                });

            default:
                return res.status(400).json({
                    message: "Invalid file upload request."
                });
        }
    }

    if (err.code === "INVALID_FILE_TYPE") {
        return res.status(400).json({
            message: "Only PDF files are allowed."
        });
    }

    // Database errors
    if (err.code === 11000) {
        return res.status(409).json({
            message: "A record with these details already exists."
        });
    }

    if (["CastError", "ValidationError"].includes(err.name)) {
        return res.status(400).json({
            message: "Invalid data provided."
        });
    }

    // Unexpected server errors
    console.error("Server error:", err.name, err.code);

    return res.status(500).json({
        message: "Something went wrong. Please try again later."
    });
}

module.exports = errorHandler;