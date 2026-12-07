import axios from "axios";

const distributorAxiosInstance = axios.create({
    baseURL: import.meta.env.VITE_DISTRIBUTOR_API_BASE_URL,
});

distributorAxiosInstance.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem("accessToken");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default distributorAxiosInstance;