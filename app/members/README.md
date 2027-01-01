# Members and Reservations Module

Part of the Library Management System.

Developer: Yernur Alimbekov
Group: SE-2524

## 1. Overview

This module manages library members and book reservations
using Node.js, Express and MongoDB.

Database: library_management
API port: 3001

## 2. Data Model

### Members

- _id: ObjectId
- fullName: String
- contact: Embedded document containing email and phone
- status: active or inactive
- registeredAt: Date
- schemaVersion: Int32

### Reservations

- _id: ObjectId
- memberId: Reference to members
- bookId: Reference to books
- reservedAt: Date
- expiresAt: Date
- status: pending, completed, cancelled or expired

Contact information is embedded because it belongs to
a member and is commonly accessed together.

Reservations are stored separately because a member
can have multiple reservations over time.

## 3. Dataset

| Collection | Documents |
|---|---:|
| members | 500 |
| reservations | 200 |

Members:

- Active: 421
- Inactive: 79

Reservations:

- Pending: 40
- Completed: 100
- Cancelled: 30
- Expired: 30

All generated data is synthetic.

## 4. Validation and Indexes

Both collections use strict MongoDB schema validation.

Members have a unique index on contact.email.

Reservations have compound indexes on:

- memberId and status
- bookId and status
- status and expiresAt

References are checked by application logic and
data verification scripts.

## 5. Database Setup

Run the following commands from the repository root
when initializing a fresh database.

MongoDB must be running locally.

```bash
mongosh library_management --file schema/members.js
mongosh library_management --file schema/reservations.js

./data/import_members.sh
```

Import the books dataset from the catalog module
before generating reservations.

```bash
mongosh library_management --file data/generate_reservations.js
```

The reservations generator requires an empty
reservations collection.

## 6. Run the API

```bash
cd app/members
npm ci
cp .env.example .env
npm start
```

The API is available at:

http://localhost:3001

Environment variables:

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=library_management
```

## 7. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Health check |
| GET | /api/members | List members |
| GET | /api/members/:id | Find member |
| POST | /api/members | Register member |
| PATCH | /api/members/:id | Update member |
| DELETE | /api/members/:id | Delete member |
| GET | /api/reservations | List reservations |
| POST | /api/reservations | Create reservation |
| PATCH | /api/reservations/:id/cancel | Cancel reservation |
| DELETE | /api/reservations/:id | Delete cancelled reservation |

Examples:

```bash
curl http://localhost:3001/health

curl 'http://localhost:3001/api/members?status=active&q=Alex&limit=3'

curl 'http://localhost:3001/api/reservations?status=pending&limit=3'
```

## 8. Business Rules

- Member emails must be unique.
- Only active members can create reservations.
- Referenced members and books must exist.
- Reservations expire after 72 hours.
- Duplicate active reservations are rejected.
- Expired reservations are excluded from active results.
- Only cancelled reservations can be deleted.
- Members with related records cannot be deleted.

The module demonstrates application-level business
rules. It is not designed as a production system
with concurrent transaction guarantees.

## 9. Testing

Run database tests from the repository root:

```bash
mongosh library_management --file tests/members_validation.js
mongosh library_management --file tests/reservations_validation.js
mongosh library_management --file tests/members_data_verification.js
mongosh library_management --file tests/reservations_data_verification.js
```

Run HTTP integration tests:

```bash
cd app/members
npm test
```

Verified results:

| Test group | Passed |
|---|---:|
| Members validation | 9 |
| Reservations validation | 8 |
| Members data verification | 9 |
| Reservations data verification | 14 |
| HTTP API tests | 12 |
| Total | 52 |

HTTP tests use Supertest and Node.js assertions.

Temporary test documents are removed after testing.

## 10. MongoDB CRUD Demonstration

The queries/midterm directory contains eight scripts:

- members_q01.js - Read
- members_q02.js - Create
- members_q03.js - Update
- members_q04.js - Delete
- reservations_q01.js - Read with aggregation
- reservations_q02.js - Create
- reservations_q03.js - Update
- reservations_q04.js - Delete

Run each group in numerical order because the
write demonstrations use temporary documents.

## 11. Refresh Demonstration Reservations

Before a demonstration, original pending reservation
dates can be refreshed from the repository root:

```bash
mongosh library_management --file data/refresh_demo_reservations.js
```

This script is only for the original synthetic dataset.

It preserves document identifiers and references.
It refuses to run when the expected dataset or
pending reservation records have changed.

Do not use it for real library data.

