db = db.getSiblingDB("library_management");

db.createCollection("books", {
    validator: {
        $jsonSchema: {
            bsonType: "object",

            required: [
                "title",
                "isbn",
                "authors",
                "genres",
                "publication"
            ],

            properties: {
                _id: {
                    bsonType: "objectId"
                },

                title: {
                    bsonType: "string",
                    minLength: 1,
                    maxLength: 300
                },

                isbn: {
                    bsonType: "string",
                    pattern: "^[0-9]{13}$"
                },

                authors: {
                    bsonType: "array",
                    minItems: 1,
                    maxItems: 20,
                    items: {
                        bsonType: "string",
                        minLength: 1
                    }
                },

                genres: {
                    bsonType: "array",
                    minItems: 1,
                    maxItems: 10,
                    items: {
                        bsonType: "string",
                        minLength: 1
                    }
                },

                publication: {
                    bsonType: "object",
                    required: ["publisher", "year", "language"],

                    properties: {
                        publisher: {
                            bsonType: "string",
                            minLength: 1,
                            maxLength: 150
                        },

                        year: {
                            bsonType: "int",
                            minimum: 1450,
                            maximum: 2027
                        },

                        language: {
                            bsonType: "string",
                            minLength: 1
                        }
                    }
                }
            }
        }
    },

    validationLevel: "strict",
    validationAction: "error"
});

print("Books collection created successfully.");
db.createCollection("copies", {
    validator: {
        $jsonSchema: {
            bsonType: "object",

            required: [
                "bookId",
                "bookTitle",
                "barcode",
                "shelf"
            ],

            properties: {
                _id: {
                    bsonType: "objectId"
                },

                bookId: {
                    bsonType: "objectId"
                },

                bookTitle: {
                    bsonType: "string",
                    minLength: 1,
                    maxLength: 300
                },

                barcode: {
                    bsonType: "string",
                    pattern: "^LIB-[0-9]+$"
                },

                shelf: {
                    bsonType: "string",
                    minLength: 1
                }
            }
        }
    },

    validationLevel: "strict",
    validationAction: "error"
});

print("Copies collection created successfully.");

// Books indexes
db.books.createIndex({ isbn: 1 }, { unique: true });
db.books.createIndex({ title: "text" });
db.books.createIndex({ genres: 1 });

// Copies indexes
db.copies.createIndex({ bookId: 1 });
db.copies.createIndex({ shelf: 1 });
db.copies.createIndex({ barcode: 1 }, { unique: true });

print("Catalog indexes created successfully.");


