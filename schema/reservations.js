db.createCollection("reservations", {
    validator: {
        $and: [
            {
                $jsonSchema: {
                    bsonType: "object",
                    required: [
                        "memberId",
                        "bookId",
                        "reservedAt",
                        "expiresAt",
                        "status"
                    ],
                    properties: {
                        _id: {
                            bsonType: "objectId"
                        },
                        memberId: {
                            bsonType: "objectId"
                        },
                        bookId: {
                            bsonType: "objectId"
                        },
                        reservedAt: {
                            bsonType: "date"
                        },
                        expiresAt: {
                            bsonType: "date"
                        },
                        status: {
                            enum: [
                                "pending",
                                "completed",
                                "cancelled",
                                "expired"
                            ]
                        }
                    }
                }
            },
            {
                $expr: {
                    $gt: ["$expiresAt", "$reservedAt"]
                }
            }
        ]
    },
    validationLevel: "strict",
    validationAction: "error"
});

db.reservations.createIndex({ memberId: 1, status: 1 });
db.reservations.createIndex({ bookId: 1, status: 1 });
db.reservations.createIndex({ status: 1, expiresAt: 1 });

print("Reservations collection created successfully.");
