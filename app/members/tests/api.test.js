const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");

const app = require("../app");
const { connectDB, closeDB } = require("../config/database");

before(async () => {
    await connectDB();
});

after(async () => {
    await closeDB();
});

test("GET /health returns 200", async () => {
    const response = await request(app)
        .get("/health")
        .expect(200);

    assert.equal(response.body.status, "ok");
});

test("GET /api/members returns members", async () => {
    const response = await request(app)
        .get("/api/members")
        .expect(200);

    assert.ok(Array.isArray(response.body.items));
    assert.ok(response.body.total > 0);
});

test("Members pagination works", async () => {
    const response = await request(app)
        .get("/api/members?page=2&limit=3")
        .expect(200);

    assert.equal(response.body.items.length, 3);
    assert.equal(response.body.page, 2);
    assert.equal(response.body.limit, 3);
});

test("Members search and status filtering work", async () => {
    const response = await request(app)
        .get("/api/members?status=active&q=Alex")
        .expect(200);

    assert.ok(response.body.items.length > 0);

    for (const member of response.body.items) {
        assert.equal(member.status, "active");
        assert.match(member.fullName, /Alex/i);
    }
});

test("GET member by ID works", async () => {
    const response = await request(app)
        .get("/api/members/677500000000000100000001")
        .expect(200);

    assert.equal(response.body.fullName, "Alex Clark");
});

test("Invalid member ID returns 400", async () => {
    await request(app)
        .get("/api/members/invalid-id")
        .expect(400);
});

test("Nonexistent member returns 404", async () => {
    await request(app)
        .get("/api/members/000000000000000000000000")
        .expect(404);
});

test("GET /api/reservations returns reservations", async () => {
    const response = await request(app)
        .get("/api/reservations")
        .expect(200);

    assert.ok(Array.isArray(response.body.items));
    assert.ok(response.body.total > 0);
});

test("Active reservations include referenced data", async () => {
    const response = await request(app)
        .get("/api/reservations?status=pending&limit=3")
        .expect(200);

    assert.ok(response.body.items.length > 0);

    for (const reservation of response.body.items) {
        assert.equal(reservation.status, "pending");
        assert.ok(reservation.memberName);
        assert.ok(reservation.bookTitle);
        assert.ok(new Date(reservation.expiresAt) > new Date());
    }
});

test("Unknown route returns 404", async () => {
    await request(app)
        .get("/unknown")
        .expect(404);
});

const { randomUUID } = require("node:crypto");
const { getDB } = require("../config/database");

test("Members API CRUD lifecycle", async () => {
    const db = getDB();
    const email = `api-test-${randomUUID()}@example.com`;

    const data = {
        fullName: "API Test Member",
        contact: {
            email,
            phone: "+77001234567"
        },
        status: "active"
    };

    try {
        // CREATE
        await request(app)
            .post("/api/members")
            .send(data)
            .expect(201);

        const member = await db.collection("members")
            .findOne({ "contact.email": email });

        assert.ok(member);

        const id = member._id.toString();

        // READ
        const readResponse = await request(app)
            .get(`/api/members/${id}`)
            .expect(200);

        assert.equal(readResponse.body.fullName, data.fullName);

        // UPDATE
        await request(app)
            .patch(`/api/members/${id}`)
            .send({ fullName: "Updated Test Member" })
            .expect(200);

        const updated = await db.collection("members")
            .findOne({ _id: member._id });

        assert.equal(updated.fullName, "Updated Test Member");

        // DUPLICATE EMAIL
        await request(app)
            .post("/api/members")
            .send(data)
            .expect(409);

        // DELETE
        await request(app)
            .delete(`/api/members/${id}`)
            .expect(200);

        await request(app)
            .get(`/api/members/${id}`)
            .expect(404);

    } finally {
        await db.collection("members")
            .deleteOne({ "contact.email": email });
    }
});

test("Reservations API CRUD lifecycle", async () => {
    const db = getDB();
    const email = `reservation-test-${randomUUID()}@example.com`;

    let member;

    try {
        await request(app)
            .post("/api/members")
            .send({
                fullName: "Reservation Test Member",
                contact: {
                    email,
                    phone: "+77001234567"
                },
                status: "active"
            })
            .expect(201);

        member = await db.collection("members")
            .findOne({ "contact.email": email });

        const book = await db.collection("books").findOne({});

        assert.ok(member);
        assert.ok(book);

        const data = {
            memberId: member._id.toString(),
            bookId: book._id.toString()
        };

        // CREATE
        await request(app)
            .post("/api/reservations")
            .send(data)
            .expect(201);

        const reservation = await db.collection("reservations")
            .findOne({
                memberId: member._id,
                bookId: book._id
            });

        assert.ok(reservation);
        assert.equal(reservation.status, "pending");

        const id = reservation._id.toString();

        // REJECT DUPLICATE RESERVATION
        await request(app)
            .post("/api/reservations")
            .send(data)
            .expect(409);

        // UPDATE STATUS
        await request(app)
            .patch(`/api/reservations/${id}/cancel`)
            .expect(200);

        const cancelled = await db.collection("reservations")
            .findOne({ _id: reservation._id });

        assert.equal(cancelled.status, "cancelled");

        // DELETE
        await request(app)
            .delete(`/api/reservations/${id}`)
            .expect(200);

        const deleted = await db.collection("reservations")
            .findOne({ _id: reservation._id });

        assert.equal(deleted, null);

    } finally {
        if (member) {
            await db.collection("reservations")
                .deleteMany({ memberId: member._id });
        }

        await db.collection("members")
            .deleteOne({ "contact.email": email });
    }
});
