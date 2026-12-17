
const { z } = require("zod");

// Validate interview report generation inputs
const generateInterviewSchema = z.object({

    jobDescription: z.string()
        .trim()
        .min(1, "Job description is required.")
        .max(
            12000,
            "Job description must not exceed 12,000 characters."
        ),

    selfDescription: z.string()
        .trim()
        .max(
            6000,
            "Self-description must not exceed 6,000 characters."
        )
        .default("")

}).strict();

// Validate interview report ID
const interviewIdSchema = z.object({

    interviewId: z.string()
        .regex(
            /^[a-fA-F0-9]{24}$/,
            "Invalid interview report ID."
        )

}).strict();

module.exports = {
    generateInterviewSchema,
    interviewIdSchema
};
