require("dotenv").config();
const app = require("./app");
const { connect, close } = require("./config/database");

const port = process.env.PORT || 3003;

(async () => {
  await connect();
  const server = app.listen(port, () => {
    console.log(`Loans API running on port ${port}`);
  });

  process.on("SIGINT", async () => {
    server.close();
    await close();
    process.exit(0);
  });
})();