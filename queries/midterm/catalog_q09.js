// Operation 9 (edition maintenance): how can a librarian correct a publication year?
// Run after catalog_q04 and before catalog_q07, on the demo edition only.
db = db.getSiblingDB("library_management");
const demoEditionId = ObjectId("6775ff000000000000000001");
const result = db.books.updateOne(
  { _id: demoEditionId, "publication.year": NumberInt(2026) },
  { $inc: { "publication.year": NumberInt(1) } }
);
if (result.matchedCount !== 1) {
  throw new Error("Expected demo edition with publication year 2026; run catalog_q04 first.");
}
printjson(result);
printjson(db.books.findOne({ _id: demoEditionId }, { title: 1, "publication.year": 1 }));
