
const multer = require("multer");
const path = require("node:path");

const MAX_FILE_SIZE = 3 * 1024 * 1024;
const MAX_FIELD_SIZE = 32 * 1024;

// Validate the uploaded file type
function fileFilter(req, file, callback) {

    const extension = path
        .extname(file.originalname)
        .toLowerCase();

    const isPdf = file.mimetype === "application/pdf";

    if (!isPdf || extension !== ".pdf") {

        const error = new Error("Only PDF files are allowed.");

        error.code = "INVALID_FILE_TYPE";

        return callback(error);
    }

    callback(null, true);
}

// Configure Multer
const upload = multer({

    storage: multer.memoryStorage(),

    fileFilter,

    limits: {
        fileSize: MAX_FILE_SIZE,
        fieldSize: MAX_FIELD_SIZE,
        fieldNameSize: 100,
        files: 1,
        fields: 2
    }
});

module.exports = upload;
