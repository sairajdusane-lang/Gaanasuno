
import axiosInstance from "../../../api/axiosInstance";

import type {
    SendOtpRequest,
    SendOtpResponse,
    VerifyOtpRequest,
} from "../types/otp.types";

import type { AuthResponse } from "../types/auth.types";

export const sendOtp = async (
    request: SendOtpRequest
): Promise<SendOtpResponse> => {

    const response = await axiosInstance.post<SendOtpResponse>(
        "/api/auth/send-otp",
        request
    );

    return response.data;
};

export const verifyOtp = async (
    request: VerifyOtpRequest
): Promise<AuthResponse> => {

    const response = await axiosInstance.post<AuthResponse>(
        "/api/auth/verify-otp",
        request
    );

    return response.data;
};
