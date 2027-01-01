// Operation 6: How can a librarian issue an available physical copy?

const database = db.getSiblingDB("library_management");
const member = database.members.findOne({ status: "active" });
const openCopyIds = database.loans.distinct("copyId", { returnedAt: null });
const copy = database.copies.findOne({ _id: { $nin: openCopyIds } });

const now = new Date();
const result = database.loans.insertOne({
  memberId: member._id,
  copyId: copy._id,
  borrowedAt: now,
  dueAt: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
  returnedAt: null
});

printjson(result);
