
import axios from "axios";

const playlistAxiosInstance = axios.create({
    baseURL: import.meta.env.VITE_PLAYLIST_API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

playlistAxiosInstance.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem("accessToken");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default playlistAxiosInstance;
