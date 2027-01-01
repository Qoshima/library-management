db.createCollection("members", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: [
                "fullName",
                "contact",
                "status",
                "registeredAt",
                "schemaVersion"
            ],
            properties: {
                _id: {
                    bsonType: "objectId"
                },
                fullName: {
                    bsonType: "string",
                    minLength: 2,
                    maxLength: 100
                },
                contact: {
                    bsonType: "object",
                    required: ["email", "phone"],
                    properties: {
                        email: {
                            bsonType: "string",
                            pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"
                        },
                        phone: {
                            bsonType: "string",
                            pattern: "^\\+[1-9][0-9]{7,14}$"
                        }
                    }
                },
                status: {
                    enum: ["active", "inactive"]
                },
                registeredAt: {
                    bsonType: "date"
                },
                schemaVersion: {
                    bsonType: "int",
                    enum: [NumberInt(2)]
                }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});

db.members.createIndex(
    { "contact.email": 1 },
    { unique: true }
);

print("Members collection created successfully.");