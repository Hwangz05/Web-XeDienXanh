USE `database`;
INSERT INTO users (fullname, email, password, sdt)
SELECT * FROM users;
CREATE USER 'group11'@'localhost' IDENTIFIED BY '123456';
GRANT ALL PRIVILEGES ON *.* TO 'group11'@'localhost';
FLUSH PRIVILEGES;
SELECT user, host FROM mysql.user;
USE mysql;
SELECT User, Host, plugin, authentication_string FROM user;
ALTER USER 'group11'@'localhost' IDENTIFIED WITH mysql_native_password BY '112005';
FLUSH PRIVILEGES;
ALTER TABLE users MODIFY COLUMN sdt VARCHAR(15) NULL;
DESC users;

ALTER TABLE users CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE users MODIFY fullname VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE users ADD COLUMN google_id VARCHAR(255) UNIQUE;
ALTER TABLE users DROP COLUMN avatar;
ALTER TABLE users ADD COLUMN avatar VARCHAR(500) AFTER email;

CREATE TABLE brands (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL UNIQUE,
    country VARCHAR(255),
    description TEXT
);

CREATE TABLE categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT
);

CREATE TABLE products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    brand_id INT NOT NULL,
    category_id INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    description TEXT,
    image_url VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (brand_id) REFERENCES brands(id),
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE product_images (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    is_main BOOLEAN DEFAULT FALSE,
    sort_order INT DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE cart (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    added_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    status ENUM('pending','paid','shipped','cancelled') NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE order_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE reviews (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE payments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    method ENUM('cash','bank','momo','paypal') NOT NULL,
    status ENUM('pending','completed','failed') NOT NULL DEFAULT 'pending',
    paid_at TIMESTAMP NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id)
);


CREATE TABLE promotions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(100) NOT NULL UNIQUE,
    discount_percent INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL
);

CREATE TABLE news (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    content TEXT NOT NULL,
    image_url VARCHAR(255),
    author_id INT NOT NULL,
    category VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL,
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    FOREIGN KEY (author_id) REFERENCES users(id)
);

CREATE TABLE banners (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255),
    image_url VARCHAR(255) NOT NULL,
    link VARCHAR(255),
    position VARCHAR(255),
    start_date DATE,
    end_date DATE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE contacts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE users
ADD COLUMN role ENUM('admin', 'customer') NOT NULL DEFAULT 'customer';
ALTER TABLE users
ADD COLUMN address VARCHAR(255) NULL;

ALTER TABLE payments
ADD CONSTRAINT fk_payments_order
FOREIGN KEY (order_id) REFERENCES orders(id)
ON DELETE CASCADE
ON UPDATE CASCADE;


DELETE FROM products;

SET SQL_SAFE_UPDATES = 0;

DELETE FROM products;
DELETE FROM brands;
DELETE FROM categories;

DELETE FROM orders;
DELETE FROM order_items;
DELETE FROM cart;

INSERT INTO brands (name, country, description)
VALUES
('Apple', 'USA', 'Thương hiệu nổi tiếng với các sản phẩm iPhone, MacBook, iPad.'),
('Samsung', 'South Korea', 'Tập đoàn công nghệ hàng đầu Hàn Quốc, chuyên về điện tử và thiết bị gia dụng.'),
('Xiaomi', 'China', 'Công ty công nghệ Trung Quốc sản xuất điện thoại và thiết bị thông minh giá rẻ.');

INSERT INTO categories (name, description)
VALUES
('Smartphone', 'Các sản phẩm điện thoại thông minh của nhiều thương hiệu.'),
('Laptop', 'Máy tính xách tay phục vụ công việc, học tập và giải trí.'),
('Tablet', 'Máy tính bảng gọn nhẹ, tiện dụng cho công việc và giải trí.');

INSERT INTO products (name, brand_id, category_id, price, stock, description, image_url		)
VALUES
('iPhone 15 Pro', 1, 1, 32990000, 50, 'Điện thoại cao cấp nhất của Apple, thiết kế titan, chip A17 Pro.', '/uploads/iphone15pro.jpg'),
('MacBook Air M3', 1, 2, 28990000, 30, 'Laptop nhẹ, pin lâu, chip M3 mạnh mẽ, phù hợp cho công việc và học tập.', '/uploads/macbookairm3.jpg'),
('iPad Air 5', 1, 3, 16990000, 40, 'Máy tính bảng mỏng nhẹ, chip M1, hỗ trợ Apple Pencil.', '/uploads/ipadair5.jpg'),

('Galaxy S24 Ultra', 2, 1, 28990000, 60, 'Flagship của Samsung với camera 200MP, S-Pen, Snapdragon 8 Gen 3.', '/uploads/galaxys24ultra.jpg'),
('Galaxy Book3', 2, 2, 25990000, 20, 'Laptop cao cấp, mỏng nhẹ, tối ưu cho hệ sinh thái Galaxy.', '/uploads/galaxybook3.jpg'),
('Galaxy Tab S9', 2, 3, 22990000, 25, 'Tablet AMOLED cao cấp của Samsung, hỗ trợ S-Pen.', '/uploads/galaxytabs9.jpg'),

('Xiaomi 14', 3, 1, 18990000, 70, 'Điện thoại hiệu năng cao với Snapdragon 8 Gen 3, màn hình AMOLED 2K.', '/uploads/xiaomi14.jpg'),
('Redmi Book 15', 3, 2, 13990000, 35, 'Laptop giá rẻ, cấu hình ổn định cho sinh viên và văn phòng.', '/uploads/redmibook15.jpg'),
('Xiaomi Pad 6', 3, 3, 9990000, 50, 'Máy tính bảng giải trí, màn hình 144Hz, pin 8840mAh.', '/uploads/xiaomipad6.jpg');

SELECT * FROM brands;
SELECT * FROM users;

INSERT INTO cart (user_id, product_id, quantity)
VALUES
(7, 1, 1),  
(7, 3, 2),   
(9, 2, 1),   
(9, 6, 1); 

INSERT INTO orders (user_id, total_price, status)
VALUES
(7, 61980000.00, 'paid'),       
(9, 51980000.00, 'shipped'),    
(7, 32990000.00, 'pending');
SELECT * FROM orders;
INSERT INTO order_items (order_id, product_id, quantity, price)
VALUES
(3, 1, 1, 32990000.00),  
(3, 3, 2, 16990000.00),   
(4, 2, 1, 28990000.00),   
(4, 6, 1, 22990000.00),  
(5, 1, 1, 32990000.00);  

INSERT INTO reviews (user_id, product_id, rating, comment)
VALUES
(7, 1, 5, 'Sản phẩm tuyệt vời, hiệu năng mạnh, đáng tiền.'),
(7, 3, 4, 'Màn hình đẹp, pin tốt nhưng giá hơi cao.'),
(9, 2, 5, 'Laptop mỏng nhẹ, hiệu năng cực tốt, hài lòng.'),
(9, 6, 4, 'Tablet tốt, hỗ trợ bút S-Pen rất tiện.'),
(9, 7, 3, 'Hiệu năng ổn nhưng camera chưa thật sự ấn tượng.');

INSERT INTO payments (order_id, method, status, paid_at)
VALUES
(3, 'bank', 'completed', '2025-11-06 09:00:00'),  
(4, 'momo', 'completed', '2025-11-06 10:00:00'),  
(5, 'cash', 'pending', NULL);  

INSERT INTO promotions (code, discount_percent, start_date, end_date)
VALUES
('SALE10', 10, '2025-11-01', '2025-11-30'),       
('BLACKFRIDAY', 30, '2025-11-25', '2025-11-30'),  
('NEWYEAR20', 20, '2025-12-25', '2026-01-05'),   
('FREESHIP', 5, '2025-11-01', '2025-12-31'); 

INSERT INTO news (title, slug, content, image_url, author_id, category, is_published)
VALUES
('Apple ra mắt iPhone 15 Pro chính thức tại Việt Nam',
 'apple-ra-mat-iphone-15-pro',
 'Apple chính thức giới thiệu iPhone 15 Pro tại thị trường Việt Nam với thiết kế titan, chip A17 Pro và nhiều tính năng mới.',
 '/uploads/news/iphone15pro.jpg',
 7,
 'Công nghệ',
 TRUE),

('Khuyến mãi Black Friday - Giảm giá đến 30%',
 'black-friday-2025-sale',
 'Chương trình khuyến mãi Black Friday lớn nhất năm, giảm đến 30% cho các sản phẩm Apple, Samsung, Xiaomi.',
 '/uploads/news/blackfriday.jpg',
 9,
 'Khuyến mãi',
 TRUE),

('So sánh MacBook Air M3 và M2: Có đáng nâng cấp?',
 'so-sanh-macbook-air-m3-va-m2',
 'Bài viết phân tích chi tiết sự khác biệt giữa MacBook Air M3 và M2, từ hiệu năng, pin, đến giá trị thực tế.',
 '/uploads/news/macbookairm3.jpg',
 7,
 'Đánh giá sản phẩm',
 TRUE),

('Xiaomi công bố kế hoạch sản xuất tại Việt Nam năm 2026',
 'xiaomi-san-xuat-tai-viet-nam',
 'Xiaomi tiết lộ kế hoạch xây dựng nhà máy tại Việt Nam, mở rộng chuỗi cung ứng trong khu vực Đông Nam Á.',
 '/uploads/news/xiaomi-factory.jpg',
 9,
 'Tin tức công nghệ',
 TRUE);
 
 INSERT INTO banners (title, image_url, link, position, start_date, end_date, is_active)
VALUES
('Khuyến mãi Black Friday - Giảm đến 30%',
 '/uploads/banners/blackfriday.jpg',
 '/promotions/black-friday',
 'homepage',
 '2025-11-20',
 '2025-11-30',
 TRUE),

('Ra mắt iPhone 15 Pro mới',
 '/uploads/banners/iphone15.jpg',
 '/products/iphone-15-pro',
 'header',
 '2025-11-01',
 '2025-12-31',
 TRUE),

('Miễn phí vận chuyển toàn quốc',
 '/uploads/banners/freeship.jpg',
 '/promotions/freeship',
 'sidebar',
 '2025-11-01',
 '2025-12-31',
 TRUE),

('Sự kiện công nghệ 2025',
 '/uploads/banners/tech-event.jpg',
 '/news/tech-event-2025',
 'homepage',
 '2025-11-10',
 '2025-11-20',
 FALSE);


INSERT INTO contacts (name, email, message)
VALUES
('Nguyễn Văn A', 'vana@gmail.com', 'Tôi muốn hỏi về chương trình khuyến mãi Black Friday.'),
('Trần Thị B', 'tranb@gmail.com', 'Sản phẩm iPhone 15 Pro có sẵn tại cửa hàng Hà Nội không?'),
('Lê Văn C', 'levanc@gmail.com', 'Tôi bị lỗi khi thanh toán qua Momo, vui lòng hỗ trợ.'),
('Phạm Thu D', 'thud@gmail.com', 'Cho tôi xin báo giá sản phẩm MacBook Air M3.'),
('Hoàng Minh E', 'hoange@gmail.com', 'Website của bạn rất tốt, hy vọng có thêm nhiều ưu đãi.');

                 
SHOW DATABASES;
SELECT DATABASE();
SHOW TABLES;
ALTER TABLE users MODIFY COLUMN password VARCHAR(255) NULL;		
ALTER TABLE users 
ADD COLUMN facebook_id VARCHAR(255) NULL AFTER google_id;

ALTER TABLE orders ADD COLUMN address VARCHAR(255) NOT NULL;
ALTER TABLE orders ADD COLUMN phone VARCHAR(20) NOT NULL;


