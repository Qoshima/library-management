// Operation 9 (demo cleanup): How can a librarian remove the unused demonstration edition and its copies?

db = db.getSiblingDB("library_management");

const bookId = ObjectId("6775ff000000000000000001");

const copyIds = db.copies.find(
    { bookId: bookId },
    { _id: 1 }
).toArray().map(copy => copy._id);

// Check that no loans or reservations reference this book
if (
    db.loans.findOne({ copyId: { $in: copyIds } }) ||
    db.reservations.findOne({ bookId: bookId })
) {
    throw new Error("Book has related loans or reservations");
}

// Delete related copies first
print("Deleted copies:");
printjson(
    db.copies.deleteMany({ bookId: bookId })
);

// Delete the book
print("Deleted book:");
printjson(
    db.books.deleteOne({ _id: bookId })
);

// Verify the final number of documents
print("Books:", db.books.countDocuments());
print("Copies:", db.copies.countDocuments());
