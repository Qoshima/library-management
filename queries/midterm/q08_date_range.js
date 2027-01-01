const database = db.getSiblingDB("library_management");

database.loans.find(
  {
    $and: [
      { borrowedAt: { $gt: new Date("2026-01-01") } },
      { dueAt: { $lte: new Date("2026-12-31") } }
    ]
  },
  { _id: 0, memberId: 1, copyId: 1, borrowedAt: 1, dueAt: 1 }
).sort({ dueAt: 1 }).limit(20);