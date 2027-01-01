const database = db.getSiblingDB("library_management");

database.loans.find({
  $or: [ { returnedAt: null }, { returnedAt: { $ne: null } } ],
  $nor: [ { memberId: { $exists: false } } ],
  dueAt: { $not: { $lt: new Date("2020-01-01") } }
}, { _id: 0, memberId: 1, copyId: 1, returnedAt: 1 }).limit(10);