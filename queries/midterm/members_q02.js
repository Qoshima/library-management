// Q02: Register a new member.

const member = {
    _id: ObjectId("6775000000000001ffffffff"),
    fullName: "John Smith",
    contact: {
        email: "demo.member@example.com",
        phone: "+77007654321"
    },
    status: "active",
    registeredAt: new Date(),
    schemaVersion: NumberInt(2)
};

const result = db.members.insertOne(member);

print("Member registration result:");
printjson(result);

print("Registered member:");
printjson(
    db.members.findOne({_id: member._id})
);
