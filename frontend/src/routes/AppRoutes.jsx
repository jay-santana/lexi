import { Routes, Route, Navigate } from "react-router-dom";
import Landing from "../pages/Landing/Landing";
import Biblioteca from "../pages/Biblioteca/Biblioteca";
import Leitor from "../pages/Leitor/Leitor";
import RequireSession from "./RequireSession";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Landing key="login" />} />
      <Route element={<RequireSession />}>
        <Route path="/biblioteca" element={<Biblioteca />} />
        <Route path="/leitor" element={<Leitor />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
