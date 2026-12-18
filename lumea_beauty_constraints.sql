USE lumea_beauty;

ALTER TABLE products
ADD CONSTRAINT chk_product_price
CHECK (price >= 0);

ALTER TABLE order_items
ADD CONSTRAINT chk_order_quantity
CHECK (quantity > 0);

ALTER TABLE reviews
ADD CONSTRAINT chk_review_rating
CHECK (rating BETWEEN 1 AND 5);
