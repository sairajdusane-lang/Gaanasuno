import axios from "axios";

const catalogAxiosInstance = axios.create({
    baseURL: import.meta.env.VITE_CATALOG_API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

export default catalogAxiosInstance;