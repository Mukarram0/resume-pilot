import { useContext } from "react";
import { AuthContext } from "../auth.context";
import { login, register, logout } from "../services/auth.api";

export const useAuth = () => {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }

    const {
        user,
        setUser,
        isCheckingAuth,
        isSubmitting,
        setIsSubmitting,
        authError,
        setAuthError
    } = context;

    const handleLogin = async (credentials) => {

        setIsSubmitting(true);

        try {
            const data = await login(credentials);

            setUser(data.user);
            setAuthError("");

            return data;

        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRegister = async (details) => {

        setIsSubmitting(true);

        try {
            const data = await register(details);

            setUser(data.user);
            setAuthError("");

            return data;

        } finally {
            setIsSubmitting(false);
        }
    };

    const handleLogout = async () => {

        setIsSubmitting(true);

        try {
            const data = await logout();

            setUser(null);
            setAuthError("");

            return data;

        } finally {
            setIsSubmitting(false);
        }
    };

    return {
        user,
        isCheckingAuth,
        isSubmitting,
        authError,
        handleLogin,
        handleRegister,
        handleLogout
    };
};