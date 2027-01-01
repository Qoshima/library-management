const database = db.getSiblingDB("library_management");
const loan = database.loans.findOne({ returnedAt: null });

printjson(database.loans.updateOne(
  { _id: loan._id, returnedAt: { $type: "null" } },
  { $set: { returnedAt: new Date() } }
));