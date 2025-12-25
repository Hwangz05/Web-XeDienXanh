const db = require("../database/connection");

const Product = {
  getAll() {
    return db.execute("SELECT * FROM products");
  },

  getById(id) {
    return db.execute("SELECT * FROM products WHERE id = ?", [id]);
  },

  create(data) {
    const sql = `
      INSERT INTO products (name, brand_id, category_id, price, stock, description, image_url, specifications)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    return db.execute(sql, data);
  },

  update(id, data) {
    const sql = `
      UPDATE products
      SET name=?, brand_id=?, category_id=?, price=?, stock=?, description=?, image_url=?, specifications=?
      WHERE id=?
    `;
    return db.execute(sql, [...data, id]);
  },

  search(keyword) {
    console.log('📊 Model search called with:', keyword);

    const searchPattern = `%${keyword}%`;

    const sql = `
    SELECT 
      p.*,
      p.image_url,
      b.name AS brand_name,
      c.name AS category_name
    FROM products p
    LEFT JOIN brands b ON p.brand_id = b.id
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE 
      LOWER(p.name) LIKE LOWER(?) COLLATE utf8mb4_unicode_ci OR 
      LOWER(p.description) LIKE LOWER(?) COLLATE utf8mb4_unicode_ci OR
      LOWER(b.name) LIKE LOWER(?) COLLATE utf8mb4_unicode_ci OR
      LOWER(c.name) LIKE LOWER(?) COLLATE utf8mb4_unicode_ci
    ORDER BY 
      CASE 
        WHEN LOWER(p.name) LIKE LOWER(?) THEN 1
        WHEN LOWER(p.description) LIKE LOWER(?) THEN 2
        WHEN LOWER(b.name) LIKE LOWER(?) THEN 3
        ELSE 4
      END,
      p.name ASC
  `;

    console.log('📊 Search pattern:', searchPattern);

    return db.execute(sql, [
      searchPattern,  // WHERE p.name
      searchPattern,  // OR p.description
      searchPattern,  // OR b.name
      searchPattern,  // OR c.name
      searchPattern,  // ORDER BY p.name exact
      searchPattern,  // ORDER BY p.description
      searchPattern   // ORDER BY b.name
    ]);
  }
```

---

## Sau khi sửa xong:

1. **Restart server**
2. **Refresh trang web** (Ctrl + Shift + R)
3. **Search lại "xe máy"**
4. **Xem console browser** (F12 → Console tab)
5. **Xem terminal backend** 
6. **Gửi cho tôi screenshot hoặc copy log**

Ví dụ log mong muốn:
```
🔍 RAW keyword from URL: xe máy
🔍 Type: string
🔍 Final keyword: xe máy
📊 Model search called with: xe máy
📊 Search pattern: % xe máy %
✅ SQL returned 5 rows
First result: Xe máy điện Evo200

updateMainImage(id, imageUrl) {
  return db.execute(
    "UPDATE products SET image_url = ? WHERE id = ?",
    [imageUrl, id]
  );
},

delete (id) {
  return db.execute("DELETE FROM products WHERE id=?", [id]);
}
};

module.exports = Product;