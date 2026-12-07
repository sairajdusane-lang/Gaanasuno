export interface SendOtpRequest {
    phoneNumber: string;
}

export interface SendOtpResponse {
    message: string;
    expiresInSeconds: number;
}

export interface VerifyOtpRequest {
    phoneNumber: string;
    otp: string;
}