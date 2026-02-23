import { Routes, Route, Navigate } from "react-router-dom";

import SignupPage from "./Pages/Signup";
import LoginPage from "./Pages/Login";
import Project from "./Pages/Project";
import Dashboard from "./Pages/Dashboard";

// ✅ Agent pages (as per your file names)
import Networkhealth from "../src/Pages/Networkhealth";
import Tickets from "../src/Pages/tickets";
import Troubleshooting from "../src/Pages/truobleshooting";
import Infrastructure from "../src/Pages/infrastructure";
import Configuration from "../src/Pages/configuration";
import Packets from "../src/Pages/packets";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<SignupPage />} />

      <Route path="/signup" element={<SignupPage />} />
      <Route path="/login" element={<LoginPage />} />

      <Route path="/project" element={<Project />} />
      <Route path="/dashboard" element={<Dashboard />} />

      {/* ✅ Agent routes */}
      <Route path="/networkhealth" element={<Networkhealth />} />
      <Route path="/tickets" element={<Tickets />} />
      <Route path="/troubleshooting" element={<Troubleshooting />} />
      <Route path="/infrastructure" element={<Infrastructure />} />
      <Route path="/configuration" element={<Configuration />} />
      <Route path="/packets" element={<Packets />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
