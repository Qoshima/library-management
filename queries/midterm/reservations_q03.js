// Q03: Cancel an active reservation.

const reservationId = ObjectId(
    "6775000000000002ffffffff"
);

const before = db.reservations.findOne({
    _id: reservationId
});

if (!before) {
    throw new Error("Reservation not found.");
}

print("Status before update:");
print(before.status);

const result = db.reservations.updateOne(
    {
        _id: reservationId,
        status: "pending",
        expiresAt: {$gt: new Date()}
    },
    {
        $set: {
            status: "cancelled"
        }
    }
);

if (result.matchedCount === 0) {
    throw new Error(
        "Only active pending reservations can be cancelled."
    );
}

print("Update result:");
printjson(result);

print("Status after update:");
print(
    db.reservations.findOne({
        _id: reservationId
    }).status
);
