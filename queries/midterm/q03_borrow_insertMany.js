// Operation 6 (historical data demonstration): How can two loan records be inserted together?

const database = db.getSiblingDB("library_management");
const member = database.members.findOne({ status: "active" });
const usedCopyIds = database.loans.distinct("copyId");
const copies = database.copies.find({ _id: { $nin: usedCopyIds } }).limit(2).toArray();

const base = new Date("2026-01-10T10:00:00Z");
const docs = copies.map((copy, i) => {
  const borrowedAt = new Date(base.getTime() + i * 3 * 86400000);
  return {
    memberId: member._id,
    copyId: copy._id,
    borrowedAt,
    dueAt: new Date(borrowedAt.getTime() + 14 * 86400000),
    returnedAt: new Date(borrowedAt.getTime() + 10 * 86400000)
  };
});

printjson(database.loans.insertMany(docs));
