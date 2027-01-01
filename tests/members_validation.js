const testId = new ObjectId();

const validMember = {
    _id: testId,
    fullName: "Test Member",
    contact: {
        email: `test-${testId}@example.com`,
        phone: "+77001234567"
    },
    status: "active",
    registeredAt: new Date(),
    schemaVersion: NumberInt(2)
};

let passed = 0;
let failed = 0;

function expectRejected(name, document, expectedCode = 121) {
    try {
        db.members.insertOne(document);
        print(`[FAIL] ${name}: document accepted`);
        db.members.deleteOne({ _id: document._id });
        failed++;
    } catch (error) {
        if (error.code === expectedCode) {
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
    db.members.insertOne(validMember);
    print("[PASS] Valid member inserted");
    passed++;

    expectRejected("Invalid fullName", {
        ...validMember,
        _id: new ObjectId(),
        fullName: "A"
    });

    expectRejected("Invalid email", {
        ...validMember,
        _id: new ObjectId(),
        contact: {
            email: "invalid-email",
            phone: "+77001234567"
        }
    });

    expectRejected("Invalid phone", {
        ...validMember,
        _id: new ObjectId(),
        contact: {
            email: "phone-test@example.com",
            phone: "123"
        }
    });

    expectRejected("Invalid status", {
        ...validMember,
        _id: new ObjectId(),
        status: "unknown"
    });

    expectRejected("Invalid date type", {
        ...validMember,
        _id: new ObjectId(),
        registeredAt: "2027-01-01"
    });

    expectRejected("Invalid schema version", {
        ...validMember,
        _id: new ObjectId(),
        schemaVersion: NumberInt(1)
    });

    expectRejected("Missing required fields", {
        _id: new ObjectId(),
        fullName: "Incomplete Member"
    });

    expectRejected("Duplicate email", {
        ...validMember,
        _id: new ObjectId()
    }, 11000);

} finally {
    db.members.deleteOne({ _id: testId });
}

print(`\nResults: ${passed} passed, ${failed} failed`);

if (failed > 0) {
    quit(1);
}
