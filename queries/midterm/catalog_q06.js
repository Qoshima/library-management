// Operation 9 (catalog maintenance): How can a librarian rename an edition and synchronize all copies?

db = db.getSiblingDB("library_management");

const bookId = ObjectId("6775ff000000000000000001");
const newTitle = "MongoDB Fundamentals";

// Update the original book
const bookResult = db.books.updateOne(
    { _id: bookId },
    {
        $set: {
            title: newTitle
        }
    }
);

if (bookResult.matchedCount !== 1) {
    throw new Error("Book not found");
}

print("Book update:");
printjson(bookResult);

// Update all related copies
const copiesResult = db.copies.updateMany(
    { bookId: bookId },
    {
        $set: {
            bookTitle: newTitle
        }
    }
);

print("Copies update:");
printjson(copiesResult);

// Verify the updated documents
print("Updated book:");
printjson(
    db.books.findOne({ _id: bookId })
);

print("Updated copies:");
printjson(
    db.copies.find({ bookId: bookId }).toArray()
);
