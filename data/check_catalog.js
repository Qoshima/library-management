db = db.getSiblingDB("library_management");

// Find copies without an existing book
const orphaned = db.copies.aggregate([
    {
        $lookup: {
            from: "books",
            localField: "bookId",
            foreignField: "_id",
            as: "book"
        }
    },
    {
        $match: {
            book: { $size: 0 }
        }
    }
]).toArray();

print("Books:", db.books.countDocuments());
print("Copies:", db.copies.countDocuments());
print("Orphaned copies:", orphaned.length);