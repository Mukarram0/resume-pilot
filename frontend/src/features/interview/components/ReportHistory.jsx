import { useState, useEffect } from "react";
import { Link } from "react-router";

import {
    getAllInterviewReport,
    deleteInterviewReport
} from "../services/interview.api";


const ReportHistory = () => {

    const [reports, setReports] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [deletingId, setDeletingId] = useState(null);
    const [deleteError, setDeleteError] = useState("");


    /**
     * Fetch previously generated interview reports.
     */
    useEffect(() => {

        let cancelled = false;

        async function fetchReports() {

            try {

                const data = await getAllInterviewReport();

                if (!cancelled) {
                    setReports(data.interviewReport ?? []);
                }

            } catch (err) {

                if (!cancelled) {

                    setError(
                        err.response?.data?.message ||
                        "Failed to load interview reports."
                    );
                }

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        fetchReports();

        return () => {
            cancelled = true;
        };

    }, []);


    /**
     * Delete an interview report after confirmation.
     */
    const handleDeleteReport = async (interviewId) => {

        if (deletingId) return;

        const confirmed = window.confirm(
            "Are you sure you want to delete this interview report? " +
            "This action cannot be undone."
        );

        if (!confirmed) return;

        setDeletingId(interviewId);
        setDeleteError("");

        try {

            await deleteInterviewReport(interviewId);

            // Update report history without another API request
            setReports(previousReports =>
                previousReports.filter(
                    report => report._id !== interviewId
                )
            );

        } catch (err) {

            setDeleteError(
                err.response?.data?.message ||
                "Failed to delete interview report."
            );

        } finally {

            setDeletingId(null);
        }
    };


    return (
        <section className="report-history">

            <div className="history-heading">

                <h2>Previous Interview Reports</h2>

                <p>
                    View your saved interview preparation reports.
                </p>

            </div>


            {/* Loading state */}
            {loading && (

                <p className="history-status" role="status">
                    Loading your reports...
                </p>

            )}


            {/* Fetch error */}
            {error && (

                <p className="error-message" role="alert">
                    {error}
                </p>

            )}


            {/* Delete error */}
            {deleteError && (

                <p className="error-message" role="alert">
                    {deleteError}
                </p>

            )}


            {/* Empty state */}
            {!loading && !error && reports.length === 0 && (

                <div className="empty-history">

                    <p>No interview reports yet.</p>

                    <small>
                        Your generated reports will appear here.
                    </small>

                </div>

            )}


            {/* Report list */}
            <div className="report-list">

                {reports.map((report) => (

                    <article
                        key={report._id}
                        className="report-item"
                    >

                        <Link
                            to={`/interview/${report._id}`}
                            className="report-link"
                        >

                            <div className="report-info">

                                <h3>
                                    {report.title || "Interview Report"}
                                </h3>

                                <small>
                                    {new Date(
                                        report.createdAt
                                    ).toLocaleDateString("en-IN", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric"
                                    })}
                                </small>

                            </div>


                            <div className="report-score">

                                <strong>
                                    {report.matchScore}%
                                </strong>

                                <small>Match Score</small>

                            </div>


                            <span
                                className="report-arrow"
                                aria-hidden="true"
                            >
                                →
                            </span>

                        </Link>


                        <button
                            type="button"
                            className="delete-report-button"
                            onClick={() =>
                                handleDeleteReport(report._id)
                            }
                            disabled={deletingId !== null}
                            aria-label={
                                `Delete ${report.title || "interview report"}`
                            }
                        >

                            {deletingId === report._id
                                ? "Deleting..."
                                : "Delete"}

                        </button>

                    </article>

                ))}

            </div>

        </section>
    );
};

export default ReportHistory;