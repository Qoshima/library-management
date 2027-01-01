const { MongoClient } = require("mongodb");
const path = require("node:path");

require("dotenv").config({
    path: path.join(__dirname, "../.env"),
    quiet: true
});

const uri = process.env.MONGODB_URI;
const databaseName = process.env.MONGODB_DB;

if (!uri || !databaseName) {
    throw new Error(
        "MongoDB environment variables are missing."
    );
}

const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000
});

let database;

async function connectDB() {
    if (database) {
        return database;
    }

    await client.connect();

    database = client.db(databaseName);

    await database.command({ ping: 1 });

    console.log(
        `Connected to MongoDB: ${databaseName}`
    );

    return database;
}

function getDB() {
    if (!database) {
        throw new Error("Database is not connected.");
    }

    return database;
}

async function closeDB() {
    await client.close();
    database = undefined;

    console.log("MongoDB connection closed.");
}

module.exports = {
    connectDB,
    getDB,
    closeDB
};