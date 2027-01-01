const database = db.getSiblingDB("library_management");
const loan = database.loans.findOne({ returnedAt: { $ne: null } });

printjson(database.loans.deleteOne({ _id: loan._id }));