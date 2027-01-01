db = db.getSiblingDB("library_management");

const fs = require("fs");

const copies = EJSON.parse(
    fs.readFileSync("data/copies.json", "utf8")
);

const result = db.copies.insertMany(copies);

print("Copies imported:", Object.keys(result.insertedIds).length);