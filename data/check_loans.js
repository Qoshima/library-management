const database = db.getSiblingDB("library_management");

printjson({
  total: database.loans.countDocuments(),
  open: database.loans.countDocuments({ returnedAt: null }),
  returned: database.loans.countDocuments({ returnedAt: { $ne: null } }),
  overdue: database.loans.countDocuments({ returnedAt: null, dueAt: { $lt: new Date() } }),
  activeMembers: database.members.countDocuments({ status: "active" })
});

printjson(database.loans.aggregate([
  { $lookup: { from: "members", localField: "memberId", foreignField: "_id", as: "m" } },
  { $match: { m: { $size: 0 } } },
  { $count: "orphanMembers" }
]).toArray());

printjson(database.loans.aggregate([
  { $lookup: { from: "copies", localField: "copyId", foreignField: "_id", as: "c" } },
  { $match: { c: { $size: 0 } } },
  { $count: "orphanCopies" }
]).toArray());