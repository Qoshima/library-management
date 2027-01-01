// Operation 3: What open loans does a library member have?

const database = db.getSiblingDB("library_management");
const member = database.members.findOne({ status: "active" });

printjson(database.loans.find(
  { memberId: member._id, returnedAt: null },
  { _id: 0, copyId: 1, borrowedAt: 1, dueAt: 1, returnedAt: 1 }
).sort({ dueAt: 1 }).limit(20).toArray());
