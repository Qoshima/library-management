const express = require("express");
const loansRoutes = require("./routes/loans.routes");

const app = express();
app.use(express.json());
app.use("/api/loans", loansRoutes);

app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: err.message || "Internal server error" });
});

module.exports = app;