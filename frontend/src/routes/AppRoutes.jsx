import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/Login/Login";
import Landing from "../pages/Landing/Landing";
import Biblioteca from "../pages/Biblioteca/Biblioteca";
import Leitor from "../pages/Leitor/Leitor";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />

      <Route path="/login" element={<Login />} />

      <Route path="/biblioteca" element={<Biblioteca />} />

      <Route path="/leitor" element={<Leitor />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;