function Contact() {
  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Merci pour votre message ! La fonctionnalité d'envoi sera bientôt disponible.");
  };

  return (
    <section className="contact" id="contact">
      <p className="contact-subtitle">
        RESTONS EN CONTACT
      </p>

      <h2>Contactez-nous</h2>

      <p className="contact-description">
        Une question sur nos produits ou nos soins ?
        Nous serons ravis de vous répondre.
      </p>

      <form className="contact-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Votre nom"
          required
        />

        <input
          type="email"
          placeholder="Votre adresse email"
          required
        />

        <textarea
          placeholder="Votre message"
          rows="5"
          required
        />

        <button type="submit">
          Envoyer le message
        </button>
      </form>
    </section>
  );
}

export default Contact;