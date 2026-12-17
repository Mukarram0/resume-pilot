
const mongoose = require("mongoose");

// Shared schema for technical and behavioral questions
const questionSchema = new mongoose.Schema(
    {
        question: {
            type: String,
            required: [true, "Question is required."],
            trim: true
        },

        intent: {
            type: String,
            required: [true, "Intent is required."],
            trim: true
        },

        answer: {
            type: String,
            required: [true, "Answer is required."],
            trim: true
        }
    },
    {
        _id: false
    }
);

// Skill gap schema
const skillGapSchema = new mongoose.Schema(
    {
        skill: {
            type: String,
            required: [true, "Skill is required."],
            trim: true
        },

        severity: {
            type: String,
            enum: ["low", "medium", "high"],
            required: [true, "Severity is required."]
        }
    },
    {
        _id: false
    }
);

// Interview preparation plan schema
const preparationPlanSchema = new mongoose.Schema(
    {
        day: {
            type: Number,
            required: [true, "Day is required."],
            min: [1, "Day must be at least 1."],
            validate: {
                validator: Number.isInteger,
                message: "Day must be an integer."
            }
        },

        focus: {
            type: String,
            required: [true, "Focus is required."],
            trim: true
        },

        task: [
            {
                type: String,
                required: [true, "Task is required."],
                trim: true
            }
        ]
    },
    {
        _id: false
    }
);

// Main interview report schema
const interviewReportSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "users",
            required: [true, "Report owner is required."]
        },

        title: {
            type: String,
            required: [true, "Title is required."],
            trim: true
        },

        jobDescription: {
            type: String,
            required: [true, "Job description is required."],
            trim: true,
            maxlength: 12000
        },

        resumeText: {
            type: String,
            required: [true, "Resume text is required."],
            trim: true,
            maxlength: 20000
        },

        selfDescription: {
            type: String,
            trim: true,
            maxlength: 6000,
            default: ""
        },

        matchScore: {
            type: Number,
            required: [true, "Match score is required."],
            min: 0,
            max: 100,
            validate: {
                validator: Number.isInteger,
                message: "Match score must be an integer."
            }
        },

        technicalQuestion: {
            type: [questionSchema],
            default: []
        },

        behavioralQuestion: {
            type: [questionSchema],
            default: []
        },

        skillGap: {
            type: [skillGapSchema],
            default: []
        },

        preparationPlan: {
            type: [preparationPlanSchema],
            default: []
        }
    },
    {
        timestamps: true
    }
);

// Optimise user-specific report history queries
interviewReportSchema.index({
    user: 1,
    createdAt: -1
});

const interviewReportModel = mongoose.model(
    "interviewReport",
    interviewReportSchema
);

module.exports = interviewReportModel;
