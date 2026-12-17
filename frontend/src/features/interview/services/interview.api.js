import api from "../../../config/api";


/**
 * @description Generate a personalised interview report.
 * @param {Object} details - Resume and candidate information.
 */
export const generateInterviewReport = async ({
    jobDescription,
    selfDescription = "",
    resumeFile
}) => {

    const formData = new FormData();

    formData.append("jobDescription", jobDescription);
    formData.append("selfDescription", selfDescription);
    formData.append("resume", resumeFile);

    const response = await api.post(
        "/api/interview/",
        formData,
        {
            timeout: 120000
        }
    );

    return response.data;
};


/**
 * @description Fetch a specific interview report by ID.
 * @param {string} interviewId - Interview report ID.
 * @param {AbortSignal} signal - Optional request cancellation signal.
 */
export const getInterviewReportById = async (
    interviewId,
    signal
) => {

    const response = await api.get(
        `/api/interview/report/${interviewId}`,
        { signal }
    );

    return response.data;
};


/**
 * @description Fetch all interview reports belonging
 *              to the authenticated user.
 */
export const getAllInterviewReport = async () => {

    const response = await api.get(
        "/api/interview/"
    );

    return response.data;
};


/**
 * @description Generate a tailored resume PDF from an existing report.
 * @param {string} interviewId - Interview report ID.
 * @returns {Promise<Blob>} Generated PDF file data.
 */
export const generateResumePdf = async (interviewId) => {

    const response = await api.post(
        `/api/interview/resume/pdf/${interviewId}`,
        null,
        {
            responseType: "blob",
            timeout: 120000
        }
    );

    return response.data;
};


/**
 * @description Delete an interview report belonging
 *              to the authenticated user.
 * @param {string} interviewId - Interview report ID.
 */
export const deleteInterviewReport = async (interviewId) => {

    const response = await api.delete(
        `/api/interview/report/${interviewId}`
    );

    return response.data;
};