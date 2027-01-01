const database = db.getSiblingDB("library_management");
const member = database.members.findOne({ status: "active" });

database.loans.find(
  { memberId: member._id, returnedAt: { $ne: null } },
  { _id: 0, copyId: 1, borrowedAt: 1, dueAt: 1, returnedAt: 1 }
).sort({ returnedAt: -1 }).limit(20);