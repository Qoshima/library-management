// Q03: Update the contact information of a member.

const memberId = ObjectId(
    "6775000000000001ffffffff"
);

const before = db.members.findOne({
    _id: memberId
});

if (!before) {
    throw new Error("Demo member not found.");
}

print("Before update:");
printjson(before.contact);

const result = db.members.updateOne(
    {_id: memberId},
    {
        $set: {
            "contact.phone": "+77005554433"
        }
    }
);

print("Update result:");
printjson(result);

print("After update:");
printjson(
    db.members.findOne({_id: memberId}).contact
);
