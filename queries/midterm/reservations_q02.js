// Operation 8: How can a reader reserve a book with valid references?

const memberId = ObjectId(
    "677500000000000100000001"
);

const bookId = ObjectId(
    "677500000000000000000001"
);

const reservationId = ObjectId(
    "6775000000000002ffffffff"
);

const member = db.members.findOne({
    _id: memberId,
    status: "active"
});

if (!member) {
    throw new Error("Active member not found.");
}

const book = db.books.findOne({
    _id: bookId
});

if (!book) {
    throw new Error("Book not found.");
}

const existing = db.reservations.findOne({
    memberId,
    bookId,
    status: "pending"
});

if (existing) {
    throw new Error(
        "Member already has a pending reservation."
    );
}

const now = new Date();

const reservation = {
    _id: reservationId,
    memberId,
    bookId,
    reservedAt: now,
    expiresAt: new Date(
        now.getTime() + 3 * 24 * 60 * 60 * 1000
    ),
    status: "pending"
};

const result = db.reservations.insertOne(
    reservation
);

print("Reservation creation result:");
printjson(result);

print("Created reservation:");
printjson(
    db.reservations.findOne({_id: reservationId})
);

print(`Member: ${member.fullName}`);
print(`Book: ${book.title}`);
