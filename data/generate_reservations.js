const RESERVATION_COUNT = 200;
const DAY = 24 * 60 * 60 * 1000;
const now = new Date();

let seed = 2027;

function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
}

function pick(array) {
    return array[Math.floor(random() * array.length)];
}

function randomDate(start, end) {
    return new Date(
        start.getTime() +
        random() * (end.getTime() - start.getTime())
    );
}

const members = db.members.find(
    {
        status: "active",
        registeredAt: {
            $lte: new Date(now.getTime() - 7 * DAY)
        }
    },
    {
        _id: 1,
        registeredAt: 1
    }
).sort({_id: 1}).toArray();

const books = db.books.find(
    {},
    {_id: 1}
).sort({_id: 1}).toArray();

if (members.length === 0 || books.length === 0) {
    throw new Error(
        "Members and books must be imported first."
    );
}

if (db.reservations.countDocuments() !== 0) {
    throw new Error(
        "Reservations collection must be empty."
    );
}

const reservations = [];
const pendingPairs = new Set();

for (let i = 1; i <= RESERVATION_COUNT; i++) {
    let status;

    if (i <= 40) {
        status = "pending";
    } else if (i <= 140) {
        status = "completed";
    } else if (i <= 170) {
        status = "cancelled";
    } else {
        status = "expired";
    }

    const member = pick(members);
    let book = pick(books);

    if (status === "pending") {
        let pair = `${member._id}:${book._id}`;

        while (pendingPairs.has(pair)) {
            book = pick(books);
            pair = `${member._id}:${book._id}`;
        }

        pendingPairs.add(pair);
    }

    let reservedAt;

    if (status === "pending") {
        reservedAt = randomDate(
            new Date(now.getTime() - 2 * DAY),
            now
        );
    } else {
        const earliest = new Date(Math.max(
            member.registeredAt.getTime(),
            now.getTime() - 180 * DAY
        ));

        const latest = new Date(
            now.getTime() - 4 * DAY
        );

        reservedAt = randomDate(earliest, latest);
    }

    const expiresAt = new Date(
        reservedAt.getTime() + 3 * DAY
    );

    const id = "6775000000000002" +
        i.toString(16).padStart(8, "0");

    reservations.push({
        _id: new ObjectId(id),
        memberId: member._id,
        bookId: book._id,
        reservedAt,
        expiresAt,
        status
    });
}

const result = db.reservations.insertMany(
    reservations,
    {ordered: true}
);

print(
    `Inserted ${Object.keys(result.insertedIds).length} reservations.`
);

print("Reservation status distribution:");

printjson(
    db.reservations.aggregate([
        {
            $group: {
                _id: "$status",
                count: {$sum: 1}
            }
        },
        {$sort: {_id: 1}}
    ]).toArray()
);
