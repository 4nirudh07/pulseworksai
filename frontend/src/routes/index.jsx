import { useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import ProtectedRoute from "./ProtectedRoute";
import AppLayout from "../layouts/AppLayout/AppLayout";
import PublicLayout from "../layouts/PublicLayout/PublicLayout";
import Login from "../layouts/PublicLayout/Login";
import Signup from "../layouts/PublicLayout/Signup";
import Dashboard from "../components/Dashboard";
import Tasks from "../components/Tasks";
import TaskDetails from "../components/TaskDetails";
import User from "../components/User";
import Workspaces from "../components/Workspaces";
import WorkspaceDetails from "../components/WorkspaceDetails";

const SESSION_KEY = "pulseworks_auth_token";

const readLoginState = () => {
  try {
    return Boolean(
      localStorage.getItem("token") || sessionStorage.getItem(SESSION_KEY)
    );
  } catch {
    return false;
  }
};

const writeLoginState = (token) => {
  try {
    if (token) {
      sessionStorage.setItem(SESSION_KEY, token);
      localStorage.setItem("token", token);
    } else {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem("token");
    }
  } catch {
    // Ignore storage errors in restricted environments.
  }
};

const AppRoutes = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(readLoginState);

  const handleLogin = useCallback((token) => {
    writeLoginState(token);
    setIsLoggedIn(true);
  }, []);

  const handleLogout = useCallback(() => {
    writeLoginState(null);
    setIsLoggedIn(false);
  }, []);

  useEffect(() => {
    window.addEventListener("auth:unauthorized", handleLogout);
    return () => window.removeEventListener("auth:unauthorized", handleLogout);
  }, [handleLogout]);

  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route
          path="/login"
          element={
            isLoggedIn ? (
              <Navigate to="/" replace />
            ) : (
              <Login onLogin={handleLogin} />
            )
          }
        />
        <Route
          path="/signup"
          element={isLoggedIn ? <Navigate to="/" replace /> : <Signup />}
        />
      </Route>

      <Route element={<ProtectedRoute isAllowed={isLoggedIn} />}>
        <Route element={<AppLayout onLogout={handleLogout} />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/tasks/:id" element={<TaskDetails />} />
          <Route path="/workspaces" element={<Workspaces />} />
          <Route path="/workspaces/:workspaceId" element={<WorkspaceDetails />} />
          <Route path="/user" element={<User />} />
        </Route>
      </Route>

      <Route
        path="*"
        element={<Navigate to={isLoggedIn ? "/" : "/login"} replace />}
      />
    </Routes>
  );
};

export default AppRoutes;
