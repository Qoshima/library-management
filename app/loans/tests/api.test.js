const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { ObjectId } = require("mongodb");

const database = require("../src/config/database");

const memberId = new ObjectId();
const copyId = new ObjectId();
const bookId = new ObjectId();
const loanId = new ObjectId();

let member;
let copy;
let duplicate;
let reservationFilter;
let returnFilter;

database.getDb = () => ({
  collection(name) {
    switch (name) {
      case "members":
        return {
          findOne: async () => member
        };

      case "copies":
        return {
          findOne: async () => copy
        };

      case "loans":
        return {
          findOne: async () => null,

          insertOne: async () => {
            if (duplicate) {
              const error = new Error("Duplicate loan");
              error.code = 11000;
              throw error;
            }

            return { insertedId: loanId };
          },

          updateOne: async (filter) => {
            returnFilter = filter;
            return { matchedCount: 1 };
          }
        };

      case "reservations":
        return {
          updateMany: async (filter) => {
            reservationFilter = filter;
            return { modifiedCount: 1 };
          }
        };

      default:
        throw new Error(`Unexpected collection: ${name}`);
    }
  }
});

const app = require("../src/app");

beforeEach(() => {
  member = { _id: memberId, status: "active" };
  copy = { _id: copyId, bookId };
  duplicate = false;
  reservationFilter = undefined;
  returnFilter = undefined;
});

const validData = {
  memberId: memberId.toHexString(),
  copyId: copyId.toHexString()
};

test("Reject invalid loan ID", async () => {
  await request(app)
    .get("/api/loans/invalid")
    .expect(400);
});

test("Return 404 for a missing loan", async () => {
  await request(app)
    .get(`/api/loans/${loanId}`)
    .expect(404);
});

test("Reject invalid member filter", async () => {
  await request(app)
    .get("/api/loans?memberId=invalid")
    .expect(400);
});

test("Reject missing memberId and copyId", async () => {
  await request(app)
    .post("/api/loans")
    .send({})
    .expect(400);
});

test("Reject invalid copyId", async () => {
  await request(app)
    .post("/api/loans")
    .send({ ...validData, copyId: "invalid" })
    .expect(400);
});

test("Reject nonexistent member", async () => {
  member = null;

  await request(app)
    .post("/api/loans")
    .send(validData)
    .expect(404);
});

test("Reject inactive member", async () => {
  member.status = "inactive";

  await request(app)
    .post("/api/loans")
    .send(validData)
    .expect(409);
});

test("Reject nonexistent copy", async () => {
  copy = null;

  await request(app)
    .post("/api/loans")
    .send(validData)
    .expect(404);
});

test("Reject duplicate active loan", async () => {
  duplicate = true;

  await request(app)
    .post("/api/loans")
    .send(validData)
    .expect(409);
});

test("Create loan and complete only valid reservations", async () => {
  const response = await request(app)
    .post("/api/loans")
    .send(validData)
    .expect(201);

  assert.equal(response.body.returnedAt, null);
  assert.equal(reservationFilter.status, "pending");

  assert.ok(reservationFilter.memberId.equals(memberId));
  assert.ok(reservationFilter.bookId.equals(bookId));
  assert.ok(reservationFilter.expiresAt.$gt instanceof Date);

  const duration =
    new Date(response.body.dueAt) -
    new Date(response.body.borrowedAt);

  assert.equal(duration, 14 * 24 * 60 * 60 * 1000);
});

test("Reject invalid return ID", async () => {
  await request(app)
    .patch("/api/loans/invalid/return")
    .expect(400);
});

test("Return an active loan", async () => {
  await request(app)
    .patch(`/api/loans/${loanId}/return`)
    .expect(200);

  assert.ok(returnFilter._id.equals(loanId));
  assert.deepEqual(returnFilter.returnedAt, {
    $type: "null"
  });
});
