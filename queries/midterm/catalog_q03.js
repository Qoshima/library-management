// Operation 5: Which physical copies and book titles are on shelf A-1?

db = db.getSiblingDB("library_management");

printjson(
    db.copies.find(
        { shelf: "A-1" },
        {
            _id: 0,
            barcode: 1,
            bookTitle: 1,
            shelf: 1
        }
    )
        .sort({ barcode: 1 })
        .limit(5)
        .toArray()
);
