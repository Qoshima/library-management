const { MongoClient } = require("mongodb");

let client;
let db;

async function connect() {
  if (db) return db;
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017";
  const dbName = process.env.MONGODB_DB || "library_management";
  client = new MongoClient(uri);
  await client.connect();
  db = client.db(dbName);
  return db;
}

async function close() {
  if (client) await client.close();
  client = null;
  db = null;
}

function getDb() {
  if (!db) throw new Error("Database is not connected");
  return db;
}

module.exports = { connect, close, getDb };