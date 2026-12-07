
import {
    createContext,
    useContext,
    useState,
    type ReactNode,
} from "react";

import type { AuthResponse } from "../types/auth.types";
import type { UserResponse } from "../../user/types/user.types";

interface AuthContextType {
    user: UserResponse | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    login: (response: AuthResponse) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(
    undefined
);

export const AuthProvider = ({ children }: { children: ReactNode }) => {

    const [accessToken, setAccessToken] = useState<string | null>(
        () => sessionStorage.getItem("accessToken")
    );

    const [user, setUser] = useState<UserResponse | null>(() => {
        const storedUser = sessionStorage.getItem("user");

        if (!storedUser) return null;

        try {
            return JSON.parse(storedUser) as UserResponse;
        } catch {
            sessionStorage.removeItem("user");
            sessionStorage.removeItem("accessToken");
            return null;
        }
    });

    const login = (response: AuthResponse) => {
        setAccessToken(response.accessToken);
        setUser(response.user);

        sessionStorage.setItem("accessToken", response.accessToken);
        sessionStorage.setItem("user", JSON.stringify(response.user));
    };

    const logout = () => {
        setAccessToken(null);
        setUser(null);

        sessionStorage.removeItem("accessToken");
        sessionStorage.removeItem("user");
    };

    const isAuthenticated = Boolean(accessToken && user);

    return (
        <AuthContext.Provider
            value={{
                user,
                accessToken,
                isAuthenticated,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
};
