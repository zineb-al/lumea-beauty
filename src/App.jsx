

import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import LumeaAssistant from "./components/LumeaAssistant";

import Home from "./pages/Home.jsx";
import Products from "./pages/Products.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import Checkout from "./pages/Checkout.jsx";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Admin from "./pages/Admin.jsx";

import "./App.css";

function App() {
  const [cart, setCart] = useState([]);

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Navbar cartCount={cart.length} />

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />

            <Route
              path="/produits"
              element={<Products cart={cart} setCart={setCart} />}
            />

            <Route path="/apropos" element={<About />} />
            <Route path="/contact" element={<Contact />} />

            <Route
              path="/commande"
              element={<Checkout cart={cart} />}
            />

            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>

          <LumeaAssistant />
          <Footer />
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
