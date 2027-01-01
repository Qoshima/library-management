// Q04: Delete a demo member without references.

const memberId = ObjectId(
    "6775000000000001ffffffff"
);

const reservations = db.reservations.countDocuments({
    memberId
});

const loans = db.loans.countDocuments({
    memberId
});

if (reservations > 0 || loans > 0) {
    throw new Error(
        "Cannot delete a member with related documents."
    );
}

const result = db.members.deleteOne({
    _id: memberId
});

print("Delete result:");
printjson(result);

print("Member exists after deletion:");

printjson(
    db.members.findOne({_id: memberId}) !== null
);

print("Total members:");
print(db.members.countDocuments());
