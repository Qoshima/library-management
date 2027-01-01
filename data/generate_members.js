const fs = require("node:fs");
const path = require("node:path");

const MEMBER_COUNT = 500;

const firstNames = [
    "Alex", "Daniel", "Emma", "Sophia",
    "James", "Olivia", "David", "Anna",
    "Amina", "Arman", "Dana", "Alina",
    "Timur", "Diana", "Miras", "Sara"
];

const lastNames = [
    "Johnson", "Smith", "Brown", "Wilson",
    "Taylor", "Anderson", "Martin", "Clark",
    "Kim", "Lee", "Miller", "White"
];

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

const members = [];

for (let i = 1; i <= MEMBER_COUNT; i++) {
    const firstName = pick(firstNames);
    const lastName = pick(lastNames);

    const id = "6775000000000001" +
        i.toString(16).padStart(8, "0");

    const registeredAt = randomDate(
        new Date("2026-01-01T00:00:00Z"),
        new Date("2026-12-31T23:59:59Z")
    );

    members.push({
        _id: {
            $oid: id
        },
        fullName: `${firstName} ${lastName}`,
        contact: {
            email: `member${i}@example.com`,
            phone: `+7700${String(i).padStart(7, "0")}`
        },
        status: random() < 0.85 ? "active" : "inactive",
        registeredAt: {
            $date: registeredAt.toISOString()
        },
        schemaVersion: {
            $numberInt: "2"
        }
    });
}

const outputPath = path.join(__dirname, "members.json");

fs.writeFileSync(
    outputPath,
    JSON.stringify(members, null, 2)
);

console.log(`Generated ${members.length} members.`);
console.log(`Output: ${outputPath}`);

console.log(
    "Active:",
    members.filter(m => m.status === "active").length
);

console.log(
    "Inactive:",
    members.filter(m => m.status === "inactive").length
);