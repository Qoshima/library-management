const express = require("express");

const membersRoutes = require("./routes/members.routes");
const reservationsRoutes = require("./routes/reservations.routes");

const app = express();

app.use(express.json());

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        service: "members-reservations"
    });
});

// API routes
app.use("/api/members", membersRoutes);
app.use("/api/reservations", reservationsRoutes);

// Unknown routes
app.use((req, res) => {
    res.status(404).json({
        error: "Route not found"
    });
});

// Centralized error handling
app.use((error, req, res, next) => {
    if (error.code === 11000) {
        return res.status(409).json({
            error: "Duplicate value"
        });
    }

    if (error.code === 121) {
        return res.status(400).json({
            error: "Document failed validation"
        });
    }

    const status = error.statusCode || error.status || 500;

    if (status >= 500) {
        console.error(error);
    }

    res.status(status).json({
        error: status >= 500
            ? "Internal server error"
            : error.message
    });
});

module.exports = app;
