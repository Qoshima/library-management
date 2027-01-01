// Operation 3: List copies by shelf with titles.
// Which physical copies are located on shelf A-01?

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