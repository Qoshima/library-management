const { ObjectId, Int32 } = require("mongodb");
async function listBooks(db, query) {
    const filter = {};

    if (query.q) {
        filter.$text = {
            $search: query.q
        };
    }

    if (query.genre) {
        filter.genres = query.genre;
    }

    return db.collection("books")
        .find(filter, {
            projection: {
                title: 1,
                isbn: 1,
                authors: 1,
                genres: 1,
                publication: 1
            }
        })
        .sort({ title: 1 })
        .limit(10)
        .toArray();
}
async function getBookById(db, id) {
    return db.collection("books").findOne({
        _id: new ObjectId(id)
    });
}

async function listCopies(db, shelf) {
    return db.collection("copies")
        .find({ shelf: shelf })
        .sort({ barcode: 1 })
        .limit(10)
        .toArray();
}
async function createBook(db, data) {
    const book = {
        title: data.title,
        isbn: data.isbn,
        authors: data.authors,
        genres: data.genres,
        publication: {
            publisher: data.publication.publisher,
            year: new Int32(data.publication.year),
            language: data.publication.language
        }
    };

    const result = await db.collection("books").insertOne(book);

    return {
        ...book,
        _id: result.insertedId
    };
}

async function updateBookTitle(db, id, title) {
    const bookId = new ObjectId(id);

    const bookResult = await db.collection("books").updateOne(
        { _id: bookId },
        { $set: { title: title } }
    );

    if (bookResult.matchedCount === 0) {
        return null;
    }

    try {
        const copiesResult = await db.collection("copies").updateMany(
            { bookId: bookId },
            { $set: { bookTitle: title } }
        );

        return {
            bookId: bookId,
            title: title,
            copiesMatched: copiesResult.matchedCount,
            copiesUpdated: copiesResult.modifiedCount
        };
    } catch (error) {
        const syncError = new Error(
            "Title may have changed. Retry to synchronize copies."
        );

        syncError.status = 503;
        throw syncError;
    }
}
module.exports = {
    listBooks,
    getBookById,
    listCopies,
    createBook,
    updateBookTitle
};