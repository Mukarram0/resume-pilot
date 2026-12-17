
import api from "../../../config/api";

/**
 * Register a new user.
 */
export async function register({ username, email, password }) {

    const response = await api.post("/api/auth/register", {
        username,
        email,
        password
    });

    return response.data;
}

/**
 * Authenticate an existing user.
 */
export async function login({ email, password }) {

    const response = await api.post("/api/auth/login", {
        email,
        password
    });

    return response.data;
}

/**
 * Logout the currently authenticated user.
 */
export async function logout() {

    const response = await api.post("/api/auth/logout");

    return response.data;
}

/**
 * Fetch the currently authenticated user's details.
 */
export async function getme(signal) {

    const response = await api.get("/api/auth/get-me", {
        signal
    });

    return response.data;
}
