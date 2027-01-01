// Q01: Find active members by name.

const filter = {
    status: "active",
    fullName: /^Alex/i
};

const result = db.members.find(
    filter,
    {
        _id: 0,
        fullName: 1,
        "contact.email": 1,
        status: 1
    }
).sort({
    fullName: 1
}).limit(10).toArray();

print("Active members matching the search:");
printjson(result);

print(`Total matches: ${db.members.countDocuments(filter)}`);
