const fs = require("fs");
const path = require("path");
const pool = require("../config/db");

const createTables = async () => {
  try {
    const usersSql = fs.readFileSync(path.join(__dirname, "users.sql"), "utf8");
    const sellersSql = fs.readFileSync(
      path.join(__dirname, "sellers.sql"),
      "utf8",
    );
    const productsSql = fs.readFileSync(
      path.join(__dirname, "product.sql"),
      "utf8",
    );
    const commentsSql = fs.readFileSync(
      path.join(__dirname, "comments.sql"),
      "utf8",
    );
    const categorySql = fs.readFileSync(
      path.join(__dirname, "category.sql"),
      "utf8",
    );
    const productCategorySql = fs.readFileSync(
      path.join(__dirname, "productCategory.sql"),
      "utf8",
    );
    const imagesSql = fs.readFileSync(
      path.join(__dirname, "images.sql"),
      "utf8",
    );
    const ordersSQL = fs.readFileSync(
      path.join(__dirname, "orders.sql"),
      "utf8",
    );
    const orderProductSQL = fs.readFileSync(
      path.join(__dirname, "orderProduct.sql"),
      "utf8",
    );
    const cartSql = fs.readFileSync(path.join(__dirname, "cart.sql"), "utf8");
    const pendingProductSql = fs.readFileSync(
      path.join(__dirname, "pendingProduct.sql"),
      "utf8",
    );
    const trustedDevices = fs.readFileSync(
      path.join(__dirname, "trustedDevices.sql"),
      "utf8",
    );
    const blockedTokens = fs.readFileSync(
      path.join(__dirname, "blockedTokens.sql"),
      "utf8",
    );
    await pool.query(usersSql);
    await pool.query(sellersSql);
    await pool.query(productsSql);
    await pool.query(commentsSql);
    await pool.query(categorySql);
    await pool.query(productCategorySql);
    await pool.query(imagesSql);
    await pool.query(pendingProductSql);
    await pool.query(ordersSQL);
    await pool.query(orderProductSQL);
    await pool.query(cartSql);
    await pool.query(trustedDevices);
    await pool.query(blockedTokens);
  } catch (error) {
    console.error("❌ Error initializing database tables:", error.message);
  }
};

module.exports = createTables;
