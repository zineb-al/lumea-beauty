create database lumea_beauty;
use lumea_beauty;
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT
);   
show tables;
INSERT INTO categories (name, description)
VALUES
('Masques Visage', 'Masques pour le soin du visage'),
('Nettoyants', 'Produits nettoyants pour la peau'),
('Serums', 'Serums pour le soin de la peau'),
('Crèmes Hydratantes', 'Crèmes pour hydrater la peau');
select * from categories;
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    stock INT DEFAULT 0,
    image VARCHAR(255),
    category_id INT,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);
INSERT INTO products
(name, description, price, stock, image, category_id)
VALUES
('Masque Vitamine C', 'Masque visage pour une routine eclat', 35.00, 20, 'masque-vitamine-c.jpg', 1),
('Masque Hydratant', 'Masque pour une routine hydratante', 29.00, 15, 'masque-hydratant.jpg', 1),
('Nettoyant Doux', 'Nettoyant visage quotidien', 65.00, 12, 'nettoyant-doux.jpg', 2),
('Serum Visage', 'Serum pour le soin quotidien', 89.00, 10, 'serum-visage.jpg', 3);
SELECT * FROM products;
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending',
    payment_method VARCHAR(50),
    shipping_address TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);
CREATE TABLE reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    rating INT NOT NULL,
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);
show tables;

