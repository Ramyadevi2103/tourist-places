import { useEffect, useState } from "react";
import axios from "axios";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AddPlace from "./components/AddPlace";
import PlaceList from "./components/PlaceList";
import Navbar from "./components/Navbar";
import Login from "./components/Login";
import Register from "./components/Register";

import { AuthProvider } from "./context/AuthContext";
import { ToastContainer } from "react-toastify";

import "react-toastify/dist/ReactToastify.css";

function App() {
  const [places, setPlaces] = useState([]);
  const [editPlace, setEditPlace] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchPlaces = async () => {
    setLoading(true);
    const res = await axios.get("https://tourist-backend-8ey4.onrender.com/api/places");
    setPlaces(res.data); 
    setLoading(false);
  };

  useEffect(() => {
    fetchPlaces();
  }, []);

  return (  
    <Router>
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/"
          element={
            <>
              <AddPlace
                fetchPlaces={fetchPlaces}
                editPlace={editPlace}
                setEditPlace={setEditPlace}
              />
              <hr />
              <PlaceList
                places={places}
                setPlaces={setPlaces}
                setEditPlace={setEditPlace}
                loading={loading}
              />
            </>
          }
        />
      </Routes>
      <ToastContainer position="top-center" autoClose={3000} />
    </Router>
  );
}

function AppWithAuth() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}

export default AppWithAuth;