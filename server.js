
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const db = require("./db");
const { verifyToken, verifyAdmin } = require("./authMiddleware");

const app = express();

app.use(cors());
app.use(express.json());

// =====================================
// ROUTE PRINCIPALE
// =====================================

app.get("/", (req, res) => {
  res.send("Bienvenue sur LUMÉA BEAUTY API !");
});

app.post("/test", (req, res) => {
  res.json({
    message: "Test réussi !",
    data: req.body
  });
});

// =====================================
// PRODUITS
// =====================================

app.get("/api/produits", (req, res) => {
  db.query(
    `SELECT products.*, categories.name AS category
     FROM products
     JOIN categories ON products.category_id = categories.id`,
    (err, results) => {
      if (err) {
        console.log(err);
        return res.status(500).json({
          message: "Erreur lors de la récupération des produits"
        });
      }

      res.json(results);
    }
  );
});

// =====================================
// INSCRIPTION
// =====================================

app.post("/api/register", async (req, res) => {
  try {
    const { full_name, email, password, phone, address } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({
        message: "Veuillez remplir les champs obligatoires"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Le mot de passe doit contenir au moins 8 caractères"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    db.query(
      `INSERT INTO users
       (full_name, email, password, phone, address)
       VALUES (?, ?, ?, ?, ?)`,
      [
        full_name.trim(),
        email.trim(),
        hashedPassword,
        phone || null,
        address || null
      ],
      (err) => {
        if (err) {
          if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
              message: "Cet email est déjà utilisé"
            });
          }

          console.log(err);
          return res.status(500).json({
            message: "Erreur lors de l'inscription"
          });
        }

        res.status(201).json({
          message: "Inscription réussie"
        });
      }
    );
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Erreur serveur"
    });
  }
});

// =====================================
// CONNEXION
// =====================================

app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Veuillez saisir votre email et mot de passe"
    });
  }

  db.query(
    `SELECT id, full_name, email, password, role
     FROM users
     WHERE email = ?`,
    [email.trim()],
    async (err, results) => {
      if (err) {
        console.log(err);
        return res.status(500).json({
          message: "Erreur serveur"
        });
      }

      if (results.length === 0) {
        return res.status(401).json({
          message: "Email ou mot de passe incorrect"
        });
      }

      const user = results[0];

      try {
        const passwordMatch = await bcrypt.compare(
          password,
          user.password
        );

        if (!passwordMatch) {
          return res.status(401).json({
            message: "Email ou mot de passe incorrect"
          });
        }

        const token = jwt.sign(
          {
            id: user.id,
            email: user.email,
            role: user.role
          },
          process.env.JWT_SECRET,
          { expiresIn: "2h" }
        );

        res.json({
          message: "Connexion réussie",
          token,
          user: {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            role: user.role
          }
        });
      } catch (error) {
        console.log(error);
        res.status(500).json({
          message: "Erreur lors de la connexion"
        });
      }
    }
  );
});

// =====================================
// DASHBOARD ADMIN
// =====================================

app.get(
  "/api/admin/dashboard",
  verifyToken,
  verifyAdmin,
  (req, res) => {
    res.json({
      message: "Bienvenue dans le Dashboard Admin !",
      user: req.user
    });
  }
);

// =====================================
// AJOUTER UN PRODUIT
// =====================================

app.post(
  "/api/admin/produits",
  verifyToken,
  verifyAdmin,
  (req, res) => {
    const {
      name,
      description,
      price,
      stock,
      image,
      category_id
    } = req.body;

    if (
      !name ||
      !description ||
      !image ||
      price === undefined ||
      stock === undefined ||
      category_id === undefined
    ) {
      return res.status(400).json({
        message: "Veuillez remplir tous les champs"
      });
    }

    const productPrice = Number(price);
    const productStock = Number(stock);
    const productCategory = Number(category_id);

    if (
      !Number.isFinite(productPrice) ||
      productPrice < 0 ||
      !Number.isInteger(productStock) ||
      productStock < 0 ||
      !Number.isInteger(productCategory) ||
      productCategory <= 0
    ) {
      return res.status(400).json({
        message: "Prix, stock ou catégorie invalide"
      });
    }

    db.query(
      `INSERT INTO products
       (name, description, price, stock, image, category_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        description.trim(),
        productPrice,
        productStock,
        image.trim(),
        productCategory
      ],
      (err, result) => {
        if (err) {
          console.log(err);
          return res.status(500).json({
            message: "Erreur lors de l'ajout du produit"
          });
        }

        res.status(201).json({
          message: "Produit ajouté avec succès",
          productId: result.insertId
        });
      }
    );
  }
);

// =====================================
// MODIFIER UN PRODUIT
// =====================================

app.put(
  "/api/admin/produits/:id",
  verifyToken,
  verifyAdmin,
  (req, res) => {
    const { id } = req.params;

    const {
      name,
      description,
      price,
      stock,
      image,
      category_id
    } = req.body;

    if (
      !name ||
      !description ||
      !image ||
      price === undefined ||
      stock === undefined ||
      category_id === undefined
    ) {
      return res.status(400).json({
        message: "Veuillez remplir tous les champs"
      });
    }

    const productPrice = Number(price);
    const productStock = Number(stock);
    const productCategory = Number(category_id);

    if (
      !Number.isFinite(productPrice) ||
      productPrice < 0 ||
      !Number.isInteger(productStock) ||
      productStock < 0 ||
      !Number.isInteger(productCategory) ||
      productCategory <= 0
    ) {
      return res.status(400).json({
        message: "Prix, stock ou catégorie invalide"
      });
    }

    db.query(
      `UPDATE products
       SET name = ?, description = ?, price = ?,
           stock = ?, image = ?, category_id = ?
       WHERE id = ?`,
      [
        name.trim(),
        description.trim(),
        productPrice,
        productStock,
        image.trim(),
        productCategory,
        id
      ],
      (err, result) => {
        if (err) {
          console.log(err);
          return res.status(500).json({
            message: "Erreur lors de la modification du produit"
          });
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: "Produit introuvable"
          });
        }

        res.json({
          message: "Produit modifié avec succès"
        });
      }
    );
  }
);

// =====================================
// SUPPRIMER UN PRODUIT
// =====================================

app.delete(
  "/api/admin/produits/:id",
  verifyToken,
  verifyAdmin,
  (req, res) => {
    const { id } = req.params;

    db.query(
      "DELETE FROM products WHERE id = ?",
      [id],
      (err, result) => {
        if (err) {
          console.log(err);
          return res.status(500).json({
            message: "Erreur lors de la suppression"
          });
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: "Produit introuvable"
          });
        }

        res.json({
          message: "Produit supprimé avec succès"
        });
      }
    );
  }
);

// =====================================
// CRÉER UNE COMMANDE
// =====================================

app.post("/api/commandes", async (req, res) => {
  const {
    items,
    customer_name,
    customer_email,
    customer_phone,
    shipping_address,
    payment_method
  } = req.body;

  if (
    !customer_name?.trim() ||
    !customer_email?.trim() ||
    !customer_phone?.trim() ||
    !shipping_address?.trim() ||
    !Array.isArray(items) ||
    items.length === 0 ||
    !["cash", "simulation"].includes(payment_method)
  ) {
    return res.status(400).json({
      message: "Veuillez remplir toutes les informations de commande"
    });
  }

  const groupedItems = new Map();

  for (const item of items) {
    const productId = Number(item.product_id);
    const quantity = Number(item.quantity);

    if (
      !Number.isInteger(productId) ||
      productId <= 0 ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      return res.status(400).json({
        message: "Produit ou quantité invalide"
      });
    }

    groupedItems.set(
      productId,
      (groupedItems.get(productId) || 0) + quantity
    );
  }

  let userId = null;
  const authHeader = req.headers.authorization;

  if (authHeader) {
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentification invalide"
      });
    }

    try {
      const decoded = jwt.verify(
        authHeader.split(" ")[1],
        process.env.JWT_SECRET
      );

      userId = decoded.id;
    } catch (error) {
      return res.status(401).json({
        message: "Session invalide ou expirée. Veuillez vous reconnecter."
      });
    }
  }

  let connection;

  try {
    connection = await new Promise((resolve, reject) => {
      db.getConnection((err, conn) => {
        if (err) reject(err);
        else resolve(conn);
      });
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Impossible de contacter la base de données"
    });
  }

  const query = (sql, values = []) =>
    new Promise((resolve, reject) => {
      connection.query(sql, values, (err, results) => {
        if (err) reject(err);
        else resolve(results);
      });
    });

  let transactionStarted = false;

  try {
    await new Promise((resolve, reject) => {
      connection.beginTransaction((err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    transactionStarted = true;

    let totalPrice = 0;
    const orderProducts = [];

    for (const [productId, quantity] of groupedItems) {
      const rows = await query(
        `SELECT id, name, price, stock
         FROM products
         WHERE id = ?
         FOR UPDATE`,
        [productId]
      );

      if (rows.length === 0) {
        throw new Error(`Produit introuvable : ${productId}`);
      }

      const product = rows[0];

      if (Number(product.stock) < quantity) {
        throw new Error(
          `Stock insuffisant pour le produit : ${product.name}`
        );
      }

      const unitPrice = Number(product.price);
      totalPrice += unitPrice * quantity;

      orderProducts.push({
        id: product.id,
        quantity,
        price: unitPrice
      });
    }

    const orderResult = await query(
      `INSERT INTO orders
       (user_id, customer_name, customer_email, customer_phone,
        total_price, status, payment_method, shipping_address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        customer_name.trim(),
        customer_email.trim(),
        customer_phone.trim(),
        totalPrice,
        "Pending",
        payment_method,
        shipping_address.trim()
      ]
    );

    const orderId = orderResult.insertId;

    for (const item of orderProducts) {
      await query(
        `INSERT INTO order_items
         (order_id, product_id, quantity, unit_price)
         VALUES (?, ?, ?, ?)`,
        [
          orderId,
          item.id,
          item.quantity,
          item.price
        ]
      );

      await query(
        `UPDATE products
         SET stock = stock - ?
         WHERE id = ?`,
        [item.quantity, item.id]
      );
    }

    await new Promise((resolve, reject) => {
      connection.commit((err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    transactionStarted = false;

    res.status(201).json({
      message: "Votre commande a été enregistrée avec succès !",
      orderId,
      total_price: totalPrice
    });

  } catch (error) {
    if (transactionStarted) {
      await new Promise((resolve) => {
        connection.rollback(() => resolve());
      });
    }

    console.log(error);

    res.status(400).json({
      message: error.message || "Erreur lors de la création de la commande"
    });

  } finally {
    connection.release();
  }
});

// =====================================
// AFFICHER LES COMMANDES ADMIN
// =====================================

app.get(
  "/api/admin/commandes",
  verifyToken,
  verifyAdmin,
  (req, res) => {
    db.query(
      `SELECT
        orders.id,
        orders.user_id,
        COALESCE(users.full_name, orders.customer_name) AS customer_name,
        COALESCE(users.email, orders.customer_email) AS customer_email,
        orders.customer_phone,
        orders.total_price,
        orders.status,
        orders.payment_method,
        orders.shipping_address,
        orders.created_at
       FROM orders
       LEFT JOIN users ON orders.user_id = users.id
       ORDER BY orders.created_at DESC`,
      (err, results) => {
        if (err) {
          console.log(err);
          return res.status(500).json({
            message: "Erreur lors de la récupération des commandes"
          });
        }

        res.json(results);
      }
    );
  }
);

// =====================================
// MODIFIER LE STATUT D'UNE COMMANDE
// =====================================

app.put(
  "/api/admin/commandes/:id/status",
  verifyToken,
  verifyAdmin,
  (req, res) => {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Shipped",
      "Delivered"
    ];

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Identifiant de commande invalide."
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Statut invalide."
      });
    }

    db.query(
      "UPDATE orders SET status = ? WHERE id = ?",
      [status, orderId],
      (err, result) => {
        if (err) {
          console.log(err);
          return res.status(500).json({
            message: "Erreur lors de la mise à jour du statut."
          });
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: "Commande introuvable."
          });
        }

        res.json({
          message: "Statut mis à jour avec succès.",
          status
        });
      }
    );
  }
);

// =====================================
// OUTILS DE RECHERCHE POUR L'AI
// =====================================

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function findProductsByKeywords(message, products) {
  const normalizedMessage = normalizeText(message);

  const intentRules = [
    {
      queryPattern: /\b(hydrat\w*|hydrate\w*|moistur\w*)\b/,
      productPattern: /hydrat|moistur/
    },
    {
      queryPattern: /\b(nettoy\w*|nettoyage|cleanser|cleaning)\b/,
      productPattern: /nettoy|cleanser|cleaning/
    },
    {
      queryPattern: /\b(masque|masques|mask|masks)\b/,
      productPattern: /masque|mask/
    },
    {
      queryPattern: /\b(serum|serums)\b/,
      productPattern: /serum/
    },
    {
      queryPattern: /\b(solair\w*|spf|soleil|protection solaire)\b/,
      productPattern: /solair|spf|protection solaire/
    },
    {
      queryPattern: /\b(creme|cremes|cream|creams)\b/,
      productPattern: /creme|cream/
    }
  ];

  const activeRules = intentRules.filter((rule) =>
    rule.queryPattern.test(normalizedMessage)
  );

  if (activeRules.length > 0) {
    const matchingProducts = products
      .map((product) => {
        const productText = normalizeText(
          `${product.name} ${product.category} ${product.description}`
        );

        const matchesAllIntents = activeRules.every((rule) =>
          rule.productPattern.test(productText)
        );

        let score = 0;

        activeRules.forEach((rule) => {
          if (rule.productPattern.test(normalizeText(product.name))) {
            score += 5;
          }

          if (rule.productPattern.test(normalizeText(product.category))) {
            score += 4;
          }

          if (rule.productPattern.test(normalizeText(product.description))) {
            score += 2;
          }
        });

        return { product, score, matchesAllIntents };
      })
      .filter((item) => item.matchesAllIntents)
      .sort((a, b) => b.score - a.score);

    return {
      intentMatched: true,
      products: matchingProducts
        .slice(0, 3)
        .map((item) => item.product)
    };
  }

  const ignoredWords = new Set([
    "bonjour", "bonsoir", "salut", "merci",
    "quels", "quelles", "quel", "quelle",
    "produit", "produits", "proposez", "proposer",
    "avez", "vous", "chez", "donnez", "donne",
    "moi", "leurs", "leur", "avec", "pour",
    "dans", "plus", "exact", "exacts", "prix",
    "noms", "sont", "notre", "votre", "liste",
    "soin", "soins", "beaute", "peau",
    "recherche", "cherche", "pouvez", "aider",
    "aide", "besoin", "routine", "faire",
    "comment", "avoir"
  ]);

  const words = normalizedMessage
    .split(/[^a-z0-9]+/)
    .filter((word) =>
      word.length >= 4 && !ignoredWords.has(word)
    );

  const scoredProducts = products.map((product) => {
    const nameWords = normalizeText(product.name).split(/[^a-z0-9]+/);
    const categoryWords = normalizeText(product.category).split(/[^a-z0-9]+/);
    const descriptionWords = normalizeText(product.description).split(/[^a-z0-9]+/);

    let score = 0;

    for (const queryWord of words) {
      const matches = (candidate) => {
        if (!candidate) return false;
        if (candidate === queryWord) return true;

        const commonLength = Math.min(
          candidate.length,
          queryWord.length,
          6
        );

        return (
          commonLength >= 5 &&
          candidate.slice(0, commonLength) ===
            queryWord.slice(0, commonLength)
        );
      };

      if (nameWords.some(matches)) score += 5;
      if (categoryWords.some(matches)) score += 4;
      if (descriptionWords.some(matches)) score += 2;
    }

    return { product, score };
  });

  return {
    intentMatched: false,
    products: scoredProducts
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((item) => item.product)
  };
}

// =====================================
// LUMÉA AI BEAUTY ASSISTANT
// =====================================

app.post("/api/ai/assistant", async (req, res) => {
  const message =
    typeof req.body.message === "string"
      ? req.body.message.trim()
      : "";

  if (!message || message.length > 1000) {
    return res.status(400).json({
      message: "Veuillez saisir un message valide (1000 caractères maximum)."
    });
  }

  db.query(
    `SELECT
       products.id,
       products.name,
       products.description,
       products.price,
       products.stock,
       products.image,
       categories.name AS category
     FROM products
     LEFT JOIN categories ON products.category_id = categories.id
     WHERE products.stock > 0
     ORDER BY products.id DESC
     LIMIT 40`,
    async (err, products) => {
      if (err) {
        console.log(err);
        return res.status(500).json({
          message: "Impossible de récupérer les produits."
        });
      }

      const catalog = products.map((product) =>
        `ID: ${product.id}
Nom exact: ${product.name}
Catégorie: ${product.category || "Soin"}
Description officielle: ${product.description}
Prix exact: ${Number(product.price).toFixed(2)} MAD
Stock disponible: ${product.stock}`
      ).join("\n\n");

      const keywordResult = findProductsByKeywords(
        message,
        products
      );

      let aiProductIds = [];

      try {
        const response = await fetch(
          "http://127.0.0.1:11434/api/chat",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              model: "gemma3:1b",
              stream: false,
              format: "json",
              messages: [
                {
                  role: "system",
                  content: `Tu es LUMÉA AI Beauty Assistant, l'assistant officiel de LUMÉA BEAUTY.

Réponds toujours en français avec un ton élégant et professionnel.

CATALOGUE OFFICIEL :
${catalog}

Comprends la demande de la cliente et sélectionne au maximum 3 produits pertinents.
Utilise uniquement les ID présents dans le catalogue.
N'invente jamais de produit, de prix, d'ingrédient ou de propriété.
Ne donne aucun diagnostic médical.

Réponds uniquement avec un JSON valide :
{
  "reply": "Une courte phrase polie, sans nombre de produits ni prix.",
  "product_ids": [1, 2]
}

Si aucun produit ne correspond, product_ids doit être une liste vide.`
                },
                {
                  role: "user",
                  content: message
                }
              ],
              options: {
                temperature: 0.2
              }
            }),
            signal: AbortSignal.timeout(120000)
          }
        );

        const data = await response.json();

        if (response.ok && typeof data.message?.content === "string") {
          try {
            const aiResult = JSON.parse(data.message.content);

            aiProductIds = Array.isArray(aiResult.product_ids)
              ? aiResult.product_ids
              : [];
          } catch (parseError) {
            console.log(
              "Réponse JSON invalide de Gemma:",
              data.message.content
            );
          }
        } else {
          console.log("Erreur Ollama:", data);
        }
      } catch (error) {
        console.log("LUMÉA AI error:", error.message);
      }

      let selectedProducts = [];

      if (keywordResult.intentMatched) {
        // Pour une catégorie précise, MySQL détermine les produits.
        selectedProducts = keywordResult.products;
      } else {
        // Pour les demandes générales, vérifier les IDs choisis par Gemma.
        const validIds = [
          ...new Set(
            aiProductIds
              .map(Number)
              .filter((id) =>
                Number.isSafeInteger(id) && id > 0
              )
          )
        ].slice(0, 3);

        selectedProducts = validIds
          .map((id) =>
            products.find(
              (product) => Number(product.id) === id
            )
          )
          .filter(Boolean);

        if (selectedProducts.length === 0) {
          selectedProducts = keywordResult.products;
        }
      }

      // Supprimer les doublons et limiter à 3 produits.
      selectedProducts = [
        ...new Map(
          selectedProducts.map((product) => [
            Number(product.id),
            product
          ])
        ).values()
      ].slice(0, 3);

      // Le serveur calcule le nombre exact des produits.
      let answer;

      if (selectedProducts.length > 0) {
        const count = selectedProducts.length;
        const productWord = count === 1 ? "produit" : "produits";

        const productDetails = selectedProducts.map(
          (product, index) =>
            `${index + 1}. ${product.name}
Prix : ${Number(product.price).toFixed(2)} MAD
Description : ${product.description}`
        );

        answer =
          `Avec plaisir ! Voici ${count} ${productWord} de notre catalogue correspondant à votre recherche :\n\n` +
          productDetails.join("\n\n");
      } else {
        answer =
          "Je n'ai pas trouvé de produit correspondant exactement à votre demande dans notre catalogue. Vous pouvez me préciser le type de soin recherché : masque, nettoyant, sérum, crème hydratante ou protection solaire ?";
      }

      res.json({
        answer,
        products: selectedProducts.map((product) => ({
          id: product.id,
          name: product.name,
          description: product.description,
          price: Number(product.price),
          stock: product.stock,
          image: product.image,
          category: product.category
        }))
      });
    }
  );
});

// =====================================
// DÉMARRER LE SERVEUR
// =====================================

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
