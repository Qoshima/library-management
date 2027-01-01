const database = db.getSiblingDB("library_management");

database.loans.find(
  { $and: [ { returnedAt: null }, { dueAt: { $lt: new Date() } } ] },
  { _id: 0, memberId: 1, copyId: 1, dueAt: 1 }
).sort({ dueAt: 1 }).limit(50);