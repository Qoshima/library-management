let passed = 0;
let failed = 0;

function check(name, condition) {
    if (condition) {
        print(`[PASS] ${name}`);
        passed++;
    } else {
        print(`[FAIL] ${name}`);
        failed++;
    }
}

const total = db.members.countDocuments();

const active = db.members.countDocuments({
    status: "active"
});

const inactive = db.members.countDocuments({
    status: "inactive"
});

check("Total members: 500", total === 500);

check("Active members: 421", active === 421);

check("Inactive members: 79", inactive === 79);

check(
    "Status distribution",
    active + inactive === total
);

const invalidTypes = db.members.aggregate([
    {
        $match: {
            $expr: {
                $or: [
                    {$ne: [{$type: "$_id"}, "objectId"]},
                    {$ne: [{$type: "$fullName"}, "string"]},
                    {$ne: [{$type: "$contact"}, "object"]},
                    {$ne: [{$type: "$contact.email"}, "string"]},
                    {$ne: [{$type: "$contact.phone"}, "string"]},
                    {$ne: [{$type: "$registeredAt"}, "date"]},
                    {$ne: [{$type: "$schemaVersion"}, "int"]}
                ]
            }
        }
    }
]).toArray();

check("Correct BSON types", invalidTypes.length === 0);

const duplicateEmails = db.members.aggregate([
    {
        $group: {
            _id: "$contact.email",
            count: {$sum: 1}
        }
    },
    {
        $match: {
            count: {$gt: 1}
        }
    }
]).toArray();

check("No duplicate emails", duplicateEmails.length === 0);

check(
    "Correct schema version",
    db.members.countDocuments({
        schemaVersion: NumberInt(2)
    }) === total
);

const dateStats = db.members.aggregate([
    {
        $group: {
            _id: null,
            earliest: {$min: "$registeredAt"},
            latest: {$max: "$registeredAt"}
        }
    }
]).toArray()[0];

check(
    "Registration dates within 2026",
    dateStats &&
    dateStats.earliest >= new Date("2026-01-01") &&
    dateStats.latest < new Date("2027-01-01")
);

const months = db.members.distinct(
    "registeredAt"
).map(date => date.getUTCMonth());

check(
    "Registration dates cover all 12 months",
    new Set(months).size === 12
);

print("\nDataset statistics:");

printjson({
    total,
    active,
    inactive,
    earliest: dateStats?.earliest,
    latest: dateStats?.latest
});

print(`\nResults: ${passed} passed, ${failed} failed`);

if (failed > 0) {
    quit(1);
}
