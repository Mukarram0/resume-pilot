import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";

import "../auth.form.scss";

const Login = () => {

    const location = useLocation();

    const {
        user,
        isCheckingAuth,
        isSubmitting,
        authError,
        handleLogin
    } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const loading = isCheckingAuth || isSubmitting;

    const from = location.state?.from;

    const redirectTo = from?.pathname?.startsWith("/interview/")
        ? from.pathname + (from.search || "") + (from.hash || "")
        : "/";

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (loading) return;

        setError("");

        try {
            await handleLogin({
                email: email.trim(),
                password
            });

        } catch (err) {
            if (err.code === "ECONNABORTED") {
                setError("Request timed out. Please try again.");
            } else if (!err.response) {
                setError("Unable to connect to the server.");
            } else {
                setError(
                    err.response.data?.message || "Login failed."
                );
            }
        }
    };

    if (!isCheckingAuth && user) {
        return <Navigate to={redirectTo} replace />;
    }

    return (
        <main className="auth-page">
            <div className="form-container">

                <h2>Login</h2>

                <form onSubmit={handleSubmit} aria-busy={isSubmitting}>

                    <div className="input-group">
                        <label htmlFor="email">Email</label>

                        <input
                            type="email"
                            id="email"
                            name="email"
                            placeholder="Enter your email address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            disabled={isSubmitting}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="password">Password</label>

                        <input
                            type="password"
                            id="password"
                            name="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            disabled={isSubmitting}
                            required
                        />
                    </div>

                    {(error || authError) && (
                        <p className="form-error" role="alert">
                            {error || authError}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="button primary-button"
                        disabled={loading}
                    >
                        {isCheckingAuth
                            ? "Checking session..."
                            : isSubmitting
                                ? "Signing in..."
                                : "Login"}
                    </button>

                </form>

                <p>
                    Don't have an account?{" "}
                    <Link to="/register" state={location.state}>
                        Register
                    </Link>
                </p>

            </div>
        </main>
    );
};

export default Login;