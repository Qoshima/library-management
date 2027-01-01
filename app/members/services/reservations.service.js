const { ObjectId } = require("mongodb");
const { getDB } = require("../config/database");
const { AppError } = require("../utils/errors");

const RESERVATION_DURATION = 3 * 24 * 60 * 60 * 1000;

function collection() {
    return getDB().collection("reservations");
}

function parseId(id, field = "reservation ID") {
    if (
        typeof id !== "string" ||
        !/^[a-fA-F0-9]{24}$/.test(id)
    ) {
        throw new AppError(`Invalid ${field}.`, 400);
    }

    return new ObjectId(id);
}

async function listReservations(query = {}) {
    const filter = {};

    if (query.status !== undefined) {
        const allowed = [
            "pending",
            "completed",
            "cancelled",
            "expired"
        ];

        if (!allowed.includes(query.status)) {
            throw new AppError(
                "Invalid reservation status.", 400
            );
        }

        filter.status = query.status;

        if (query.status === "pending") {
            filter.expiresAt = { $gt: new Date() };
        }
    }

    if (query.memberId !== undefined) {
        filter.memberId = parseId(
            query.memberId, "member ID"
        );
    }

    if (query.bookId !== undefined) {
        filter.bookId = parseId(
            query.bookId, "book ID"
        );
    }

    const page = Number(query.page ?? 1);
    const limit = Number(query.limit ?? 20);

    if (
        !Number.isSafeInteger(page) ||
        !Number.isSafeInteger(limit) ||
        page < 1 ||
        page > 10000 ||
        limit < 1 ||
        limit > 100
    ) {
        throw new AppError("Invalid pagination.", 400);
    }

    const items = await collection().aggregate([
        { $match: filter },
        { $sort: { reservedAt: 1, _id: 1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        {
            $lookup: {
                from: "members",
                localField: "memberId",
                foreignField: "_id",
                as: "member"
            }
        },
        {
            $lookup: {
                from: "books",
                localField: "bookId",
                foreignField: "_id",
                as: "book"
            }
        },
        {
            $unwind: {
                path: "$member",
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $unwind: {
                path: "$book",
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $project: {
                memberId: 1,
                bookId: 1,
                memberName: "$member.fullName",
                bookTitle: "$book.title",
                reservedAt: 1,
                expiresAt: 1,
                status: 1
            }
        }
    ]).toArray();

    const total = await collection()
        .countDocuments(filter);

    return {
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
    };
}

async function createReservation(data) {
    const memberId = parseId(
        data?.memberId, "member ID"
    );

    const bookId = parseId(
        data?.bookId, "book ID"
    );

    const db = getDB();

    const member = await db.collection("members")
        .findOne({ _id: memberId });

    if (!member) {
        throw new AppError("Member not found.", 404);
    }

    if (member.status !== "active") {
        throw new AppError("Member is inactive.", 409);
    }

    const book = await db.collection("books")
        .findOne({ _id: bookId });

    if (!book) {
        throw new AppError("Book not found.", 404);
    }

    const now = new Date();

    const existing = await collection().findOne({
        memberId,
        bookId,
        status: "pending",
        expiresAt: { $gt: now }
    });

    if (existing) {
        throw new AppError(
            "Active reservation already exists.", 409
        );
    }

    const reservation = {
        memberId,
        bookId,
        reservedAt: now,
        expiresAt: new Date(
            now.getTime() + RESERVATION_DURATION
        ),
        status: "pending"
    };

    const result = await collection()
        .insertOne(reservation);

    return {
        ...reservation,
        _id: result.insertedId
    };
}

async function cancelReservation(id) {
    const _id = parseId(id);

    const reservation = await collection()
        .findOne({ _id });

    if (!reservation) {
        throw new AppError(
            "Reservation not found.", 404
        );
    }

    const result = await collection().updateOne(
        {
            _id,
            status: "pending",
            expiresAt: { $gt: new Date() }
        },
        {
            $set: { status: "cancelled" }
        }
    );

    if (result.matchedCount === 0) {
        throw new AppError(
            "Only active reservations can be cancelled.",
            409
        );
    }

    return collection().findOne({ _id });
}

async function deleteReservation(id) {
    const _id = parseId(id);

    const reservation = await collection()
        .findOne({ _id });

    if (!reservation) {
        throw new AppError(
            "Reservation not found.", 404
        );
    }

    const result = await collection().deleteOne({
        _id,
        status: "cancelled"
    });

    if (result.deletedCount === 0) {
        throw new AppError(
            "Only cancelled reservations can be deleted.",
            409
        );
    }

    return {
        message: "Reservation deleted successfully."
    };
}

module.exports = {
    listReservations,
    createReservation,
    cancelReservation,
    deleteReservation
};
