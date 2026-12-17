import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";

import {
    getInterviewReportById,
    generateResumePdf
} from "../services/interview.api";

import "../style/interview.scss";

/**
 * @description Convert Markdown bold formatting into React elements.
 */
const formatAnswer = (text = "") => {

    return text
        .split(/(\*\*[^*\n]+\*\*)/g)
        .map((part, index) => {

            if (index % 2 === 1) {

                return (
                    <strong key={index}>
                        {part.slice(2, -2)}
                    </strong>
                );
            }

            return part;
        });
};

const Interview = () => {

    const { interviewId } = useParams();

    return (
        <InterviewReport
            key={interviewId}
            interviewId={interviewId}
        />
    );
};


const InterviewReport = ({ interviewId }) => {

    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [activeSection, setActiveSection] = useState("technical");

    const [downloading, setDownloading] = useState(false);
    const [downloadError, setDownloadError] = useState("");


    /**
     * Fetch the interview report using the URL ID.
     */
    useEffect(() => {

        const controller = new AbortController();

        async function fetchReport() {

            try {
                const data = await getInterviewReportById(
                    interviewId,
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setReport(data.interviewReport ?? null);
                }

            } catch (err) {

                if (controller.signal.aborted) return;

                setError(
                    err.response?.data?.message ||
                    "Failed to load interview report."
                );

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchReport();

        return () => controller.abort();

    }, [interviewId]);


    /**
     * Generate and download the tailored resume PDF.
     */
    const handleDownloadResume = async () => {

        if (downloading) return;

        setDownloading(true);
        setDownloadError("");

        try {
            const pdf = await generateResumePdf(interviewId);

            const url = URL.createObjectURL(pdf);

            const link = document.createElement("a");

            link.href = url;
            link.download = `resume-${interviewId}.pdf`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            // Release the temporary file URL after starting the download.
            setTimeout(() => URL.revokeObjectURL(url), 1000);

        } catch {
            setDownloadError(
                "Failed to generate resume. Please try again."
            );

        } finally {
            setDownloading(false);
        }
    };


    // Loading and error states
    if (loading || error || !report) {
        return (
            <main className="interview-page">

                <header className="interview-heading">

                    <Link to="/" className="back-link">
                        ← Back to Home
                    </Link>

                    <h1>Interview Preparation</h1>

                    <p role={error ? "alert" : "status"}>
                        {loading
                            ? "Loading interview report..."
                            : error || "Interview report is not available."}
                    </p>

                </header>

            </main>
        );
    }


    const technicalQuestions = report.technicalQuestion ?? [];
    const behavioralQuestions = report.behavioralQuestion ?? [];
    const skillGaps = report.skillGap ?? [];
    const preparationPlan = report.preparationPlan ?? [];

    const matchScore = Number.isFinite(report.matchScore)
        ? Math.min(100, Math.max(0, report.matchScore))
        : null;

    const questions = activeSection === "technical"
        ? technicalQuestions
        : behavioralQuestions;


    return (
        <main className="interview-page">

            {/* Page heading */}
            <header className="interview-heading">

                <Link to="/" className="back-link">
                    ← Back to Home
                </Link>

                <h1>Interview Preparation</h1>

                <p>
                    {report.title
                        ? `Target Role: ${report.title}`
                        : "Prepare smarter with your personalised interview report."}
                </p>

                <button
                    type="button"
                    className="button primary-button download-resume-button"
                    onClick={handleDownloadResume}
                    disabled={downloading}
                    aria-busy={downloading}
                >
                    {downloading
                        ? "Generating Resume..."
                        : "Download Tailored Resume"}
                </button>

                {downloadError && (
                    <p className="download-error" role="alert">
                        {downloadError}
                    </p>
                )}

            </header>


            {/* Section navigation */}
            <nav
                className="interview-tabs"
                aria-label="Interview sections"
            >

                <button
                    type="button"
                    className={activeSection === "technical" ? "active" : ""}
                    aria-pressed={activeSection === "technical"}
                    onClick={() => setActiveSection("technical")}
                >
                    Technical Questions ({technicalQuestions.length})
                </button>

                <button
                    type="button"
                    className={activeSection === "behavioral" ? "active" : ""}
                    aria-pressed={activeSection === "behavioral"}
                    onClick={() => setActiveSection("behavioral")}
                >
                    Behavioral Questions ({behavioralQuestions.length})
                </button>

                <button
                    type="button"
                    className={activeSection === "roadmap" ? "active" : ""}
                    aria-pressed={activeSection === "roadmap"}
                    onClick={() => setActiveSection("roadmap")}
                >
                    Preparation Roadmap
                </button>

            </nav>


            <div className="interview-content">

                {/* Questions and preparation roadmap */}
                <section className="main-content" key={activeSection}>

                    {activeSection === "roadmap" ? (
                        <>

                            <div className="section-heading">
                                <h2>Preparation Roadmap</h2>
                                <span>{preparationPlan.length} days</span>
                            </div>

                            {preparationPlan.length === 0 && (
                                <p>No preparation plan available.</p>
                            )}

                            {preparationPlan.map((item, index) => (

                                <article
                                    className="day-card"
                                    key={item._id ?? index}
                                >

                                    <span className="day-number">
                                        Day {item.day}
                                    </span>

                                    <h3>{item.focus}</h3>

                                    <ul>
                                        {(item.task ?? []).map((task, taskIndex) => (
                                            <li key={taskIndex}>{task}</li>
                                        ))}
                                    </ul>

                                </article>

                            ))}

                        </>
                    ) : (
                        <>

                            <div className="section-heading">

                                <h2>
                                    {activeSection === "technical"
                                        ? "Technical Questions"
                                        : "Behavioral Questions"}
                                </h2>

                                <span>{questions.length} questions</span>

                            </div>

                            {questions.length === 0 && (
                                <p>No questions available.</p>
                            )}

                            {questions.map((item, index) => (

                                <details
                                    className="question-card"
                                    key={item._id ?? index}
                                >

                                    <summary>

                                        <span className="question-number">
                                            Q{index + 1}
                                        </span>

                                        <span className="question-text">
                                            {item.question}
                                        </span>

                                    </summary>

                                    <div className="question-content">

                                        <h4>Intention</h4>
                                        <p>{item.intent}</p>

                                        <h4>Suggested Answer</h4>
                                        <p>{formatAnswer(item.answer)}</p>

                                    </div>

                                </details>

                            ))}

                        </>
                    )}

                </section>


                {/* Report summary */}
                <aside className="interview-sidebar">

                    <section className="score-card">

                        <h2>Match Score</h2>

                        {matchScore !== null ? (
                            <>

                                <p className="score">{matchScore}%</p>

                                <div
                                    className="progress-bar"
                                    role="progressbar"
                                    aria-label="AI-estimated match score"
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-valuenow={matchScore}
                                >

                                    <div
                                        className="progress-fill"
                                        style={{ width: `${matchScore}%` }}
                                    />

                                </div>

                            </>
                        ) : (
                            <p className="description">
                                Match score unavailable.
                            </p>
                        )}

                        <p className="description">
                            AI-estimated compatibility between your resume
                            and the job description. This is guidance,
                            not a hiring prediction.
                        </p>

                    </section>


                    <section className="skill-card">

                        <h2>Skill Gaps</h2>

                        <p className="description">
                            Areas to focus on before your interview.
                        </p>

                        {skillGaps.length === 0 && (
                            <p>No skill gaps listed.</p>
                        )}

                        <ul className="skill-list">

                            {skillGaps.map((item, index) => (

                                <li key={item._id ?? index}>

                                    <span>{item.skill}</span>

                                    <span className={`severity ${item.severity}`}>
                                        {item.severity}
                                    </span>

                                </li>

                            ))}

                        </ul>

                    </section>

                </aside>

            </div>

        </main>
    );
};

export default Interview;