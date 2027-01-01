const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { ObjectId } = require("mongodb");

const { connectDB } = require("../db");
const { createApp } = require("./server");

let client;
let db;
let app;

before(async () => {
    client = await connectDB();

    db = client.db(
        process.env.MONGODB_DB || "library_management"
    );

    app = createApp(db);
});

after(async () => {
    if (client) {
        await client.close();
    }
});

// Test 1: List books
test("GET /api/books", async () => {
    const response = await request(app)
        .get("/api/books");

    assert.equal(response.status, 200);
    assert.ok(response.body.length > 0);
    assert.ok(response.body.length <= 10);
});

// Test 2: Filter books by genre
test("Filter books by genre", async () => {
    const response = await request(app)
        .get("/api/books?genre=Fantasy");

    assert.equal(response.status, 200);
    assert.ok(response.body.length > 0);

    for (const book of response.body) {
        assert.ok(book.genres.includes("Fantasy"));
    }
});

// Test 3: Find book by ID
test("Find book by ID", async () => {
    const response = await request(app)
        .get("/api/books/677500000000000000000001");

    assert.equal(response.status, 200);
    assert.equal(response.body.title, "The Last Wish");
});

// Test 4: Invalid ObjectId
test("Reject invalid book ID", async () => {
    const response = await request(app)
        .get("/api/books/abc");

    assert.equal(response.status, 400);
});

// Test 5: Book not found
test("Return 404 for missing book", async () => {
    const response = await request(app)
        .get("/api/books/000000000000000000000000");

    assert.equal(response.status, 404);
});

// Test 6: Find copies by shelf
test("Find copies by shelf", async () => {
    const response = await request(app)
        .get("/api/copies?shelf=A-1");

    assert.equal(response.status, 200);
    assert.ok(response.body.length > 0);

    for (const copy of response.body) {
        assert.equal(copy.shelf, "A-1");
    }
});

// Test 7: Missing shelf
test("Reject missing shelf parameter", async () => {
    const response = await request(app)
        .get("/api/copies");

    assert.equal(response.status, 400);
});

// Test 8: Create book and synchronize titles
test("Create book and synchronize copy titles", async () => {
    const isbn = "9780009990021";
    let bookId;

    const existing = await db.collection("books")
        .findOne({ isbn });

    assert.equal(existing, null);

    const book = {
        title: "Catalog API Test",
        isbn: isbn,
        authors: ["Test Author"],
        genres: ["Programming"],
        publication: {
            publisher: "Test Publisher",
            year: 2026,
            language: "English"
        }
    };

    try {
        const created = await request(app)
            .post("/api/books")
            .send(book);

        assert.equal(created.status, 201);

        bookId = new ObjectId(created.body._id);

        const duplicate = await request(app)
            .post("/api/books")
            .send(book);

        assert.equal(duplicate.status, 409);

        const barcode = Date.now().toString();

        await db.collection("copies").insertMany([
            {
                bookId,
                bookTitle: book.title,
                barcode: `LIB-${barcode}1`,
                shelf: "TEST-API"
            },
            {
                bookId,
                bookTitle: book.title,
                barcode: `LIB-${barcode}2`,
                shelf: "TEST-API"
            }
        ]);

        const updated = await request(app)
            .patch(`/api/books/${bookId}`)
            .send({
                title: "Updated Catalog Test"
            });

        assert.equal(updated.status, 200);
        assert.equal(updated.body.copiesUpdated, 2);

        const copies = await db.collection("copies")
            .find({ bookId })
            .toArray();

        assert.equal(copies.length, 2);

        for (const copy of copies) {
            assert.equal(
                copy.bookTitle,
                "Updated Catalog Test"
            );
        }

        const updatedBook = await db.collection("books")
            .findOne({ _id: bookId });

        assert.equal(
            updatedBook.title,
            "Updated Catalog Test"
        );

    } finally {
        if (bookId) {
            await db.collection("copies").deleteMany({
                bookId
            });

            await db.collection("books").deleteOne({
                _id: bookId
            });
        }
    }
});
test("Check book availability", async () => {
    const id = "677500000000000000000001";

    const response = await request(app)
        .get(`/api/books/${id}/availability`);

    const loansExist = await db.listCollections({
        name: "loans"
    }).hasNext();

    if (!loansExist) {
        assert.equal(response.status, 503);
        assert.equal(
            response.body.error,
            "Loans collection is not ready"
        );
    } else {
        assert.equal(response.status, 200);

        const copies = await db.collection("copies")
            .find({ bookId: new ObjectId(id) })
            .toArray();

        const activeLoans = await db.collection("loans")
            .find({
                copyId: {
                    $in: copies.map(copy => copy._id)
                },
                returnedAt: { $type: "null" }
            })
            .toArray();

        const borrowedIds = new Set(
            activeLoans.map(loan => String(loan.copyId))
        );

        const expectedIds = copies
            .filter(copy => !borrowedIds.has(String(copy._id)))
            .map(copy => String(copy._id))
            .sort();

        const actualIds = response.body.copies
            .map(copy => String(copy._id))
            .sort();

        assert.deepEqual(actualIds, expectedIds);
        assert.equal(response.body.availableCount, expectedIds.length);
    }
});

test("Reject invalid availability ID", async () => {
    const response = await request(app)
        .get("/api/books/abc/availability");

    assert.equal(response.status, 400);
});