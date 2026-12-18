
import { useEffect, useState } from "react";
import "./Admin.css";

const API_URL = "http://localhost:5001";

function Admin() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [updatingOrder, setUpdatingOrder] = useState(null);
const [orderSuccess, setOrderSuccess] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const token = localStorage.getItem("token");

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    image: "",
    category_id: "1"
  });

  const loadProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/api/produits`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error("Erreur lors du chargement des produits");
      }

      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadOrders = async () => {
    setOrdersLoading(true);
    setOrdersError("");

    try {
      const response = await fetch(
        `${API_URL}/api/admin/commandes`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Erreur lors du chargement des commandes"
        );
      }

      setOrders(data);
    } catch (err) {
      setOrdersError(err.message);
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        if (!token) {
          setError("Veuillez vous connecter en tant qu'administrateur.");
          setLoading(false);
          setOrdersLoading(false);
          return;
        }

        const response = await fetch(
          `${API_URL}/api/admin/dashboard`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Accès refusé");
        }

        await Promise.all([
          loadProducts(),
          loadOrders()
        ]);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        setOrdersLoading(false);
      }
    };

    checkAdmin();
  }, []);

const handleOrderStatusChange = (orderId, newStatus) => {
  setOrders((currentOrders) =>
    currentOrders.map((order) =>
      order.id === orderId
        ? { ...order, newStatus }
        : order
    )
  );
};

const updateOrderStatus = async (orderId) => {
  const order = orders.find((item) => item.id === orderId);

  if (!order) return;

  setUpdatingOrder(orderId);
  setOrderSuccess("");
  setOrdersError("");

  try {
    const response = await fetch(
      `${API_URL}/api/admin/commandes/${orderId}/status`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: order.newStatus || order.status || "Pending",
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Erreur de mise à jour");
    }

    setOrderSuccess(`Commande #${orderId} mise à jour avec succès.`);
    await loadOrders();
  } catch (err) {
    setOrdersError(err.message);
  } finally {
    setUpdatingOrder(null);
  }
};


  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setSuccess("");
    setFormError("");

    setForm({
      name: product.name || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      stock: String(product.stock ?? ""),
      image: product.image || "",
      category_id: String(product.category_id || "1")
    });

    document.getElementById("product-form")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  const cancelEdit = () => {
    setEditingId(null);

    setForm({
      name: "",
      description: "",
      price: "",
      stock: "",
      image: "",
      category_id: "1"
    });

    setSuccess("");
    setFormError("");
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Voulez-vous vraiment supprimer ce produit ?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `${API_URL}/api/admin/produits/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur lors de la suppression");
      }

      setSuccess(data.message);
      setError("");
      await loadProducts();

      if (editingId === id) {
        cancelEdit();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSuccess("");
    setFormError("");
    setSubmitting(true);

    try {
      const url = editingId
        ? `${API_URL}/api/admin/produits/${editingId}`
        : `${API_URL}/api/admin/produits`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Une erreur est survenue");
      }

      setSuccess(data.message);
      setEditingId(null);

      setForm({
        name: "",
        description: "",
        price: "",
        stock: "",
        image: "",
        category_id: "1"
      });

      await loadProducts();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const totalSales = orders.reduce(
    (sum, order) => sum + Number(order.total_price || 0),
    0
  );

  const pendingOrders = orders.filter(
    (order) => !order.status || order.status === "Pending"
  ).length;

  if (loading) {
    return (
      <div className="admin-loading">
        Chargement de votre espace...
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-error">
        <h2>Dashboard Admin</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">

      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="brand-name">LUMÉA</span>
          <span className="brand-subtitle">BEAUTY ADMIN</span>
        </div>

        <p className="sidebar-label">MENU PRINCIPAL</p>

        <nav className="admin-nav">
          <a href="#overview" className="nav-link active">
            <span>⌂</span> Dashboard
          </a>

          <a href="#product-form" className="nav-link">
            <span>＋</span> Ajouter un produit
          </a>

          <a href="#products" className="nav-link">
            <span>◇</span> Produits
          </a>

          <a href="#orders" className="nav-link">
            <span>▤</span> Commandes
          </a>
        </nav>

        <div className="sidebar-footer">
          <span className="sidebar-dot"></span>
          Espace administrateur
        </div>
      </aside>

      <main className="admin-main">

        <header className="admin-header">
          <div>
            <p className="header-eyebrow">LUMÉA BEAUTY / ADMINISTRATION</p>
            <h1>Dashboard</h1>
          </div>

          <div className="admin-profile">
            <div className="profile-avatar">L</div>
            <div>
              <strong>Administrateur</strong>
              <span>Espace de gestion</span>
            </div>
          </div>
        </header>

        <section id="overview" className="admin-welcome">
          <div>
            <p className="section-eyebrow">BIENVENUE CHEZ LUMÉA</p>
            <h2>Votre espace de gestion</h2>
            <p>
              Gérez vos produits et suivez vos commandes en toute simplicité.
            </p>
          </div>
          <div className="welcome-decoration">L</div>
        </section>

        <section className="admin-stats">
          <article className="stat-card">
            <div className="stat-icon">◇</div>
            <p>Total des produits</p>
            <h3>{products.length}</h3>
            <span>Produits enregistrés</span>
          </article>

          <article className="stat-card">
            <div className="stat-icon">▤</div>
            <p>Total des commandes</p>
            <h3>{orders.length}</h3>
            <span>Commandes reçues</span>
          </article>

          <article className="stat-card">
            <div className="stat-icon">◷</div>
            <p>En attente</p>
            <h3>{pendingOrders}</h3>
            <span>Commandes à traiter</span>
          </article>

          <article className="stat-card">
            <div className="stat-icon">✧</div>
            <p>Montant des commandes</p>
            <h3>{totalSales.toFixed(2)} <small>MAD</small></h3>
            <span>Total enregistré</span>
          </article>
        </section>

        <section id="product-form" className="admin-section">
          <div className="section-heading">
            <div>
              <p className="section-eyebrow">CATALOGUE</p>
              <h2>{editingId ? "Modifier le produit" : "Ajouter un produit"}</h2>
            </div>
          </div>

          {success && (
            <div className="admin-message success-message">
              {success}
            </div>
          )}

          {formError && (
            <div className="admin-message error-message">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="admin-form">

            <div className="form-field">
              <label>Nom du produit</label>
              <input
                type="text"
                name="name"
                placeholder="Ex : Crème hydratante"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label>Description</label>
              <textarea
                name="description"
                placeholder="Description du produit..."
                value={form.description}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-field">
                <label>Prix (MAD)</label>
                <input
                  type="number"
                  name="price"
                  placeholder="Prix"
                  value={form.price}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div className="form-field">
                <label>Stock</label>
                <input
                  type="number"
                  name="stock"
                  placeholder="Quantité"
                  value={form.stock}
                  onChange={handleChange}
                  min="0"
                  step="1"
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label>Chemin de l'image</label>
              <input
                type="text"
                name="image"
                placeholder="/images/produit.jpg"
                value={form.image}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label>Catégorie</label>
              <select
                name="category_id"
                value={form.category_id}
                onChange={handleChange}
                required
              >
                <option value="1">Masques Visage</option>
                <option value="2">Nettoyants</option>
                <option value="3">Serums</option>
                <option value="4">Crèmes Hydratantes</option>
                <option value="5">Protection solaire</option>
              </select>
            </div>

            <div className="form-actions">
              <button type="submit" disabled={submitting} className="primary-btn">
                {submitting
                  ? "Chargement..."
                  : editingId
                    ? "Enregistrer les modifications"
                    : "Ajouter le produit"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="secondary-btn"
                >
                  Annuler
                </button>
              )}
            </div>
          </form>
        </section>

        <section id="products" className="admin-section">
          <div className="section-heading">
            <div>
              <p className="section-eyebrow">VOTRE COLLECTION</p>
              <h2>Liste des produits</h2>
            </div>
            <span className="section-count">{products.length} produits</span>
          </div>

          <div className="admin-products">
            {products.length === 0 ? (
              <p className="empty-state">Aucun produit disponible.</p>
            ) : (
              products.map((product) => (
                <article className="product-admin-card" key={product.id}>
                  <div className="product-card-top">
                    <span className="product-category">
                      {product.category || "Produit"}
                    </span>
                    <span className="product-id">#{product.id}</span>
                  </div>

                  <h3>{product.name}</h3>

                  <p className="product-description">
                    {product.description}
                  </p>

                  <div className="product-details">
                    <div>
                      <span>Prix</span>
                      <strong>{Number(product.price).toFixed(2)} MAD</strong>
                    </div>
                    <div>
                      <span>Stock</span>
                      <strong>{product.stock}</strong>
                    </div>
                  </div>

                  <div className="product-actions">
                    <button
                      onClick={() => handleEdit(product)}
                      className="edit-btn"
                    >
                      Modifier
                    </button>

                    <button
                      onClick={() => handleDelete(product.id)}
                      className="delete-btn"
                    >
                      Supprimer
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        <section id="orders" className="admin-section">
          <div className="section-heading">
            <div>
              <p className="section-eyebrow">VENTES</p>
              <h2>Gestion des commandes</h2>
            </div>
            <span className="section-count">{orders.length} commandes</span>
          </div>
{orderSuccess && (
  <div className="admin-message success-message">
    {orderSuccess}
  </div>
)}
          {ordersLoading ? (
            <p className="empty-state">Chargement des commandes...</p>
          ) : ordersError ? (
            <p className="admin-message error-message">{ordersError}</p>
          ) : orders.length === 0 ? (
            <p className="empty-state">Aucune commande pour le moment.</p>
          ) : (
            <div className="orders-table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Commande</th>
                    <th>Client</th>
                    <th>Total</th>
                    <th>Paiement</th>
                    <th>Statut</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td className="order-number">#{order.id}</td>

                      <td>
                        <strong>{order.customer_name || "Client"}</strong>
                        <span className="table-subtext">
                          {order.customer_email || "Email non disponible"}
                        </span>
                        <span className="table-subtext">
                          {order.shipping_address}
                        </span>
                      </td>

                      <td className="order-price">
                        {Number(order.total_price).toFixed(2)} MAD
                      </td>

                      <td>{order.payment_method || "Non précisé"}</td>

                      
<td>
  <div className="order-status-control">
    <select
      value={order.newStatus || order.status || "Pending"}
      onChange={(e) =>
        handleOrderStatusChange(order.id, e.target.value)
      }
    >
      <option value="Pending">Pending</option>
      <option value="Confirmed">Confirmed</option>
      <option value="Shipped">Shipped</option>
      <option value="Delivered">Delivered</option>
    </select>

    <button
      type="button"
      className="edit-btn"
      onClick={() => updateOrderStatus(order.id)}
      disabled={
        updatingOrder === order.id ||
        (order.newStatus || order.status) === order.status
      }
    >
      {updatingOrder === order.id ? "..." : "Enregistrer"}
    </button>
  </div>

  <span className={`status-pill ${
    (order.newStatus || order.status) === "Delivered"
      ? "status-delivered"
      : (order.newStatus || order.status) === "Shipped"
        ? "status-shipped"
        : (order.newStatus || order.status) === "Confirmed"
          ? "status-confirmed"
          : "status-pending"
  }`}>
    {order.newStatus || order.status || "Pending"}
  </span>
</td>

                      <td>
                        {order.created_at
                          ? new Date(order.created_at).toLocaleDateString("fr-FR")
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="admin-footer">
          <strong>LUMÉA BEAUTY</strong>
          <span>Votre beauté, notre inspiration.</span>
        </footer>

      </main>
    </div>
  );
}

export default Admin;
