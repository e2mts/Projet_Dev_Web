import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./Pages/Login.jsx";
import Register from "./Pages/Register.jsx";
import Catalogue from "./Pages/Catalogue.jsx";
import EquipmentDetail from "./Pages/EquipmentDetail.jsx";
import MyReservations from "./Pages/MyReservations.jsx";
import Profile from "./Pages/Profile.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import AdminCategories from "./Pages/admin/AdminCategories.jsx";
import AdminEquipments from "./Pages/admin/AdminEquipments.jsx";
import AdminReservations from "./Pages/admin/AdminReservations.jsx";
import AdminUsage from "./Pages/admin/AdminUsage.jsx";
import AdminUsers from "./Pages/admin/AdminUsers.jsx";
import NotFound from "./Pages/NotFound.jsx";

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
        <Route path="/admin/categories" element={<AdminRoute><AdminCategories /></AdminRoute>} />
        <Route path="/admin/materiel" element={<AdminRoute><AdminEquipments /></AdminRoute>} />
        <Route path="/admin/reservations" element={<AdminRoute><AdminReservations /></AdminRoute>} />
        <Route path="/admin/usage" element={<AdminRoute><AdminUsage /></AdminRoute>} />
        <Route path="/admin/utilisateurs" element={<AdminRoute><AdminUsers /></AdminRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
