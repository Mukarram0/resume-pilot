const express = require("express");

const authMiddleware = require("../middlewares/auth.middleware");
const interviewController = require("../controllers/interview.controller");
const upload = require("../middlewares/file.middleware");
const { aiLimiter } = require("../middlewares/rateLimit.middleware");

const interviewRouter = express.Router();


/**
 * @route POST /api/interview/
 * @description Generate an interview report using the resume,
 *              job description and self-description.
 * @access Private
 */
interviewRouter.post(
    "/",
    authMiddleware.authUser,
    aiLimiter,
    upload.single("resume"),
    interviewController.generateInterviewReportController
);


/**
 * @route GET /api/interview/report/:interviewId
 * @description Fetch a specific interview report belonging
 *              to the authenticated user.
 * @access Private
 */
interviewRouter.get(
    "/report/:interviewId",
    authMiddleware.authUser,
    interviewController.getInterviewReportByIdController
);


/**
 * @route GET /api/interview/
 * @description Fetch all interview reports belonging
 *              to the authenticated user.
 * @access Private
 */
interviewRouter.get(
    "/",
    authMiddleware.authUser,
    interviewController.getAllInterviewReportByIdController
);


/**
 * @route POST /api/interview/resume/pdf/:interviewId
 * @description Generate and download a tailored resume PDF
 *              using an existing interview report.
 * @access Private
 */
interviewRouter.post(
    "/resume/pdf/:interviewId",
    authMiddleware.authUser,
    aiLimiter,
    interviewController.generateResumePdfController
);


/**
 * @route DELETE /api/interview/report/:interviewId
 * @description Delete an interview report belonging
 *              to the authenticated user.
 * @access Private
 */
interviewRouter.delete(
    "/report/:interviewId",
    authMiddleware.authUser,
    interviewController.deleteInterviewReportController
);


module.exports = interviewRouter;