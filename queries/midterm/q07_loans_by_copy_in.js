const database = db.getSiblingDB("library_management");
const copyIds = database.copies.find().limit(2).toArray().map(c => c._id);

database.loans.find(
  { copyId: { $in: copyIds } },
  { _id: 0, copyId: 1, borrowedAt: 1, returnedAt: 1 }
).sort({ borrowedAt: -1 }).limit(20);