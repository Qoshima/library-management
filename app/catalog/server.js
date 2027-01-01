const express = require("express");
const { connectDB } = require("../db");
const { createCatalogRouter } = require("./routes");

function createApp(db) {
    const app = express();

    app.use(express.json());

    app.use("/api", createCatalogRouter(db));

    app.use((error, req, res, next) => {
        if (error.code === 11000) {
            return res.status(409).json({
                error: "ISBN already exists"
            });
        }

        if (error.code === 121) {
            return res.status(400).json({
                error: "Document failed validation"
            });
        }

        if (error.status === 400) {
            return res.status(400).json({
                error: "Invalid request"
            });
        }

        if (error.status === 503) {
            return res.status(503).json({
                error: error.message
            });
        }

        console.error(error.message);

        res.status(500).json({
            error: "Internal server error"
        });
    });

    return app;
}

async function main() {
    const client = await connectDB();

    const db = client.db(
        process.env.MONGODB_DB || "library_management"
    );

    const app = createApp(db);
    const port = process.env.PORT || 3002;

    app.listen(port, () => {
        console.log(`Catalog API running on port ${port}`);
    });
}

if (require.main === module) {
    main().catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    });
}

module.exports = { createApp };