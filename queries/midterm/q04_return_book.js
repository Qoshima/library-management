// Operation 7: How can a librarian record the return of an open loan?

const database = db.getSiblingDB("library_management");
const loan = database.loans.findOne({ returnedAt: null });

printjson(database.loans.updateOne(
  { _id: loan._id, returnedAt: { $type: "null" } },
  { $set: { returnedAt: new Date() } }
));
