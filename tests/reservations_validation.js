const testId = new ObjectId();

const validReservation = {
    _id: testId,
    memberId: new ObjectId(),
    bookId: new ObjectId(),
    reservedAt: new Date("2027-01-01T10:00:00Z"),
    expiresAt: new Date("2027-01-04T10:00:00Z"),
    status: "pending"
};

let passed = 0;
let failed = 0;

function expectRejected(name, document) {
    try {
        db.reservations.insertOne(document);
        print(`[FAIL] ${name}: document accepted`);
        db.reservations.deleteOne({ _id: document._id });
        failed++;
    } catch (error) {
        if (error.code === 121) {
            print(`[PASS] ${name}`);
            print(`Error ${error.code}: ${error.message}`);
            passed++;
        } else {
            print(`[FAIL] ${name}: ${error.message}`);
            failed++;
        }
    }
}

try {
    db.reservations.insertOne(validReservation);
    print("[PASS] Valid reservation inserted");
    passed++;

    expectRejected("Invalid memberId type", {
        ...validReservation,
        _id: new ObjectId(),
        memberId: "invalid-id"
    });

    expectRejected("Invalid bookId type", {
        ...validReservation,
        _id: new ObjectId(),
        bookId: 123
    });

    expectRejected("Invalid status", {
        ...validReservation,
        _id: new ObjectId(),
        status: "unknown"
    });

    expectRejected("Invalid date type", {
        ...validReservation,
        _id: new ObjectId(),
        reservedAt: "2027-01-01"
    });

    expectRejected("Expiration before reservation", {
        ...validReservation,
        _id: new ObjectId(),
        expiresAt: new Date("2026-12-31T10:00:00Z")
    });

    expectRejected("Equal reservation and expiration dates", {
        ...validReservation,
        _id: new ObjectId(),
        expiresAt: validReservation.reservedAt
    });

    expectRejected("Missing required fields", {
        _id: new ObjectId(),
        status: "pending"
    });

} finally {
    db.reservations.deleteOne({ _id: testId });
}

print(`\nResults: ${passed} passed, ${failed} failed`);

if (failed > 0) {
    quit(1);
}
