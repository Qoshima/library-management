const app = require("./app");
const { connectDB, closeDB } = require("./config/database");

const PORT = Number(process.env.PORT || 3001);

async function startServer() {
    try {
        await connectDB();

        app.listen(PORT, "127.0.0.1", () => {
            console.log(`Members API running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        await closeDB();
        process.exitCode = 1;
    }
}

startServer();
