// Run from the repository root against an empty library_management database.
db = db.getSiblingDB("library_management");
load("schema/catalog.js");
load("schema/members.js");
load("schema/reservations.js");
load("schema/loans.js");
print("All five collections and indexes are ready.");
