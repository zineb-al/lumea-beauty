
import { useState } from "react";

function Register() {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    phone: "",
    address: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (formData.password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });
      console.log("STATUS:", response.status);
      const data = await response.json();
       if (!response.ok) {
        throw new Error(data.message || "Une erreur est survenue.");
      }

      setMessage("Votre compte a été créé avec succès !");
      setFormData({
        full_name: "",
        email: "",
        password: "",
        phone: "",
        address: ""
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <form className="register-form" onSubmit={handleSubmit}>
        <h1>Créer un compte</h1>
        <p>Bienvenue chez LUMÉA BEAUTY</p>

        <input
          type="text"
          name="full_name"
          placeholder="Nom complet"
          value={formData.full_name}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Adresse email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Mot de passe (8 caractères minimum)"
          value={formData.password}
          onChange={handleChange}
          minLength="8"
          required
        />

        <input
          type="tel"
          name="phone"
          placeholder="Téléphone (facultatif)"
          value={formData.phone}
          onChange={handleChange}
        />

        <textarea
          name="address"
          placeholder="Adresse (facultatif)"
          value={formData.address}
          onChange={handleChange}
        />

        {error && <p className="register-error">{error}</p>}
        {message && <p className="register-success">{message}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Création..." : "Créer mon compte"}
        </button>
      </form>
    </div>
  );
}

export default Register;
