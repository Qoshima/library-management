const database = db.getSiblingDB("library_management");

try {
  database.loans.insertOne({
    memberId: ObjectId(),
    copyId: ObjectId(),
    borrowedAt: new Date(),
    dueAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    returnedAt: "not returned"
  });
  print("UNEXPECTED: document was inserted");
} catch (e) {
  print("Rejected insert error:");
  print(e.message);
}