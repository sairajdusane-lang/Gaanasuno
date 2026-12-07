import axios from "axios";

const mediaAxiosInstance = axios.create({
    baseURL: import.meta.env.VITE_MEDIA_API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

export default mediaAxiosInstance;