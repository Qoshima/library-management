const DAY = 24 * 60 * 60 * 1000;
const now = new Date();

if (db.getName() !== "library_management") {
    throw new Error("Incorrect database.");
}

const ids = [];

for (let i = 1; i <= 200; i++) {
    ids.push(
        new ObjectId(
            "6775000000000002" +
            i.toString(16).padStart(8, "0")
        )
    );
}

// Ensure that only the original demonstration dataset exists.
const total = db.reservations.countDocuments();
const seeded = db.reservations.countDocuments({
    _id: { $in: ids }
});

if (total !== 200 || seeded !== 200) {
    throw new Error(
        "Refresh aborted: collection is not the original demo dataset."
    );
}

const pendingIds = ids.slice(0, 40);

const pending = db.reservations.countDocuments({
    _id: { $in: pendingIds },
    status: "pending"
});

if (pending !== 40) {
    throw new Error(
        "Refresh aborted: original pending reservations have changed."
    );
}

const result = db.reservations.updateMany(
    {
        _id: { $in: pendingIds },
        status: "pending"
    },
    {
        $set: {
            reservedAt: now,
            expiresAt: new Date(now.getTime() + 3 * DAY)
        }
    }
);

printjson({
    matched: result.matchedCount,
    modified: result.modifiedCount,
    totalReservations: db.reservations.countDocuments()
});
