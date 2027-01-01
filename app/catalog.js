const { connectDB } = require("./db");
const { Int32 } = require("mongodb");

async function main() {
    const client = await connectDB();

    try {
        const db = client.db(process.env.MONGODB_DB || "library_management");
        const books = db.collection("books");

        console.log("Connected to MongoDB");

        // READ operation
        const results = await books.find(
            { genres: "Fantasy" },
            {
                projection: {
                    _id: 0,
                    title: 1,
                    genres: 1
                }
            }
        )
            .limit(5)
            .toArray();

        console.log("READ result:");
        console.log(results);

        // WRITE operation
        const result = await books.insertOne({
            title: "MongoDB Fundamentals",
            isbn: "9780009990014",
            authors: ["Alex Morgan"],
            genres: ["Databases"],
            publication: {
                publisher: "University Press",
                year: new Int32(2026),
                language: "English"
            }
        });

        console.log("WRITE result:");
        console.log(result);

        // Remove the demonstration document
        await books.deleteOne({
            _id: result.insertedId
        });

        console.log("Demonstration record removed");

    } finally {
        await client.close();
    }
}

main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});