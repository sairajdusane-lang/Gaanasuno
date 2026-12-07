
import { useState } from "react";
import { searchUsers } from "../services/user-search.service";
import type { UserSearchResponse } from "../types/user-search.types";
import { useNavigate } from "react-router-dom";

function UserSearch() {
    const [username, setUsername] = useState("");
    const [users, setUsers] = useState<UserSearchResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [hasSearched, setHasSearched] = useState(false);
    const navigate = useNavigate();

    const handleSearch = async () => {
        const trimmedUsername = username.trim();

        if (!trimmedUsername) {
            setUsers([]);
            setError("Please enter a username to search.");
            setHasSearched(false);
            return;
        }

        try {
            setLoading(true);
            setError("");
            setHasSearched(true);

            const response = await searchUsers(trimmedUsername);
            setUsers(response);
        } catch {
            setError("Unable to search users. Please try again.");
            setUsers([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto p-6">

            <h2 className="text-2xl font-bold text-white mb-6">
                Find People
            </h2>

            {/* Search Input */}
            <div className="flex gap-3 mb-6">

                <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            handleSearch();
                        }
                    }}
                    placeholder="Search by username..."
                    className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white outline-none focus:border-green-400"
                />

                <button
                    onClick={handleSearch}
                    disabled={loading}
                    className="bg-green-400 text-gray-950 px-6 py-3 rounded-lg font-semibold hover:bg-green-300 disabled:opacity-50"
                >
                    {loading ? "Searching..." : "Search"}
                </button>

            </div>

            {/* Error */}
            {error && (
                <p className="text-red-400 text-sm mb-4">
                    {error}
                </p>
            )}

            {/* Loading */}
            {loading && (
                <p className="text-gray-400">
                    Searching users...
                </p>
            )}

            {/* Results */}
            {!loading && users.length > 0 && (
                <div className="space-y-3">

                                        {users.map((user) => (
                        <button
                            key={user.id}
                            type="button"
                            onClick={() => navigate(`/users/${user.id}`)}
                            className="w-full flex items-center justify-between bg-gray-800 rounded-xl p-4 text-left hover:bg-gray-700 transition cursor-pointer"
                        >
                            <div>
                                <h3 className="text-white font-semibold">
                                    {user.name || "Unknown User"}
                                </h3>

                                <p className="text-green-400 text-sm">
                                    @{user.username}
                                </p>
                            </div>

                            <span className="text-gray-400">
                                View Profile →
                            </span>
                        </button>
                    ))}

                </div>
            )}

            {/* Empty State */}
            {!loading && hasSearched && !error && users.length === 0 && (
                <p className="text-gray-400 text-center py-8">
                    No users found.
                </p>
            )}

        </div>
    );
}

export default UserSearch;
