import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./Pages/Login.jsx";
import Register from "./Pages/Register.jsx";
import Catalogue from "./Pages/Catalogue.jsx";
import EquipmentDetail from "./Pages/EquipmentDetail.jsx";
import MyReservations from "./Pages/MyReservations.jsx";
import Profile from "./Pages/Profile.jsx";

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<ProtectedRoute><Catalogue /></ProtectedRoute>} />
        <Route path="/materiel/:id" element={<ProtectedRoute><EquipmentDetail /></ProtectedRoute>} />
        <Route path="/mes-reservations" element={<ProtectedRoute><MyReservations /></ProtectedRoute>} />
        <Route path="/profil" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      </Routes>
    </>
  );
}
