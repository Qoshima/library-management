// Operation 3: Which open loans are overdue or due within the next seven days?

const database = db.getSiblingDB("library_management");
const now = new Date();
const deadline = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
printjson(database.loans.find({
  $or: [
    { dueAt: { $lt: now } },
    { dueAt: { $gte: now, $lte: deadline } }
  ],
  $nor: [{ returnedAt: { $ne: null } }],
  dueAt: { $not: { $type: "string" } }
}, { _id: 0, memberId: 1, copyId: 1, dueAt: 1, returnedAt: 1 })
.sort({ dueAt: 1 }).limit(10).toArray());
