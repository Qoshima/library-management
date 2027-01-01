# Library Management System

**Astana IT University — SE-2524**  
Advanced Databases (NoSQL) · Topic 14 · Assignment 3 and Midterm

A university library database for searching books, checking availability, registering readers, reserving editions, issuing physical copies and returning loans.

## Team and modules

| Student | Module | Collections | API port |
| --- | --- | --- | --- |
| Ulzhan Musakhan | Book Catalog | books, copies | 3002 |
| Yernur Alimbekov | Members & Reservations | members, reservations | 3001 |
| Assel Yermekkyzy | Loans | loans | 3003 |

All three Express services use the same MongoDB database, `library_management`. Publication and contact information are embedded; copies, reservations and loans reference their parent documents by ObjectId. Copies duplicate the book title for shelf lists. Availability is calculated from open loans; a partial unique index prevents two open loans for the same copy.

## Requirements

- Node.js 24 or newer and npm (versions used during development may differ by workstation).
- MongoDB Community Server 8.x or newer (tested with MongoDB locally), mongosh and MongoDB Database Tools (`mongoimport`).
- Git and a Bash-compatible terminal (macOS/Linux or Git Bash on Windows).
- Express and MongoDB Node.js Driver 8.x are installed from each module's lockfile.

Check the installed versions with:

```bash
node -v
npm -v
mongod --version
mongosh --version
mongoimport --version
```

## Rebuild the database

Clone the repository and run the commands from its root. Start MongoDB first. **Use an empty, disposable database on a local MongoDB instance.** The generators may insert or replace data; do not run these commands against real library records.

```bash
git clone https://github.com/Qoshima/library-management.git
cd library-management

export MONGODB_URI="mongodb://127.0.0.1:27017"
export MONGODB_DB="library_management"
DB_URI="$MONGODB_URI/$MONGODB_DB"

mongosh "$DB_URI" --file schema/create_collections.js

node data/generate_catalog.js
node data/generate_members.js

mongoimport --uri "$DB_URI" --collection books --file data/books.json --jsonArray --stopOnError
mongosh "$DB_URI" --file data/import_copies.js
mongoimport --uri "$DB_URI" --collection members --file data/members.json --jsonArray --stopOnError

mongosh "$DB_URI" --file data/generate_reservations.js
mongosh "$DB_URI" --file data/generate_loans.js
```

For a separate test instance, set the URI to its port (for example 27018) **before** running all commands. Keep the database name `library_management` because the schema and query scripts use that name. The JSON imports use Extended JSON; copies, reservations and loans are inserted with `insertMany()`. All reader data is synthetic. Loan and reservation dates are relative to the rebuild date, and the generated loan records may vary between runs.

### Expected initial counts

| Collection | Documents |
| --- | ---: |
| books | 1,000 |
| copies | 3,000 |
| members | 500 |
| reservations | 200 |
| loans | 2,000 |
| Total | 6,700 |

Check counts, references and rejected inserts:

```bash
mongosh "$DB_URI" --eval 'db.getCollectionNames().sort().forEach(n => print(n + ": " + db.getCollection(n).countDocuments()))'
mongosh "$DB_URI" --file data/check_catalog.js
mongosh "$DB_URI" --file data/check_loans.js
mongosh "$DB_URI" --file data/rejected_insert_demo.js
mongosh "$DB_URI" --file tests/members_validation.js
mongosh "$DB_URI" --file tests/reservations_validation.js
mongosh "$DB_URI" --file tests/members_data_verification.js
mongosh "$DB_URI" --file tests/reservations_data_verification.js
```

## CRUD demonstrations

Scripts are under [queries/midterm/](queries/midterm/). Run them on the disposable database; write demonstrations modify data. To run the catalog and member/reservation groups in their intended order:

```bash
for n in 01 02 03 04 05 06 09 07 08; do
  mongosh "$DB_URI" --file "queries/midterm/catalog_q$n.js" || break
done
for n in 01 02 03 04; do
  mongosh "$DB_URI" --file "queries/midterm/members_q$n.js" || break
done
for n in 01 02 03 04; do
  mongosh "$DB_URI" --file "queries/midterm/reservations_q$n.js" || break
done
```

The catalog write sequence creates an edition and copies, updates the title in both collections, corrects a publication year with `$inc`, and removes the demonstration records. The member and reservation demonstrations also create temporary records. Loan query scripts cover open loans, issue/return, date filters, logical operators, reference lookups and deletion. Run write/delete queries only on the disposable database. For example:

```bash
mongosh "$DB_URI" --file queries/midterm/q01_view_open_loans.js
mongosh "$DB_URI" --file queries/midterm/q05_overdue_loans.js
mongosh "$DB_URI" --file queries/midterm/q11_lookup_references.js
```

## Install and start the application

```bash
npm ci
(cd app/members && npm ci)
(cd app/loans && npm ci)
test -f .env || cp .env.example .env
```

Open three terminals at the repository root. Set the same database URI in every terminal (use the test instance port if applicable):

```bash
# Terminal 1
MONGODB_URI="mongodb://127.0.0.1:27017" MONGODB_DB=library_management PORT=3002 npm start

# Terminal 2
cd app/members
MONGODB_URI="mongodb://127.0.0.1:27017" MONGODB_DB=library_management PORT=3001 npm start

# Terminal 3
cd app/loans
MONGODB_URI="mongodb://127.0.0.1:27017" MONGODB_DB=library_management PORT=3003 npm start
```

The environment examples contain local placeholder settings. Keep actual connection settings and credentials out of Git.

### Main API routes

| Module | Method | Endpoint |
| --- | --- | --- |
| Catalog | GET | /api/books, /api/books/:id, /api/books/:id/availability, /api/copies?shelf=A-1 |
| Catalog | POST, PATCH | /api/books, /api/books/:id |
| Members | GET, POST, PATCH, DELETE | /api/members (GET/POST), /api/members/:id (GET/PATCH/DELETE) |
| Reservations | GET, POST | /api/reservations |
| Reservations | PATCH, DELETE | /api/reservations/:id/cancel, /api/reservations/:id |
| Loans | GET | /api/loans, /api/loans/overdue, /api/loans/:id |
| Loans | POST, PATCH | /api/loans, /api/loans/:id/return |

```bash
curl 'http://127.0.0.1:3002/api/books?genre=Fantasy'
curl 'http://127.0.0.1:3001/health'
curl 'http://127.0.0.1:3003/api/loans'
```

## Node.js driver and tests

Use the same exported environment variables as for database setup. The catalog driver demonstration reads books, inserts a temporary book and removes it.

```bash
node app/catalog.js
npm test
(cd app/members && npm test)
(cd app/loans && npm test)
```

Run these on a freshly populated test database, before other write demonstrations. Catalog (10 tests) and Members (12 tests) use real MongoDB; Loans contains 12 mock-based API tests. The team also manually verified the complete integration scenario on an isolated MongoDB instance: register a member, reserve a book, issue a copy, complete the reservation, decrease availability, return the copy and restore availability.

## Repository layout

- `schema/` — five collection validators and indexes.
- `data/` — generation, import, verification and individual sample documents.
- `queries/midterm/` — CRUD and aggregation demonstrations.
- `app/` — Node.js driver example and three API modules.
- `tests/` — database validation and data verification.
- `docs/midterm/` — UML diagrams and project documentation.
