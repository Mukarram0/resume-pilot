
import { Navigate, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";
import "../auth.form.scss";

const Protected = ({ children }) => {

    const { user, isCheckingAuth, authError } = useAuth();

    const location = useLocation();

    // Wait until the initial authentication check is complete
    if (isCheckingAuth) {
        return (
            <main className="auth-page" aria-busy="true">
                <div className="form-container" role="status">
                    <h2>Loading...</h2>
                    <p>Verifying your session.</p>
                </div>
            </main>
        );
    }

    // Handle authentication service or network failures
    if (authError) {
        return (
            <main className="auth-page">
                <div className="form-container">

                    <h2>Connection Error</h2>

                    <p role="alert">{authError}</p>

                    <button
                        type="button"
                        className="button primary-button"
                        onClick={() => window.location.reload()}
                    >
                        Try Again
                    </button>

                </div>
            </main>
        );
    }

    // Redirect unauthenticated users to the login page
    if (!user) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    // Allow authenticated users to access protected pages
    return children;
};

export default Protected;
