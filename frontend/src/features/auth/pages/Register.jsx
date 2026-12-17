import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";

import "../auth.form.scss";

const Register = () => {

    const location = useLocation();

    const {
        user,
        isCheckingAuth,
        isSubmitting,
        authError,
        handleRegister
    } = useAuth();

    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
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
            await handleRegister({
                username: username.trim(),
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
                    err.response.data?.message || "Registration failed."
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

                <h2>Register</h2>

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
                        <label htmlFor="username">Username</label>

                        <input
                            type="text"
                            id="username"
                            name="username"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            autoComplete="username"
                            minLength={3}
                            maxLength={30}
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
                            placeholder="Create your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="new-password"
                            minLength={8}
                            maxLength={72}
                            aria-describedby="password-hint"
                            disabled={isSubmitting}
                            required
                        />

                        <small id="password-hint" className="input-hint">
                            Use at least 8 characters.
                        </small>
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
                                ? "Creating account..."
                                : "Create Account"}
                    </button>

                </form>

                <p>
                    Already have an account?{" "}
                    <Link to="/login" state={location.state}>
                        Login
                    </Link>
                </p>

            </div>
        </main>
    );
};

export default Register;