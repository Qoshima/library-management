// Operation 4: Which active reservations include member and book details?

const filter = {
    status: "pending",
    expiresAt: {$gt: new Date()}
};

const result = db.reservations.aggregate([
    {$match: filter},
    {$sort: {reservedAt: 1}},
    {$limit: 10},
    {
        $lookup: {
            from: "members",
            localField: "memberId",
            foreignField: "_id",
            as: "member"
        }
    },
    {
        $lookup: {
            from: "books",
            localField: "bookId",
            foreignField: "_id",
            as: "book"
        }
    },
    {$unwind: "$member"},
    {$unwind: "$book"},
    {
        $project: {
            _id: 0,
            memberName: "$member.fullName",
            bookTitle: "$book.title",
            reservedAt: 1,
            expiresAt: 1,
            status: 1
        }
    }
]).toArray();

print("Active reservations:");
printjson(result);

print(
    `Total active reservations: ${
        db.reservations.countDocuments(filter)
    }`
);
