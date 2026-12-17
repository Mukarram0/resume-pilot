import { createContext, useState, useEffect } from "react";
import { getme } from "./services/auth.api";

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [authError, setAuthError] = useState("");

    useEffect(() => {

        const controller = new AbortController();

        async function checkAuth() {

            try {
                const data = await getme(controller.signal);

                if (!controller.signal.aborted) {
                    setUser(data.user);
                }

            } catch (error) {

                if (controller.signal.aborted) return;

                setUser(null);

                if (error.response?.status !== 401) {
                    setAuthError("Unable to verify your session.");
                }

            } finally {

                if (!controller.signal.aborted) {
                    setIsCheckingAuth(false);
                }
            }
        }

        checkAuth();

        return () => controller.abort();

    }, []);

    return (
        <AuthContext.Provider value={{
            user,
            setUser,
            isCheckingAuth,
            isSubmitting,
            setIsSubmitting,
            authError,
            setAuthError
        }}>
            {children}
        </AuthContext.Provider>
    );
};