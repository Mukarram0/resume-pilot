import { useState, useRef } from "react";
import { useNavigate } from "react-router";

import { useInterview } from "../hooks/useInterview";
import { useAuth } from "../../auth/hooks/useAuth";

import ReportHistory from "../components/ReportHistory";

import "../style/home.scss";


const Home = () => {

    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const { loading, generateReport } = useInterview();

    const {
        user,
        handleLogout,
        isSubmitting
    } = useAuth();

    // Interview form state
    const [resume, setResume] = useState(null);
    const [jobDescription, setJobDescription] = useState("");
    const [selfDescription, setSelfDescription] = useState("");
    const [error, setError] = useState("");

    const [logoutError, setLogoutError] = useState("");


    /**
     * Validate and store the selected resume file.
     */
    const handleResumeChange = (event) => {

        const file = event.target.files[0];

        if (!file) return;

        if (
            file.type !== "application/pdf" ||
            !file.name.toLowerCase().endsWith(".pdf")
        ) {
            setError("Please upload a PDF file only.");
            setResume(null);
            event.target.value = "";
            return;
        }

        if (file.size > 3 * 1024 * 1024) {
            setError("File size must not exceed 3 MB.");
            setResume(null);
            event.target.value = "";
            return;
        }

        setResume(file);
        setError("");
    };


    /**
     * Remove the currently selected resume.
     */
    const handleRemoveResume = () => {

        setResume(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };


    /**
     * Generate an interview report and navigate
     * to the interview preparation page.
     */
    const handleGenerateReport = async (event) => {

        event.preventDefault();

        if (loading || isSubmitting) return;

        if (!jobDescription.trim()) {
            setError("Please enter the job description.");
            return;
        }

        if (!resume) {
            setError("Please upload your resume.");
            return;
        }

        setError("");

        try {

            const data = await generateReport({
                jobDescription,
                selfDescription,
                resumeFile: resume
            });

            navigate(`/interview/${data._id}`);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Failed to generate interview report."
            );
        }
    };


    /**
     * Log out the current user.
     */
    const onLogout = async () => {

        if (loading || isSubmitting) return;

        setLogoutError("");

        try {

            await handleLogout();

            navigate("/login", {
                replace: true
            });

        } catch (err) {

            setLogoutError(
                err.response?.data?.message ||
                "Unable to log out. Please try again."
            );
        }
    };


    return (
        <main className="home">

            {/* Navigation */}
            <nav className="home-nav">

                <span className="welcome-text">
                    Welcome, {user?.username || "User"}
                </span>

                <button
                    type="button"
                    className="button logout-button"
                    onClick={onLogout}
                    disabled={isSubmitting || loading}
                >
                    {isSubmitting ? "Logging out..." : "Logout"}
                </button>

            </nav>

            {logoutError && (
                <p className="error-message" role="alert">
                    {logoutError}
                </p>
            )}


            {/* Page heading */}
            <header className="home-heading">

                <h1>ResumePilot</h1>

                <p>Navigate your career with AI.</p>

            </header>


            {/* Interview report generation form */}
            <form
                className="interview-ai-group"
                onSubmit={handleGenerateReport}
            >

                {/* Job description */}
                <div className="left">

                    <label htmlFor="jobDescription">
                        Job Description
                    </label>

                    <textarea
                        id="jobDescription"
                        name="jobDescription"
                        placeholder="Enter the job description here..."
                        value={jobDescription}
                        maxLength={12000}
                        onChange={(event) =>
                            setJobDescription(event.target.value)
                        }
                    />

                </div>

                <div className="right">

                    {/* Resume upload */}
                    <div className="input-group">

                        <p className="highlight">
                            Resume

                            <small>
                                Use resume and self-description
                                together for best results.
                            </small>
                        </p>

                        <label
                            className="file-label"
                            htmlFor="resume"
                        >
                            {resume ? resume.name : "Upload Resume"}

                            <small>
                                PDF files only · Maximum 3 MB
                            </small>
                        </label>

                        <input
                            ref={fileInputRef}
                            hidden
                            type="file"
                            id="resume"
                            accept=".pdf,application/pdf"
                            onChange={handleResumeChange}
                        />

                        {resume && (
                            <button
                                type="button"
                                className="remove-resume"
                                onClick={handleRemoveResume}
                            >
                                Remove Resume
                            </button>
                        )}

                    </div>


                    {/* Self description */}
                    <div className="input-group">

                        <label htmlFor="selfDescription">
                            Self Description
                        </label>

                        <textarea
                            id="selfDescription"
                            name="selfDescription"
                            placeholder="Enter your self-description here..."
                            value={selfDescription}
                            maxLength={6000}
                            onChange={(event) =>
                                setSelfDescription(event.target.value)
                            }
                        />

                    </div>

                    <small>
                        Resume text and descriptions are processed
                        by the AI service and saved with your report.
                    </small>

                    {error && (
                        <p className="error-message" role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="button primary-button"
                        disabled={loading || isSubmitting}
                        aria-busy={loading}
                    >
                        {loading
                            ? "Generating Interview Report..."
                            : "Generate Interview Report"}
                    </button>

                </div>

            </form>


            {/* Previous interview reports */}
            <ReportHistory />

        </main>
    );
};

export default Home;