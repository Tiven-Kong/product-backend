const express = require("express");
const router = express.Router();
const sql = require("mssql");
const config = require("../config");

router.get("/", async (req, res) => {
  try {
    const pool = await sql.connect(config);
    const { id } = req.query;

    if (id) {
      // Get single product
      const result = await pool
        .request()
        .input("id", sql.Int, id)
        .query("SELECT * FROM PRODUCTS WHERE PRODUCTID = @id");

      if (result.recordset.length === 0) {
        return res.status(404).json({ error: "Product not found" });
      }

      return res.status(200).json(result.recordset[0]);
    }

    // Get all products
    const result = await pool.request().query("SELECT * FROM PRODUCTS");

    res.status(200).json(result.recordset);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

router.get("/test", (req, res) => {
  res.send("Products route works!");
});
// Create new product
router.post("/", async (req, res) => {
  try {
    const { productName, price, stock } = req.body;

    if (!productName || productName.trim() === "") {
      return res.status(400).json({ error: "Product name is required" });
    }
    if (!price || price <= 0) {
      return res.status(400).json({ error: "Price must be positive" });
    }
    if (stock === undefined || stock < 0) {
      return res.status(400).json({ error: "Stock must be non-negative" });
    }

    const pool = await sql.connect(config);
    const result = await pool
      .request()
      .input("productName", sql.NVarChar, productName)
      .input("price", sql.Decimal(10, 2), price)
      .input("stock", sql.Int, stock).query(`
        INSERT INTO PRODUCTS (PRODUCTNAME, PRICE, STOCK)
        VALUES (@productName, @price, @stock);
        SELECT SCOPE_IDENTITY() AS PRODUCTID;
      `);

    const newId = result.recordset[0].PRODUCTID;

    res.status(201).json({
      message: "Product created successfully",
      productId: newId,
    });
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ error: "Failed to create product" });
  }
});

//  Update product
router.put("/", async (req, res) => {
  try {
    const { id } = req.query;
    const { productName, price, stock } = req.body;

    if (!id) {
      return res.status(400).json({ error: "Product ID is required" });
    }

    // Validation
    if (!productName || productName.trim() === "") {
      return res.status(400).json({ error: "Product name is required" });
    }
    if (!price || price <= 0) {
      return res.status(400).json({ error: "Price must be positive" });
    }
    if (stock === undefined || stock < 0) {
      return res.status(400).json({ error: "Stock must be non-negative" });
    }

    const pool = await sql.connect(config);
    const result = await pool
      .request()
      .input("id", sql.Int, id)
      .input("productName", sql.NVarChar, productName)
      .input("price", sql.Decimal(10, 2), price)
      .input("stock", sql.Int, stock).query(`
        UPDATE PRODUCTS
        SET PRODUCTNAME = @productName,
            PRICE = @price,
            STOCK = @stock
        WHERE PRODUCTID = @id
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.status(200).json({ message: "Product updated successfully" });
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ error: "Failed to update product" });
  }
});

// DELETE - Delete product
router.delete("/", async (req, res) => {
  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({ error: "Product ID is required" });
    }

    const pool = await sql.connect(config);
    const result = await pool
      .request()
      .input("id", sql.Int, id)
      .query("DELETE FROM PRODUCTS WHERE PRODUCTID = @id");

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ error: "Failed to delete product" });
  }
});

module.exports = router;
