const { MongoClient } = require("mongodb");

async function connectDB() {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
        throw new Error("MONGODB_URI is missing");
    }

    const client = new MongoClient(uri);

    await client.connect();

    return client;
}

module.exports = { connectDB };