// Q04: Delete a cancelled demo reservation.

const reservationId = ObjectId(
    "6775000000000002ffffffff"
);

const result = db.reservations.deleteOne({
    _id: reservationId,
    status: "cancelled"
});

if (result.deletedCount !== 1) {
    throw new Error(
        "Cancelled demo reservation not found."
    );
}

print("Delete result:");
printjson(result);

print("Reservation exists after deletion:");

printjson(
    db.reservations.findOne({
        _id: reservationId
    }) !== null
);

print("Total reservations:");
print(db.reservations.countDocuments());
