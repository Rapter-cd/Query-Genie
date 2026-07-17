-- Seed data for Northwind

INSERT INTO categories (category_id, category_name, description) VALUES
(1, 'Beverages', 'Soft drinks, coffees, teas, beers, and ales'),
(2, 'Condiments', 'Sweet and savory sauces, relishes, spreads, and seasonings'),
(3, 'Confections', 'Desserts, candies, and sweet breads'),
(4, 'Dairy Products', 'Cheeses'),
(5, 'Grains/Cereals', 'Breads, crackers, pasta, and cereal');

INSERT INTO suppliers (supplier_id, company_name, contact_name, city, country) VALUES
(1, 'Exotic Liquids', 'Charlotte Cooper', 'London', 'UK'),
(2, 'New Orleans Cajun Delights', 'Shelley Burke', 'New Orleans', 'USA'),
(3, 'Grandma Kelly''s Homestead', 'Regina Murphy', 'Ann Arbor', 'USA');

INSERT INTO products (product_id, product_name, supplier_id, category_id, unit_price, units_in_stock, discontinued) VALUES
(1, 'Chai', 1, 1, 18.00, 39, 0),
(2, 'Chang', 1, 1, 19.00, 17, 0),
(3, 'Aniseed Syrup', 1, 2, 10.00, 13, 0),
(4, 'Chef Anton''s Cajun Seasoning', 2, 2, 22.00, 53, 0),
(5, 'Chef Anton''s Gumbo Mix', 2, 2, 21.35, 0, 1);

INSERT INTO customers (customer_id, company_name, contact_name, city, country) VALUES
('ALFKI', 'Alfreds Futterkiste', 'Maria Anders', 'Berlin', 'Germany'),
('ANATR', 'Ana Trujillo Emparedados y helados', 'Ana Trujillo', 'México D.F.', 'Mexico'),
('ANTON', 'Antonio Moreno Taquería', 'Antonio Moreno', 'México D.F.', 'Mexico'),
('VINET', 'Vins et alcools Chevalier', 'Paul Henriot', 'Reims', 'France'),
('TOMSP', 'Toms Spezialitäten', 'Karin Josephs', 'Münster', 'Germany'),
('HANAR', 'Hanari Carnes', 'Mario Pontes', 'Rio de Janeiro', 'Brazil'),
('VICTE', 'Victuailles en stock', 'Mary Saveley', 'Lyon', 'France'),
('SUPRD', 'Suprêmes délices', 'Pascale Cartrain', 'Charleroi', 'Belgium');

INSERT INTO employees (employee_id, last_name, first_name, title, city, country) VALUES
(1, 'Davolio', 'Nancy', 'Sales Representative', 'Seattle', 'USA'),
(2, 'Fuller', 'Andrew', 'Vice President, Sales', 'Tacoma', 'USA'),
(3, 'Leverling', 'Janet', 'Sales Representative', 'Kirkland', 'USA'),
(4, 'Peacock', 'Margaret', 'Sales Representative', 'Redmond', 'USA'),
(5, 'Buchanan', 'Steven', 'Sales Manager', 'London', 'UK'),
(6, 'Suyama', 'Michael', 'Sales Representative', 'London', 'UK');

INSERT INTO shippers (shipper_id, company_name, phone) VALUES
(1, 'Speedy Express', '(503) 555-9831'),
(2, 'United Package', '(503) 555-3199'),
(3, 'Federal Shipping', '(503) 555-9931');

INSERT INTO orders (order_id, customer_id, employee_id, order_date, ship_via, freight, ship_country) VALUES
(10248, 'VINET', 5, '2023-07-04', 3, 32.38, 'France'),
(10249, 'TOMSP', 6, '2023-07-05', 1, 11.61, 'Germany'),
(10250, 'HANAR', 4, '2023-07-08', 2, 65.83, 'Brazil'),
(10251, 'VICTE', 3, '2023-07-08', 1, 41.34, 'France'),
(10252, 'SUPRD', 4, '2023-07-09', 2, 51.30, 'Belgium');

INSERT INTO order_details (order_id, product_id, unit_price, quantity, discount) VALUES
(10248, 1, 14.00, 12, 0),
(10248, 4, 9.80, 10, 0),
(10249, 1, 18.60, 9, 0),
(10249, 5, 42.40, 40, 0),
(10250, 2, 7.70, 10, 0),
(10250, 3, 42.40, 35, 0.15),
(10251, 1, 16.80, 6, 0.05),
(10251, 2, 15.60, 15, 0.05),
(10252, 4, 64.80, 40, 0.05),
(10252, 5, 2.00, 25, 0.05);
