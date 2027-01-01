const express = require("express");
const { ObjectId } = require("mongodb");

const {
    listBooks,
    getBookById,
    listCopies,
    createBook,
    updateBookTitle,
    getAvailability
} = require("./service");

function createCatalogRouter(db) {
    const router = express.Router();

    // GET: Search books
    router.get("/books", async (req, res, next) => {
        try {
            const { q, genre } = req.query;

            if (
                (q !== undefined && typeof q !== "string") ||
                (genre !== undefined && typeof genre !== "string")
            ) {
                return res.status(400).json({
                    error: "Invalid search parameters"
                });
            }

            const books = await listBooks(db, req.query);
            res.json(books);
        } catch (error) {
            next(error);
        }
    });

    // GET: Find a book by ID
    router.get("/books/:id", async (req, res, next) => {
        try {
            if (!ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    error: "Invalid book ID"
                });
            }

            const book = await getBookById(db, req.params.id);

            if (!book) {
                return res.status(404).json({
                    error: "Book not found"
                });
            }

            res.json(book);
        } catch (error) {
            next(error);
        }
    });

    // GET: List copies by shelf
    router.get("/copies", async (req, res, next) => {
        try {
            const { shelf } = req.query;

            if (typeof shelf !== "string" || !shelf.trim()) {
                return res.status(400).json({
                    error: "Shelf is required"
                });
            }

            const copies = await listCopies(db, shelf.trim());
            res.json(copies);
        } catch (error) {
            next(error);
        }
    });

    // POST: Add a book
    router.post("/books", async (req, res, next) => {
        try {
            const data = req.body;

            if (
                !data?.publication ||
                !Number.isInteger(data.publication.year) ||
                data.publication.year < 1450 ||
                data.publication.year > 2027
            ) {
                return res.status(400).json({
                    error: "Invalid publication year"
                });
            }

            const book = await createBook(db, data);
            res.status(201).json(book);
        } catch (error) {
            next(error);
        }
    });

    // PATCH: Update book title and synchronize copies
    router.patch("/books/:id", async (req, res, next) => {
        try {
            if (!ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    error: "Invalid book ID"
                });
            }

            const title = req.body?.title;

            if (
                typeof title !== "string" ||
                !title.trim() ||
                title.length > 300
            ) {
                return res.status(400).json({
                    error: "Invalid title"
                });
            }

            const result = await updateBookTitle(
                db,
                req.params.id,
                title.trim()
            );

            if (!result) {
                return res.status(404).json({
                    error: "Book not found"
                });
            }

            res.json(result);
        } catch (error) {
            next(error);
        }
    });
    router.get("/books/:id/availability", async (req, res, next) => {
        try {
            if (!ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    error: "Invalid book ID"
                });
            }

            const result = await getAvailability(
                db,
                req.params.id
            );

            if (!result) {
                return res.status(404).json({
                    error: "Book not found"
                });
            }

            res.json(result);
        } catch (error) {
            next(error);
        }
    });
    return router;
}

module.exports = { createCatalogRouter };