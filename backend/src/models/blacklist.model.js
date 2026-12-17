const mongoose = require("mongoose");

const blacklistTokenSchema = new mongoose.Schema(
    {
        token: {
            type: String,
            required: [
                true,
                "Token is required for blacklisting."
            ],
            index: true
        }
    },
    {
        timestamps: true
    }
);

// Automatically remove blacklisted tokens after 24 hours
blacklistTokenSchema.index(
    { createdAt: 1 },
    { expireAfterSeconds: 24 * 60 * 60 }
);

const blacklistTokenModel = mongoose.model(
    "blacklistTokens",
    blacklistTokenSchema
);

module.exports = blacklistTokenModel;
