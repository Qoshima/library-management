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
