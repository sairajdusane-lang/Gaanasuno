import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import type {
    DistributorRegistrationRequest,
    DistributorType,
} from "../types/distributor.types";
import { registerDistributor } from "../services/dsitributor.service";

function DistributorRegistrationPage() {
    const navigate = useNavigate();

    const [form, setForm] = useState<DistributorRegistrationRequest>({
        distributorType: "COMPANY",
        businessName: "",
        contactPersonName: "",
        contactEmail: "",
        contactPhone: "",
        country: "India",
        address: "",
        websiteUrl: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (
        field: keyof DistributorRegistrationRequest,
        value: string
    ) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoading(true);
        setError("");

        try {
            await registerDistributor(form);
            navigate("/distributor/dashboard");
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Distributor registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full bg-gray-950/90 border border-gray-800 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/20 transition";

    return (
        <div className="h-screen overflow-y-auto bg-gray-950 text-white p-6 md:p-10 !pb-48 relative overflow-x-hidden">
            {/* Ambient Background Glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-green-500/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-3xl" />
            </div>

            <div className="w-full max-w-3xl mx-auto relative z-10">
                {/* Top Back Navigation */}
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-green-400 transition mb-6 group"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">
                        ←
                    </span>
                    <span>Back</span>
                </button>

                {/* Main Registration Card */}
                <div className="bg-gray-900/80 backdrop-blur-xl border border-gray-800/90 rounded-3xl p-6 sm:p-10 shadow-2xl shadow-black/50">
                    {/* Header */}
                    <div className="pb-8 mb-8 border-b border-gray-800/80">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold uppercase tracking-wider mb-3">
                            <span>🎙️ Partner Onboarding</span>
                        </div>

                        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-400 bg-clip-text text-transparent">
                            Become a GaanaSuno Distributor
                        </h1>

                        <p className="text-gray-400 text-sm sm:text-base mt-2">
                            Register your record label or independent artist account to publish music worldwide.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Interactive Distributor Type Selector Cards */}
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
                                Select Account Type <span className="text-green-400">*</span>
                            </label>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {(
                                    [
                                        {
                                            value: "COMPANY",
                                            title: "Record Label / Company",
                                            desc: "Manage catalogs for multiple artists & bands.",
                                            icon: "🏢",
                                        },
                                        {
                                            value: "INDEPENDENT_ARTIST",
                                            title: "Independent Artist",
                                            desc: "Release and manage your own original music.",
                                            icon: "🎤",
                                        },
                                    ] as const
                                ).map((option) => {
                                    const isSelected =
                                        form.distributorType === option.value;

                                    return (
                                        <button
                                            key={option.value}
                                            type="button"
                                            onClick={() =>
                                                handleChange(
                                                    "distributorType",
                                                    option.value as DistributorType
                                                )
                                            }
                                            className={`text-left p-4 rounded-2xl border transition-all duration-200 flex items-start gap-3.5 ${
                                                isSelected
                                                    ? "bg-green-500/10 border-green-400 shadow-lg shadow-green-500/10"
                                                    : "bg-gray-950/70 border-gray-800 hover:border-gray-700"
                                            }`}
                                        >
                                            <div
                                                className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                                                    isSelected
                                                        ? "bg-green-400 text-gray-950"
                                                        : "bg-gray-900 border border-gray-800"
                                                }`}
                                            >
                                                {option.icon}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <p
                                                        className={`font-bold text-sm ${
                                                            isSelected
                                                                ? "text-green-400"
                                                                : "text-white"
                                                        }`}
                                                    >
                                                        {option.title}
                                                    </p>
                                                    {isSelected && (
                                                        <span className="text-green-400 text-xs font-bold">
                                                            ✓
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                                                    {option.desc}
                                                </p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Identity & Contact Fields Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                    {form.distributorType === "INDEPENDENT_ARTIST"
                                        ? "Artist / Stage Name"
                                        : "Business / Label Name"}{" "}
                                    <span className="text-green-400">*</span>
                                </label>
                                <input
                                    className={inputClass}
                                    type="text"
                                    required
                                    placeholder={
                                        form.distributorType === "INDEPENDENT_ARTIST"
                                            ? "e.g. Arijit Studio"
                                            : "e.g. Melody Records Pvt. Ltd."
                                    }
                                    value={form.businessName}
                                    onChange={(e) =>
                                        handleChange("businessName", e.target.value)
                                    }
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                    Contact Person <span className="text-green-400">*</span>
                                </label>
                                <input
                                    className={inputClass}
                                    type="text"
                                    required
                                    placeholder="Full legal name"
                                    value={form.contactPersonName}
                                    onChange={(e) =>
                                        handleChange("contactPersonName", e.target.value)
                                    }
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                    Contact Email <span className="text-green-400">*</span>
                                </label>
                                <input
                                    className={inputClass}
                                    type="email"
                                    required
                                    placeholder="partner@example.com"
                                    value={form.contactEmail}
                                    onChange={(e) =>
                                        handleChange("contactEmail", e.target.value)
                                    }
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                    Contact Phone <span className="text-green-400">*</span>
                                </label>
                                <input
                                    className={inputClass}
                                    type="text"
                                    required
                                    placeholder="+91 98765 43210"
                                    value={form.contactPhone}
                                    onChange={(e) =>
                                        handleChange("contactPhone", e.target.value)
                                    }
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                    Country <span className="text-green-400">*</span>
                                </label>
                                <input
                                    className={inputClass}
                                    type="text"
                                    required
                                    placeholder="India"
                                    value={form.country}
                                    onChange={(e) =>
                                        handleChange("country", e.target.value)
                                    }
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                    Website URL{" "}
                                    <span className="text-gray-600 font-normal lowercase">
                                        (optional)
                                    </span>
                                </label>
                                <input
                                    className={inputClass}
                                    type="text"
                                    placeholder="https://yourlabel.com"
                                    value={form.websiteUrl ?? ""}
                                    onChange={(e) =>
                                        handleChange("websiteUrl", e.target.value)
                                    }
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                    Business Address{" "}
                                    <span className="text-gray-600 font-normal lowercase">
                                        (optional)
                                    </span>
                                </label>
                                <input
                                    className={inputClass}
                                    type="text"
                                    placeholder="Street address, city, state, postal code"
                                    value={form.address ?? ""}
                                    onChange={(e) =>
                                        handleChange("address", e.target.value)
                                    }
                                />
                            </div>
                        </div>

                        {/* Error Banner */}
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 text-sm flex items-start gap-3">
                                <span className="text-lg leading-none">⚠️</span>
                                <p className="font-medium">{error}</p>
                            </div>
                        )}

                        {/* Submit CTA */}
                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-300 hover:to-emerald-400 disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-500 text-gray-950 font-bold py-4 rounded-2xl shadow-lg shadow-green-500/20 hover:shadow-green-500/30 transition-all duration-200 flex items-center justify-center gap-2 text-base"
                            >
                                {loading ? (
                                    <>
                                        <span className="w-5 h-5 border-2 border-gray-950/30 border-t-gray-950 rounded-full animate-spin" />
                                        <span>Submitting Application...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>🚀 Submit Distributor Application</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default DistributorRegistrationPage;