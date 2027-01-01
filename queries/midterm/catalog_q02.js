// Operation 1: Search books by genre.
// Which Fantasy or Adventure books were
// published between 2000 and 2027?

db = db.getSiblingDB("library_management");

printjson(
    db.books.find(
        {
            genres: {
                $in: ["Fantasy", "Adventure"]
            },
            "publication.year": {
                $gt: 1999,
                $lte: 2027
            }
        },
        {
            _id: 0,
            title: 1,
            genres: 1,
            "publication.year": 1
        }
    )
        .sort({ "publication.year": -1 })
        .limit(5)
        .toArray()
);