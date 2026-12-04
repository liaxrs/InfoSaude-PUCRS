import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import PublicAccess from "./pages/PublicAccess.jsx";

function Protected({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
}

function GuestOnly({ children }) {
  const { token } = useAuth();
  return token ? <Navigate to="/painel" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/painel" replace />} />
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/cadastro" element={<GuestOnly><Register /></GuestOnly>} />
      <Route path="/painel" element={<Protected><Dashboard /></Protected>} />
      <Route path="/p/:token" element={<PublicAccess />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
