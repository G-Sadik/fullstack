CREATE TABLE products (id SERIAL PRIMARY KEY, name TEXT NOT NULL, price INT NOT NULL);
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  product_id INT NOT NULL REFERENCES products(id),
  status TEXT NOT NULL DEFAULT 'PENDING'
);
INSERT INTO products (name, price) VALUES
  ('Keyboard', 899), ('Mouse', 499), ('Headphones', 1499), ('Webcam', 1999);
