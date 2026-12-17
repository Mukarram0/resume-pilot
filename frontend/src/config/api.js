import axios from "axios";


/**
 * @description Use the local backend during development
 * and the same domain during production.
 */
const api = axios.create({

    baseURL: import.meta.env.DEV
        ? import.meta.env.VITE_API_URL || "http://localhost:3000"
        : "/",

    withCredentials: true,

    timeout: 15000

});


export default api;