import { useState, type FormEvent } from "react";
import axios from "axios";
import { sendOtp } from "../services/auth.services";
import { useNavigate } from "react-router-dom";

function LoginPage() {
    const [phoneNumber, setPhoneNumber] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const navigate = useNavigate();

    const handleSendOtp = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const phoneRegex = /^\+[1-9]\d{7,14}$/;

        if (!phoneRegex.test(phoneNumber)) {
            setError("Enter a valid international phone number.");
            return;
        }

        try {
            setLoading(true);

            const response = await sendOtp({ phoneNumber });

            setSuccess(response.message);
            navigate("/verify-otp", {
                state: {
                    phoneNumber,
                },
            });
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message ||
                    "Unable to send OTP. Please try again."
                );
            } else {
                setError("Something went wrong.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center px-4 py-12 relative overflow-hidden">
            {/* Ambient Glow Effects */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-green-500/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-3xl" />
            </div>

            <div className="w-full max-w-md relative z-10">
                {/* Brand Header */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-600 text-gray-950 flex items-center justify-center text-3xl mx-auto mb-4 shadow-lg shadow-green-500/20">
                        🎵
                    </div>

                    <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-green-400 via-emerald-300 to-white bg-clip-text text-transparent">
                        GaanaSuno
                    </h1>

                    <p className="text-gray-400 text-sm mt-2">
                        Your music, your world.
                    </p>
                </div>

                {/* Main Auth Card */}
                <div className="bg-gray-900/80 backdrop-blur-xl border border-gray-800/90 rounded-3xl p-8 md:p-9 shadow-2xl shadow-black/50">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-white">
                            Welcome!
                        </h2>
                        <p className="text-gray-400 text-sm mt-1.5">
                            Enter your international phone number to receive a one-time passcode.
                        </p>
                    </div>

                    <form onSubmit={handleSendOtp} className="space-y-5">
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                Phone Number
                            </label>

                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-base pointer-events-none">
                                    📱
                                </span>
                                <input
                                    type="tel"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                    placeholder="+919876543210"
                                    className="w-full bg-gray-950/90 border border-gray-800 focus:border-green-400 focus:ring-2 focus:ring-green-400/20 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder-gray-600 outline-none transition"
                                />
                            </div>
                            <p className="text-[11px] text-gray-500 mt-1.5">
                                Include your country code (e.g. +91, +1, +44).
                            </p>
                        </div>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm flex items-start gap-2.5">
                                <span className="leading-none mt-0.5">⚠️</span>
                                <span>{error}</span>
                            </div>
                        )}

                        {success && (
                            <div className="bg-green-500/10 border border-green-500/30 text-green-400 rounded-xl px-4 py-3 text-sm flex items-start gap-2.5">
                                <span className="leading-none mt-0.5">✅</span>
                                <span>{success}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 disabled:from-gray-700 disabled:to-gray-700 disabled:text-gray-400 text-gray-950 font-bold py-3.5 rounded-xl shadow-lg shadow-green-500/20 hover:shadow-green-500/30 transition-all duration-200 flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <span className="w-4 h-4 border-2 border-gray-950/30 border-t-gray-950 rounded-full animate-spin" />
                                    <span>Sending OTP...</span>
                                </>
                            ) : (
                                <>
                                    <span>Send OTP</span>
                                    <span>→</span>
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-gray-800/80 text-center">
                        <p className="text-gray-500 text-xs leading-relaxed">
                            By continuing, you agree to our{" "}
                            <span className="text-gray-400 hover:text-green-400 transition cursor-pointer">
                                Terms of Service
                            </span>{" "}
                            and{" "}
                            <span className="text-gray-400 hover:text-green-400 transition cursor-pointer">
                                Privacy Policy
                            </span>
                            .
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;