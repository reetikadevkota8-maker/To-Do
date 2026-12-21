import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import {AuthProvider, AuthContext} from "./Context/authContext";
import Login from "./Pages/login";
import Signup from "./Pages/signup";
import Dashboard from "./Pages/Dashboard";

function ProtectedRoute({ children }) {
  const { token } = React.useContext(AuthContext);
  return token ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      </Routes>
    </AuthProvider>
  );
}