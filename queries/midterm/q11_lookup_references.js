const database = db.getSiblingDB("library_management");

database.loans.aggregate([
  { $match: { returnedAt: null } },
  { $lookup: { from: "members", localField: "memberId", foreignField: "_id", as: "member" } },
  { $unwind: "$member" },
  { $lookup: { from: "copies", localField: "copyId", foreignField: "_id", as: "copy" } },
  { $unwind: "$copy" },
  { $lookup: { from: "books", localField: "copy.bookId", foreignField: "_id", as: "book" } },
  { $unwind: "$book" },
  {
    $project: {
      _id: 0,
      memberName: "$member.fullName",
      bookTitle: "$book.title",
      dueAt: 1,
      returnedAt: 1
    }
  },
  { $sort: { dueAt: 1 } },
  { $limit: 10 }
]);