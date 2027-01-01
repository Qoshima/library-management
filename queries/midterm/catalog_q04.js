// Operation 9: How can a librarian register a new edition?

db = db.getSiblingDB("library_management");

printjson(
    db.books.insertOne({
        _id: ObjectId("6775ff000000000000000001"),
        title: "MongoDB Database Fundamentals",
        isbn: "9780009990014",
        authors: ["Alex Morgan"],
        genres: ["Databases", "Programming"],
        publication: {
            publisher: "University Press",
            year: NumberInt(2026),
            language: "English"
        }
    })
);
