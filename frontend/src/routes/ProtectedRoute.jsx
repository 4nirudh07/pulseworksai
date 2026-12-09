import { Navigate, Outlet } from "react-router";

/**
 * Route guard that redirects unauthenticated navigation to the public login route.
 */
const ProtectedRoute = ({ isAllowed, redirectPath = "/login" }) => {
  if (!isAllowed) {
    return <Navigate to={redirectPath} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
