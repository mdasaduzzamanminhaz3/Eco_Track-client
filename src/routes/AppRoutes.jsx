import { Navigate, Route, Routes } from "react-router-dom";
import { Landing } from "../pages/Landing";
import { Login } from "../pages/Login";
import { Register } from "../pages/Register";
import ProtectedRoute from "./ProtectedRoute";
import Dashboard from "../pages/Dashboard";
import { ForgotPassword } from "../pages/ForgotPassword";
import { ResetPasswordConfirm } from "../pages/ResetPasswordConfirm";
import ActivationPage from "../pages/ActivationPage";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/activate/:uid/:token" element={<ActivationPage />} />
      <Route path="/password-reset-confirm/:uid/:token" element={<ResetPasswordConfirm />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Protected routes — deep links open the dashboard on the right page */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Dashboard initialPage="profile" />} />
        <Route path="/pickups" element={<Dashboard initialPage="pickup" />} />
        <Route path="/leaderboard" element={<Dashboard initialPage="leaderboard" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
