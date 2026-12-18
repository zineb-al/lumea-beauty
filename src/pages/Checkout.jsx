
function Checkout({ cart }) {
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Votre panier est vide. Ajoutez des produits avant de confirmer.");
      return;
    }

    const formData = new FormData(e.currentTarget);

    const payload = {
      customer_name: formData.get("customer_name"),
      customer_email: formData.get("customer_email"),
      customer_phone: formData.get("customer_phone"),
      shipping_address: `${formData.get("address")}, ${formData.get("city")}`,
      payment_method: formData.get("payment"),
      items: cart.map((item) => ({
        product_id: Number(item.id),
        quantity: Number(item.quantity)
      }))
    };

    try {
      const token = localStorage.getItem("token");

      const headers = {
        "Content-Type": "application/json"
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(
        "http://localhost:5001/api/commandes",
        {
          method: "POST",
          headers,
          body: JSON.stringify(payload)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur lors de la commande");
      }

      alert(
        `Merci pour votre commande ! Votre numéro de commande est : #${data.orderId}`
      );

    } catch (error) {
      console.error("Erreur commande :", error);
      alert(error.message || "Impossible d'enregistrer votre commande.");
    }
  };

  return (
    <section className="checkout" id="commande">
      <p className="checkout-subtitle">
        LUMÉA BEAUTY
      </p>

      <h2>Finaliser votre commande</h2>

      <div className="order-summary">
        <h3>Récapitulatif de votre commande</h3>

        {cart.length === 0 ? (
          <p>Votre panier est vide.</p>
        ) : (
          cart.map((item) => (
            <div className="order-item" key={item.id}>
              <span>{item.name} × {item.quantity}</span>
              <span>{item.price * item.quantity} MAD</span>
            </div>
          ))
        )}

        <strong>
          Total : {
            cart.reduce(
              (sum, item) => sum + item.price * item.quantity,
              0
            )
          } MAD
        </strong>
      </div>

      <form className="checkout-form" onSubmit={handleSubmit}>
        <input
          type="text"
          name="customer_name"
          placeholder="Nom complet"
          required
        />

        <input
          type="email"
          name="customer_email"
          placeholder="Adresse email"
          required
        />

        <input
          type="tel"
          name="customer_phone"
          placeholder="Numéro de téléphone"
          pattern="[0-9]{10}"
          title="Veuillez entrer un numéro de téléphone de 10 chiffres"
          maxLength="10"
          required
        />

        <input
          type="text"
          name="address"
          placeholder="Adresse de livraison"
          required
        />

        <select name="city" required defaultValue="">
          <option value="" disabled>
            Choisir la ville
          </option>
          <option value="Meknès">Meknès</option>
          <option value="Fès">Fès</option>
          <option value="Casablanca">Casablanca</option>
          <option value="Rabat">Rabat</option>
          <option value="Marrakech">Marrakech</option>
          <option value="Tanger">Tanger</option>
        </select>

        <div className="payment-section">
          <h3>Mode de paiement</h3>

          <label>
            <input
              type="radio"
              name="payment"
              value="cash"
              defaultChecked
              required
            />
            Paiement à la livraison
          </label>

          <label>
            <input
              type="radio"
              name="payment"
              value="simulation"
              required
            />
            Paiement de démonstration
          </label>
        </div>

        <button type="submit">
          Confirmer la commande
        </button>
      </form>
    </section>
  );
}

export default Checkout;
