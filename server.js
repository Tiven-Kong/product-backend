const express = require("express");
const cors = require("cors");
const productsRouter = require("./routes/products");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use("/products", productsRouter);

app.get("/", (req, res) => {
  res.json({ message: "Product CRUD API is running!" });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
