import { useEffect, useState } from "react";



// Images locales des produits
const data = [
  { id: 1, name: "Masque Vitamine C", price: 150, category: "Masques", description: "Masque éclat vitamine C" },
  { id: 2, name: "Masque Hydratant", price: 120, category: "Masques", description: "Masque hydratant intense" },
  { id: 3, name: "Nettoyant Doux", price: 90, category: "Nettoyants", description: "Nettoyant doux pour le visage" },
  { id: 4, name: "Sérum Visage", price: 180, category: "Sérums", description: "Sérum pour un teint lumineux" },
  { id: 5, name: "Gommage Visage", price: 70, category: "Soins", description: "Gommage doux pour le visage" },
  { id: 6, name: "Masque Tissu", price: 60, category: "Masques", description: "Masque tissu hydratant" },
  { id: 7, name: "Masque Éclat", price: 85, category: "Masques", description: "Masque pour l'éclat" },
  { id: 8, name: "Sérum Vitamine C", price: 190, category: "Sérums", description: "Sérum vitamine C" },
  { id: 9, name: "Masque Argile Rose", price: 80, category: "Masques", description: "Masque à l'argile rose" },
  { id: 10, name: "Crème Hydratante", price: 130, category: "Crèmes", description: "Crème hydratante" },
  { id: 13, name: "Crème Solaire SPF 50", price: 140, category: "Crèmes", description: "Protection solaire SPF 50" },
  { id: 14, name: "Sérum Acide Hyaluronique", price: 200, category: "Sérums", description: "Sérum hydratant intense" },
  { id: 15, name: "Masque Aloe Vera", price: 75, category: "Masques", description: "Masque apaisant aloe vera" },
];
function Products({ cart, setCart }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Toutes");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

 useEffect(() => {
  const data = [
    { id: 1, nom: "Sérum Éclat", prix: 150, description: "Sérum pour un teint lumineux" },
    { id: 2, nom: "Crème Hydratante", prix: 120, description: "Crème hydratante pour tous types de peau" },
    { id: 3, nom: "Huile d'Argan", prix: 90, description: "Huile d'argan naturelle" },
    { id: 4, nom: "Masque Visage", prix: 80, description: "Masque purifiant" },
    { id: 5, nom: "Eau de Rose", prix: 60, description: "Eau de rose tonifiante" },
    { id: 6, nom: "Gommage Doux", prix: 70, description: "Gommage doux pour le visage" },
    { id: 7, nom: "Crème Nuit", prix: 130, description: "Crème de nuit réparatrice" },
    { id: 8, nom: "Lotion Corps", prix: 100, description: "Lotion hydratante pour le corps" },
    { id: 9, nom: "Baume Lèvres", prix: 40, description: "Baume nourrissant" },
    { id: 10, nom: "Coffret Beauté", prix: 250, description: "Coffret complet LUMEA" },
  ];
  setProducts(data);
  setLoading(false);
}, []);

  const addToCart = (product) => {
    setCart((currentCart) => {
      const existingProduct = currentCart.find(
        (item) => item.id === product.id
      );

      if (existingProduct) {
        return currentCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentCart, { ...product, quantity: 1 }];
    });
  };

  const categories = [
    "Toutes",
    ...new Set(products.map((product) => product.category)),
  ];

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "Toutes" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <section className="products" id="produits">
      <p className="products-subtitle">NOTRE SÉLECTION</p>
      <h2>Nos produits populaires</h2>

      <div className="cart-info">
        🛒 Panier : {cart.length} produit(s)
      </div>

      <input
        type="text"
        className="search-input"
        placeholder="Rechercher un produit..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="category-filters">
        {categories.map((item) => (
          <button
            key={item}
            className={category === item ? "active-filter" : ""}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {loading && <p>Chargement des produits...</p>}
      {error && <p className="error-message">{error}</p>}

      {!loading && !error && (
        <div className="products-grid">
          {filteredProducts.map((product) => (
            <div className="product-card" key={product.id}>
              <img
                src={productImages[product.id]}
                alt={product.name}
                className="product-photo"
              />

              <h3>{product.name}</h3>
              <p>{product.category}</p>

              <strong>
                {Number(product.price).toFixed(2)} MAD
              </strong>

              <button
                className="add-cart-btn lumea-soft-button"
                onClick={() => addToCart(product)}
              >
                Ajouter au panier
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="cart-list">
        <h3>Votre panier</h3>

        {cart.length === 0 ? (
          <p>Votre panier est vide.</p>
        ) : (
          cart.map((item) => (
            <div className="cart-item" key={item.id}>
              <p>
                {item.name} - {item.price} MAD × {item.quantity}
              </p>

              <div className="quantity-controls">
                <button
                  onClick={() =>
                    setCart((currentCart) =>
                      currentCart.map((product) =>
                        product.id === item.id
                          ? {
                              ...product,
                              quantity: product.quantity + 1,
                            }
                          : product
                      )
                    )
                  }
                >
                  +
                </button>

                <span>{item.quantity}</span>

                <button
                  onClick={() =>
                    setCart((currentCart) =>
                      currentCart.map((product) =>
                        product.id === item.id
                          ? {
                              ...product,
                              quantity: Math.max(
                                1,
                                product.quantity - 1
                              ),
                            }
                          : product
                      )
                    )
                  }
                >
                  -
                </button>
              </div>

              <button
                className="remove-btn"
                onClick={() =>
                  setCart((currentCart) =>
                    currentCart.filter(
                      (product) => product.id !== item.id
                    )
                  )
                }
              >
                Supprimer
              </button>
            </div>
          ))
        )}

        <strong>
          Total :{" "}
          {cart
            .reduce(
              (sum, item) =>
                sum + Number(item.price) * item.quantity,
              0
            )
            .toFixed(2)}{" "}
          MAD
        </strong>

        <button
          className="clear-cart-btn"
          onClick={() => setCart([])}
          disabled={cart.length === 0}
        >
          Vider le panier
        </button>
      </div>
    </section>
  );
}

export default Products;

