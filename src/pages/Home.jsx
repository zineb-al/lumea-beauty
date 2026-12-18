
import heroImage from "../assets/lumeo-hero.png";
import { Link } from "react-router-dom";

const popularProducts = [
  {
    id: 1,
    name: "Masque Vitamine C",
    price: 120,
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b",
  },
  {
    id: 2,
    name: "Masque Hydratant",
    price: 100,
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881",
  },
  {
    id: 3,
    name: "Nettoyant Doux",
    price: 85,
    image: "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8",
  },
  {
    id: 4,
    name: "Sérum Visage",
    price: 150,
    image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19",
  },
];

const categories = [
  {
    id: 1,
    name: "Masques Visage",
    description: "Pour une peau douce et éclatante",
  },
  {
    id: 2,
    name: "Nettoyants",
    description: "Pour nettoyer votre peau en douceur",
  },
  {
    id: 3,
    name: "Sérums",
    description: "Des soins ciblés pour votre peau",
  },
  {
    id: 4,
    name: "Crèmes Hydratantes",
    description: "Pour une hydratation quotidienne",
  },
];

function Home() {
  return (
    <main>
      <section
        style={{
          width: "100%",
          height: "92vh",
          backgroundColor: "#fdf2f4",
          paddingTop: "0px",
          position: "relative",
          overflow: "visible",
        }}
      >
        <img
          src={heroImage}
          alt="LUMÉA BEAUTY"
          style={{
            width: "100%",
            height: "auto",
            objectFit: "contain",
            objectPosition: "center",
            display: "block",
          }}
        />

        <Link
          to="/produits"
          className="lumea-soft-button hero-discover-button"
          style={{
            position: "absolute",
            bottom: "29%",
            left: "5.5%",
            zIndex: 10,
          }}
        >
          Découvrir maintenant
        </Link>
      </section>

      <section className="popular-section">
        <h1>salam </h1>
        <p className="section-subtitle">NOTRE SÉLECTION</p>
        <h2>Nos produits populaires</h2>

        <p className="section-description">
          Découvrez nos soins préférés pour prendre soin de votre peau.
        </p>

        <div className="popular-grid">
          {popularProducts.map((product) => (
            <div className="popular-card" key={product.id}>
              <img src={product.image} alt={product.name} />
              <h3>{product.name}</h3>
              <p>{product.price} MAD</p>

              <Link
                to="/produits"
                className="popular-btn lumea-soft-button"
              >
                Découvrir
              </Link>
            </div>
          ))}
        </div>

        <Link
          to="/produits"
          className="all-products-btn lumea-soft-button"
        >
          Voir tous les produits
        </Link>
      </section>

      <section className="categories-section">
        <p className="section-subtitle">EXPLOREZ NOS SOINS</p>
        <h2>Nos catégories</h2>

        <p className="section-description">
          Trouvez les soins adaptés à votre routine beauté.
        </p>

        <div className="categories-grid">
          {categories.map((category) => (
            <div className="category-card" key={category.id}>
              <h3>{category.name}</h3>
              <p>{category.description}</p>

              <Link
                to="/produits"
                className="category-btn lumea-soft-button"
              >
                Découvrir
              </Link>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default Home;
