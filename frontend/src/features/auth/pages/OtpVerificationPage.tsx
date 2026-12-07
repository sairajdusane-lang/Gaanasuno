import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

import { verifyOtp } from "../services/auth.services";
import { useAuth } from "../context/auth.context";
import { getMyDistributorProfile } from "../../distributor/services/dsitributor.service";

function OtpVerificationPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const { login } = useAuth();

    const phoneNumber = location.state?.phoneNumber as string | undefined;

    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleVerifyOtp = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        if (!/^\d{6}$/.test(otp)) {
            setError("Please enter a valid 6-digit OTP.");
            return;
        }

        if (!phoneNumber) {
            setError("Phone number is missing. Please start again.");
            return;
        }

        try {
            setLoading(true);

            const response = await verifyOtp({ phoneNumber, otp });
            login(response);

            if (response.isNewUser) {
                navigate("/profile-setup");
                return;
            }

            // Admin goes directly to Admin Portal
            if (response.user.role === "ADMIN") {
                navigate("/admin");
                return;
            }

            // Check whether the user has a distributor profile
            try {
                await getMyDistributorProfile();
                navigate("/distributor/dashboard");
            } catch {
                // Distributor profile is optional.
                // If unavailable or not found, continue as a normal user.
                navigate("/home");
            }
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.message ||
                    "Invalid OTP. Please try again."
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
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold uppercase tracking-wider mb-3">
                            <span>🔐 Security Check</span>
                        </div>

                        <h2 className="text-2xl font-bold text-white">
                            Verify OTP
                        </h2>

                        <p className="text-gray-400 text-sm mt-1.5">
                            Enter the 6-digit code sent to{" "}
                            {phoneNumber ? (
                                <span className="text-white font-semibold tabular-nums">
                                    {phoneNumber}
                                </span>
                            ) : (
                                "your phone"
                            )}
                            .
                        </p>
                    </div>

                    <form onSubmit={handleVerifyOtp} className="space-y-5">
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    One-Time Password
                                </label>
                                <span className="text-xs text-gray-500 tabular-nums">
                                    {otp.length}/6 digits
                                </span>
                            </div>

                            <input
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                value={otp}
                                onChange={(e) =>
                                    setOtp(e.target.value.replace(/\D/g, ""))
                                }
                                placeholder="• • • • • •"
                                className="w-full bg-gray-950/90 border border-gray-800 focus:border-green-400 focus:ring-2 focus:ring-green-400/20 rounded-xl px-4 py-4 text-white text-center font-mono font-bold tracking-[0.55em] text-2xl placeholder-gray-600 placeholder:tracking-[0.35em] outline-none transition"
                            />
                        </div>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm flex items-start gap-2.5">
                                <span className="leading-none mt-0.5">⚠️</span>
                                <span>{error}</span>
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
                                    <span>Checking your account...</span>
                                </>
                            ) : (
                                <>
                                    <span>Verify & Continue</span>
                                    <span>→</span>
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-gray-800/80 text-center">
                        <button
                            type="button"
                            onClick={() => navigate("/login")}
                            className="inline-flex items-center gap-2 text-gray-400 hover:text-green-400 text-sm font-medium transition group"
                        >
                            <span className="group-hover:-translate-x-1 transition-transform">
                                ←
                            </span>
                            <span>Change phone number</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default OtpVerificationPage;