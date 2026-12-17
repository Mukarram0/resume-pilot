
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: [true, "Username is required."],
            unique: true,
            trim: true,
            minlength: [3, "Username is too short."],
            maxlength: [30, "Username is too long."]
        },

        email: {
            type: String,
            required: [true, "Email is required."],
            unique: true,
            trim: true
        },

        password: {
            type: String,
            required: [true, "Password is required."],
            select: false
        }
    },
    {
        timestamps: true,

        toJSON: {
            transform: function (doc, ret) {
                delete ret.password;
                return ret;
            }
        }
    }
);

const userModel = mongoose.model("users", userSchema);

module.exports = userModel;
