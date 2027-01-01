const fs = require("fs");
const path = require("path");

const books = [];
const copies = [];

const subjects = [
    "Programming",
    "Mathematics",
    "History",
    "Computer Science",
    "Databases",
    "Literature",
    "Physics",
    "Economics",
    "Fantasy",
    "Software Engineering"
];

const authors = [
    "Alex Morgan",
    "Emma Wilson",
    "Daniel Reed",
    "Sarah Miller",
    "James Clark"
];

const publishers = [
    "Academic Press",
    "University Press",
    "Open Knowledge Press"
];

const copyCounts = [3, 1, 2, 4, 5];

// Generate ObjectId in Extended JSON format
function createId(prefix, number) {
    return {
        $oid: prefix + number.toString(16).padStart(18, "0")
    };
}

// Generate a synthetic ISBN-13 with a valid check digit
function createISBN(number) {
    const base = "978000" + String(number).padStart(6, "0");

    const sum = [...base].reduce((total, digit, index) => {
        return total + Number(digit) * (index % 2 === 0 ? 1 : 3);
    }, 0);

    return base + ((10 - sum % 10) % 10);
}

// Generate books
for (let i = 1; i <= 1000; i++) {
    const subject = subjects[(i - 1) % subjects.length];

    const book = {
        _id: createId("677500", i),

        title: `Introduction to ${subject} - Book ${i}`,

        isbn: createISBN(i),

        authors: [
            authors[(i - 1) % authors.length]
        ],

        genres: [subject],

        publication: {
            publisher: publishers[(i - 1) % publishers.length],

            year: {
                $numberInt: String(1990 + i % 37)
            },

            language: "English"
        }
    };

    // Example from Assignment 3
    if (i === 1) {
        book.title = "The Last Wish";
        book.isbn = "9780316029186";
        book.authors = ["Andrzej Sapkowski"];
        book.genres = ["Fantasy", "Adventure"];

        book.publication = {
            publisher: "Orbit",
            year: { $numberInt: "2007" },
            language: "English"
        };
    }

    books.push(book);

    // Generate physical copies of this book
    const count = copyCounts[(i - 1) % copyCounts.length];

    for (let j = 1; j <= count; j++) {
        const copyNumber = copies.length + 1;

        copies.push({
            _id: createId("677501", copyNumber),

            bookId: book._id,

            bookTitle: book.title,

            barcode: `LIB-${String(copyNumber).padStart(4, "0")}`,

            shelf: `${String.fromCharCode(65 + i % 5)}-${1 + i % 20}`
        });
    }
}

// Save generated data
fs.writeFileSync(
    path.join(__dirname, "books.json"),
    JSON.stringify(books, null, 2)
);

fs.writeFileSync(
    path.join(__dirname, "copies.json"),
    JSON.stringify(copies, null, 2)
);

console.log("Data generation completed.");
console.log("Books:", books.length);
console.log("Copies:", copies.length);