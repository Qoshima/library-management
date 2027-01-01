const { ObjectId, Int32 } = require("mongodb");
const { getDB } = require("../config/database");
const { AppError } = require("../utils/errors");

function collection() {
    return getDB().collection("members");
}

function parseId(id) {
    if (
        typeof id !== "string" ||
        !/^[a-fA-F0-9]{24}$/.test(id)
    ) {
        throw new AppError("Invalid member ID.", 400);
    }

    return new ObjectId(id);
}

function validateContact(contact) {
    if (
        !contact ||
        typeof contact.email !== "string" ||
        typeof contact.phone !== "string"
    ) {
        throw new AppError("Invalid contact information.", 400);
    }

    const email = contact.email.trim().toLowerCase();
    const phone = contact.phone.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new AppError("Invalid email address.", 400);
    }

    if (!/^\+[1-9][0-9]{7,14}$/.test(phone)) {
        throw new AppError("Invalid phone number.", 400);
    }

    return { email, phone };
}

async function listMembers(query = {}) {
    const filter = {};

    if (query.status !== undefined) {
        if (!["active", "inactive"].includes(query.status)) {
            throw new AppError("Invalid member status.", 400);
        }

        filter.status = query.status;
    }

    if (query.q !== undefined) {
        if (
            typeof query.q !== "string" ||
            query.q.length > 100
        ) {
            throw new AppError("Invalid search query.", 400);
        }

        const escaped = query.q.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        filter.fullName = {
            $regex: escaped,
            $options: "i"
        };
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

    const items = await collection()
        .find(filter)
        .sort({ fullName: 1, _id: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray();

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

async function getMemberById(id) {
    const member = await collection().findOne({
        _id: parseId(id)
    });

    if (!member) {
        throw new AppError("Member not found.", 404);
    }

    return member;
}

async function createMember(data) {
    if (
        !data ||
        typeof data.fullName !== "string"
    ) {
        throw new AppError("Full name is required.", 400);
    }

    const fullName = data.fullName.trim();

    if (fullName.length < 2 || fullName.length > 100) {
        throw new AppError("Invalid full name.", 400);
    }

    const contact = validateContact(data.contact);

    const member = {
        fullName,
        contact,
        status: "active",
        registeredAt: new Date(),
        schemaVersion: new Int32(2)
    };

    try {
        const result = await collection().insertOne(member);

        return {
            ...member,
            _id: result.insertedId
        };
    } catch (error) {
        if (error.code === 11000) {
            throw new AppError(
                "Email already registered.",
                409
            );
        }

        throw error;
    }
}

async function updateMember(id, data) {
    const member = await getMemberById(id);
    const changes = {};

    if (data?.fullName !== undefined) {
        if (typeof data.fullName !== "string") {
            throw new AppError("Invalid full name.", 400);
        }

        const fullName = data.fullName.trim();

        if (fullName.length < 2 || fullName.length > 100) {
            throw new AppError("Invalid full name.", 400);
        }

        changes.fullName = fullName;
    }

    if (data?.contact !== undefined) {
        if (
            !data.contact ||
            typeof data.contact !== "object" ||
            Array.isArray(data.contact)
        ) {
            throw new AppError("Invalid contact.", 400);
        }

        const contact = validateContact({
            ...member.contact,
            ...data.contact
        });

        changes["contact.email"] = contact.email;
        changes["contact.phone"] = contact.phone;
    }

    if (data?.status !== undefined) {
        if (!["active", "inactive"].includes(data.status)) {
            throw new AppError("Invalid status.", 400);
        }

        changes.status = data.status;
    }

    if (Object.keys(changes).length === 0) {
        throw new AppError("No fields to update.", 400);
    }

    try {
        const result = await collection().updateOne(
            { _id: member._id },
            { $set: changes }
        );

        if (result.matchedCount === 0) {
            throw new AppError("Member not found.", 404);
        }
    } catch (error) {
        if (error.code === 11000) {
            throw new AppError(
                "Email already registered.",
                409
            );
        }

        throw error;
    }

    return getMemberById(id);
}

async function deleteMember(id) {
    const member = await getMemberById(id);
    const db = getDB();

    const reservations = await db
        .collection("reservations")
        .countDocuments({ memberId: member._id });

    const loans = await db
        .collection("loans")
        .countDocuments({ memberId: member._id });

    if (reservations > 0 || loans > 0) {
        throw new AppError(
            "Cannot delete member with related documents.",
            409
        );
    }

    const result = await collection().deleteOne({
        _id: member._id
    });

    if (result.deletedCount === 0) {
        throw new AppError("Member not found.", 404);
    }

    return {
        message: "Member deleted successfully."
    };
}

module.exports = {
    listMembers,
    getMemberById,
    createMember,
    updateMember,
    deleteMember
};
