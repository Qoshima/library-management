// Operation 2: Check available copies.
// Which copies of The Last Wish are available?

db = db.getSiblingDB("library_management");

if (!db.getCollectionNames().includes("loans")) {
    throw new Error("Loans collection must be imported first");
}

printjson(
    db.copies.aggregate([
        {
            $match: {
                bookId: ObjectId("677500000000000000000001")
            }
        },
        {
            $lookup: {
                from: "loans",
                localField: "_id",
                foreignField: "copyId",
                pipeline: [
                    {
                        $match: {
                            returnedAt: { $type: "null" }
                        }
                    }
                ],
                as: "activeLoans"
            }
        },
        {
            $match: {
                activeLoans: { $size: 0 }
            }
        },
        {
            $project: {
                _id: 0,
                barcode: 1,
                bookTitle: 1,
                shelf: 1
            }
        }
    ]).toArray()
);