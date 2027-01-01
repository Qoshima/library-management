let passed = 0;
let failed = 0;

function check(name, condition) {
    if (condition) {
        print(`[PASS] ${name}`);
        passed++;
    } else {
        print(`[FAIL] ${name}`);
        failed++;
    }
}

const now = new Date();
const DAY = 24 * 60 * 60 * 1000;

const total = db.reservations.countDocuments();

check("Total reservations: 200", total === 200);

const expectedStatuses = {
    pending: 40,
    completed: 100,
    cancelled: 30,
    expired: 30
};

for (const [status, expected] of Object.entries(expectedStatuses)) {
    const actual = db.reservations.countDocuments({status});

    check(`${status}: ${expected}`, actual === expected);
}

// Check BSON data types.
const invalidTypes = db.reservations.countDocuments({
    $expr: {
        $or: [
            {$ne: [{$type: "$_id"}, "objectId"]},
            {$ne: [{$type: "$memberId"}, "objectId"]},
            {$ne: [{$type: "$bookId"}, "objectId"]},
            {$ne: [{$type: "$reservedAt"}, "date"]},
            {$ne: [{$type: "$expiresAt"}, "date"]},
            {$ne: [{$type: "$status"}, "string"]}
        ]
    }
});

check("Correct BSON types", invalidTypes === 0);

// Check member references.
const missingMembers = db.reservations.aggregate([
    {
        $lookup: {
            from: "members",
            localField: "memberId",
            foreignField: "_id",
            as: "member"
        }
    },
    {
        $match: {
            member: {$size: 0}
        }
    }
]).toArray();

check(
    "All member references are valid",
    missingMembers.length === 0
);

// Check book references.
const missingBooks = db.reservations.aggregate([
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
            book: {$size: 0}
        }
    }
]).toArray();

check(
    "All book references are valid",
    missingBooks.length === 0
);

// Check reservation dates.
const invalidDates = db.reservations.countDocuments({
    $expr: {
        $lte: ["$expiresAt", "$reservedAt"]
    }
});

check("Correct date order", invalidDates === 0);

// Check three-day reservation period.
const invalidDuration = db.reservations.countDocuments({
    $expr: {
        $ne: [
            {$subtract: ["$expiresAt", "$reservedAt"]},
            3 * DAY
        ]
    }
});

check("Three-day reservation period", invalidDuration === 0);

// Check that reservations were made after registration.
const beforeRegistration = db.reservations.aggregate([
    {
        $lookup: {
            from: "members",
            localField: "memberId",
            foreignField: "_id",
            as: "member"
        }
    },
    {$unwind: "$member"},
    {
        $match: {
            $expr: {
                $lt: ["$reservedAt", "$member.registeredAt"]
            }
        }
    }
]).toArray();

check(
    "Reservations made after member registration",
    beforeRegistration.length === 0
);

// Check pending reservations.
check(
    "Pending reservations are not expired",
    db.reservations.countDocuments({
        status: "pending",
        expiresAt: {$lte: now}
    }) === 0
);

// Check expired reservations.
check(
    "Expired reservations have passed expiration date",
    db.reservations.countDocuments({
        status: "expired",
        expiresAt: {$gt: now}
    }) === 0
);

// Check duplicate pending reservations.
const duplicatePending = db.reservations.aggregate([
    {$match: {status: "pending"}},
    {
        $group: {
            _id: {
                memberId: "$memberId",
                bookId: "$bookId"
            },
            count: {$sum: 1}
        }
    },
    {$match: {count: {$gt: 1}}}
]).toArray();

check(
    "No duplicate pending reservations",
    duplicatePending.length === 0
);

print("\nReference integrity statistics:");

printjson({
    totalReservations: total,
    missingMembers: missingMembers.length,
    missingBooks: missingBooks.length,
    invalidDates,
    duplicatePending: duplicatePending.length
});

print(`\nResults: ${passed} passed, ${failed} failed`);

if (failed > 0) {
    quit(1);
}