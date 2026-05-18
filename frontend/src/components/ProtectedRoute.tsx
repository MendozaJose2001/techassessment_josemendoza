// src/components/ProtectedRoute.tsx

import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { getAccessToken } from "../services/tokenStorage";

interface Props {
    children: ReactNode;
}

export function ProtectedRoute({ children }: Props) {
    const token = getAccessToken();

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
}