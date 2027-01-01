// Operations 3 and 6: Which loans were borrowed during 2026 and due by the end of that year?
const database = db.getSiblingDB("library_management");

printjson(database.loans.find(
  {
    $and: [
      { borrowedAt: { $gt: new Date("2026-01-01") } },
      { dueAt: { $lte: new Date("2026-12-31T23:59:59.999Z") } }
    ]
  },
  { _id: 0, memberId: 1, copyId: 1, borrowedAt: 1, dueAt: 1 }
).sort({ dueAt: 1 }).limit(20).toArray());
