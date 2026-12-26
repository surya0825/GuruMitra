import { Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "./components/Navbar";
import { home, useAuth } from "./context/AuthContext";
import Landing from "./pages/Landing";
import { Account, Verification } from "./pages/Account";
import { Parent, Search } from "./pages/Parent";
import Requests from "./pages/Requests";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";
import Support from "./pages/Support";
import Chat from "./pages/Chat";
function ProtectedRoute({ roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate replace to="/login" />;
  if (roles && (user.status !== "approved" || !roles.includes(user.role)))
    return <Navigate replace to={home(user)} />;
  return <Outlet />;
}
export default function App() {
  const { user } = useAuth(),
    { pathname } = useLocation();
  useEffect(() => {
    if (!location.hash) window.scrollTo(0, 0);
  }, [pathname]);
  const redirect = <Navigate replace to={home(user)} />;
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={user ? redirect : <Landing />} />
        <Route
          path="/login"
          element={user ? redirect : <Account key="login" />}
        />
        <Route
          path="/register"
          element={user ? redirect : <Account key="register" register />}
        />
        <Route element={<ProtectedRoute />}>
          <Route path="/support" element={<Support />} />
          <Route
            path="/verification"
            element={user?.status === "approved" ? redirect : <Verification />}
          />
        </Route>
        <Route element={<ProtectedRoute roles={["parent"]} />}>
          <Route path="/parent" element={<Parent />} />
          <Route path="/parent/search" element={<Search />} />
          <Route path="/parent/requests" element={<Requests />} />
        </Route>
        <Route element={<ProtectedRoute roles={["mentor"]} />}>
          <Route path="/mentor" element={<Requests home />} />
          <Route path="/mentor/dashboard" element={<Requests />} />
          <Route path="/mentor/profile" element={<Profile />} />
        </Route>
        <Route element={<ProtectedRoute roles={["admin"]} />}>
          <Route path="/admin" element={<Admin />} />
        </Route>
        <Route element={<ProtectedRoute roles={["mentor", "parent"]} />}>
          <Route path="/chat/:requestId" element={<Chat />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
