// Operation 4: Register physical copies of a new edition.
// How can a librarian add two copies of a new book?

db = db.getSiblingDB("library_management");

const book = db.books.findOne({
    _id: ObjectId("6775ff000000000000000001")
});

if (!book) {
    throw new Error("Book not found");
}

printjson(
    db.copies.insertMany([
        {
            bookId: book._id,
            bookTitle: book.title,
            barcode: "LIB-900001",
            shelf: "A-12"
        },
        {
            bookId: book._id,
            bookTitle: book.title,
            barcode: "LIB-900002",
            shelf: "A-12"
        }
    ])
);