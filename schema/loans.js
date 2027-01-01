const database = db.getSiblingDB("library_management");

if (!database.getCollectionNames().includes("loans")) {
  database.createCollection("loans", {
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["memberId", "copyId", "borrowedAt", "dueAt", "returnedAt"],
        additionalProperties: false,
        properties: {
          _id: { bsonType: "objectId" },
          memberId: { bsonType: "objectId" },
          copyId: { bsonType: "objectId" },
          borrowedAt: { bsonType: "date" },
          dueAt: { bsonType: "date" },
          returnedAt: { bsonType: ["date", "null"] }
        }
      }
    },
    validationLevel: "strict",
    validationAction: "error"
  });
}

database.loans.createIndex(
  { copyId: 1 },
  {
    name: "uniq_open_loan_per_copy",
    unique: true,
    partialFilterExpression: { returnedAt: { $type: "null" } }
  }
);

database.loans.createIndex(
  { memberId: 1, returnedAt: 1 },
  { name: "member_open_loans" }
);

database.loans.createIndex(
  { returnedAt: 1, dueAt: 1 },
  { name: "open_due_loans" }
);

print("loans collection and indexes are ready");