
import { useEffect, useState } from "react";

const API_URL = "http://localhost:5001/api/produits";

// Images locales des produits

const demoProducts = [
  { id: 1, name: "Masque Vitamine C", price: 35, category: "Masques Visage" },
  { id: 2, name: "Masque Hydratant", price: 29, category: "Masques Visage" },
  { id: 3, name: "Nettoyant Doux", price: 65, category: "Nettoyants" },
  { id: 4, name: "Serum Visage", price: 89, category: "Serums" },
  { id: 5, name: "Gommage visage", price: 139, category: "Nettoyants" },
  { id: 6, name: "Masque en tissu", price: 49, category: "Masques Visage" },
  { id: 7, name: "Masque Eclat", price: 59, category: "Masques Visage" },
  { id: 8, name: "Serum Vitamine C", price: 199, category: "Serums" },
  { id: 9, name: "Masque Argile Rose", price: 99, category: "Masques Visage" },
  { id: 10, name: "Creme Hydratante", price: 129, category: "Crèmes Hydratantes" },
  { id: 13, name: "Crème Solaire SPF 50", price: 150, category: "Protection solaire" },
  { id: 14, name: "Sérum Acide Hyaluronique", price: 120, category: "Serums" },
];

const demoProducts = [
  {
    id: 1,
    name: "Masque Vitamine C",
    price: 35,
    category: "Catégorie 1",
  },
  {
    id: 2,
    name: "Masque Hydratant",
    price: 29,
    category: "Catégorie 1",
  },
  {
    id: 3,
    name: "Nettoyant Doux",
    price: 65,
    category: "Catégorie 2",
  },
  {
    id: 4,
    name: "Serum Visage",
    price: 89,
    category: "Catégorie 3",
  },
];
function Products({ cart, setCart }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Toutes");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

 
useEffect(() => {
  fetch(API_URL)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Erreur lors du chargement des produits");
      }
      return response.json();
    })
    .then((data) => {
      setProducts(data);
      setLoading(false);
    })
    .catch((err) => {
      console.error(err);
      setProducts(demoProducts);
      setLoading(false);
    });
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
