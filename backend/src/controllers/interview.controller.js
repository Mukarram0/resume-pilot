const { PDFParse } = require("pdf-parse");

const {
    generateInterviewReport,
    generateTailoredResume
} = require("../services/ai.service");

const { generateResumePdf } = require("../services/pdf.service");

const interviewReportModel = require("../models/interviewReport.model");

const {
    generateInterviewSchema,
    interviewIdSchema
} = require("../validators/interview.validator");


/**
 * @description Generate and save a personalised interview report.
 */
async function generateInterviewReportController(req, res) {

    if (!req.file) {
        return res.status(400).json({
            message: "Please upload a resume."
        });
    }

    const result = generateInterviewSchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            message: result.error.issues[0].message
        });
    }

    const {
        jobDescription,
        selfDescription
    } = result.data;


    // Validate the PDF signature
    if (req.file.buffer.subarray(0, 5).toString() !== "%PDF-") {

        return res.status(400).json({
            message: "Please upload a valid PDF."
        });
    }

    const parser = new PDFParse({
        data: req.file.buffer
    });

    let resumeContent;

    try {

        resumeContent = await parser.getText({
            first: 10
        });

    } catch (error) {

        if (error.name === "PasswordException") {

            return res.status(400).json({
                message: "Please upload a PDF without password protection."
            });
        }

        if (
            ["InvalidPDFException", "FormatError"].includes(error.name)
        ) {

            return res.status(400).json({
                message: "Unable to read the PDF."
            });
        }

        throw error;

    } finally {

        await parser.destroy();
    }


    // Validate resume length
    if (resumeContent.total > 10) {

        return res.status(400).json({
            message: "Resume must not exceed 10 pages."
        });
    }

    const resumeText = resumeContent.pages
        .map(page => page.text)
        .join("\n")
        .trim();

    if (!resumeText || resumeText.length > 20000) {

        return res.status(400).json({
            message: "Resume is empty or contains too much text."
        });
    }


    // Generate the AI interview report
    const report = await generateInterviewReport({
        resume: resumeText,
        jobDescription,
        selfDescription
    });


    // Save the report with its owner
    const interviewReport = await interviewReportModel.create({

        ...report,

        user: req.user.id,

        jobDescription,
        selfDescription,
        resumeText

    });

    return res.status(201).json({
        message: "Interview report generated successfully.",
        interviewReport
    });
}


/**
 * @description Fetch a specific interview report
 * belonging to the authenticated user.
 */
async function getInterviewReportByIdController(req, res) {

    const result = interviewIdSchema.safeParse(req.params);

    if (!result.success) {

        return res.status(400).json({
            message: "Invalid interview report ID."
        });
    }

    const interviewReport = await interviewReportModel.findOne({

        _id: result.data.interviewId,

        user: req.user.id

    }).select("-__v");

    if (!interviewReport) {

        return res.status(404).json({
            message: "Interview report not found."
        });
    }

    return res.status(200).json({
        message: "Interview report fetched successfully.",
        interviewReport
    });
}


/**
 * @description Fetch all interview reports
 * belonging to the authenticated user.
 */
async function getAllInterviewReportByIdController(req, res) {

    const interviewReport = await interviewReportModel

        .find({
            user: req.user.id
        })

        .sort({
            createdAt: -1
        })

        .select("_id title matchScore createdAt updatedAt");

    return res.status(200).json({
        message: "Interview reports fetched successfully.",
        interviewReport
    });
}


/**
 * @description Generate a tailored resume PDF
 * using an existing interview report.
 */
async function generateResumePdfController(req, res) {

    const result = interviewIdSchema.safeParse(req.params);

    if (!result.success) {

        return res.status(400).json({
            message: "Invalid interview report ID."
        });
    }

    const interviewReport = await interviewReportModel.findOne({

        _id: result.data.interviewId,

        user: req.user.id

    }).select("resumeText jobDescription selfDescription");

    if (!interviewReport) {

        return res.status(404).json({
            message: "Interview report not found."
        });
    }


    // Generate tailored resume content
    const tailoredResume = await generateTailoredResume({

        resume: interviewReport.resumeText,

        jobDescription: interviewReport.jobDescription,

        selfDescription: interviewReport.selfDescription || ""

    });


    // Convert AI-generated content into a PDF
    const pdfBuffer = await generateResumePdf(tailoredResume);

    res.set({

        "Content-Type": "application/pdf",

        "Content-Disposition":
            `attachment; filename="resume-${interviewReport._id}.pdf"`,

        "Cache-Control": "no-store"

    });

    return res.status(200).send(pdfBuffer);
}


/**
 * @description Delete an interview report belonging
 * to the authenticated user.
 */
async function deleteInterviewReportController(req, res) {

    const result = interviewIdSchema.safeParse(req.params);

    if (!result.success) {

        return res.status(400).json({
            message: "Invalid interview report ID."
        });
    }


    // Delete only when both the report ID and owner match
    const interviewReport = await interviewReportModel.findOneAndDelete({

        _id: result.data.interviewId,

        user: req.user.id

    });

    if (!interviewReport) {

        return res.status(404).json({
            message: "Interview report not found."
        });
    }

    return res.status(200).json({
        message: "Interview report deleted successfully."
    });
}


module.exports = {

    generateInterviewReportController,

    getInterviewReportByIdController,

    getAllInterviewReportByIdController,

    generateResumePdfController,

    deleteInterviewReportController

};