```jsx
import { useState } from "react";

const demoProducts = [
  { id: 1, name: "Masque Vitamine C", description: "Masque visage pour une routine eclat", price: 35, stock: 20, image: "masque-vitamine-c.jpg", category: "Masques Visage" },
  { id: 2, name: "Masque Hydratant", description: "Masque pour une routine hydratante", price: 29, stock: 15, image: "masque-hydratant.jpg", category: "Masques Visage" },
  { id: 3, name: "Nettoyant Doux", description: "Nettoyant visage quotidien", price: 65, stock: 12, image: "nettoyant-doux.jpg", category: "Nettoyants" },
  { id: 4, name: "Serum Visage", description: "Serum pour le soin quotidien", price: 89, stock: 10, image: "serum-visage.jpg", category: "Serums" },
  { id: 5, name: "Gommage visage", description: "Gommage doux pour nettoyer et exfolier la peau", price: 139, stock: 20, image: "gommage-visage.jpg", category: "Nettoyants" },
  { id: 6, name: "Masque en tissu", description: "Masque hydratant pour une peau douce", price: 49, stock: 30, image: "masque-tissu.jpg", category: "Masques Visage" },
  { id: 7, name: "Masque Eclat", description: "Masque pour une routine eclat et soin du visage", price: 59, stock: 25, image: "masque-eclat.jpg", category: "Masques Visage" },
  { id: 8, name: "Serum Vitamine C", description: "Serum pour une routine de soin quotidienne", price: 199, stock: 15, image: "serum-vitamine-c.jpg", category: "Serums" },
  { id: 9, name: "Masque Argile Rose", description: "Masque a l argile rose pour le soin du visage", price: 99, stock: 20, image: "masque-argile-rose.jpg", category: "Masques Visage" },
  { id: 10, name: "Creme Hydratante", description: "Creme pour hydrater et prendre soin de la peau", price: 129, stock: 17, image: "creme-hydratante.jpg", category: "Crèmes Hydratantes" },
  { id: 13, name: "Crème Solaire SPF 50", description: "Protection solaire SPF 50 pour protéger la peau", price: 150, stock: 19, image: "creme-solaire-spf-50.jpg", category: "Protection solaire" },
  { id: 14, name: "Sérum Acide Hyaluronique", description: "Sérum léger à absorption rapide, enrichi en vitamines et antioxydants pour une hydratation intense", price: 120, stock: 20, image: "serum-acide-hyaluronique.jpg", category: "Serums" },
];

function Products({ cart, setCart }) {
  const [products] = useState(demoProducts);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Toutes");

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

      <div className="products-grid">
        {filteredProducts.map((product) => (
          <div className="product-card" key={product.id}>
            <img
              src={"/images/" + product.image}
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
                          ? { ...product, quantity: product.quantity + 1 }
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
                              quantity: Math.max(1, product.quantity - 1),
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
```
