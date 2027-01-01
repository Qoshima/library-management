const { ObjectId } = require("mongodb");
const { getDb } = require("../config/database");

function parseId(value, field) {
  if (typeof value !== "string" ||
      !/^[a-fA-F0-9]{24}$/.test(value)) {
    const error = new Error(`Invalid ${field}`);
    error.status = 400;
    throw error;
  }
  return new ObjectId(value);
}

async function listOpenLoans(memberId) {
  const db = getDb();
  const filter = { returnedAt: null };
  if (memberId !== undefined) {
    filter.memberId = parseId(memberId, "memberId");
  }
  return db.collection("loans").find(filter).sort({ dueAt: 1 }).limit(100).toArray();
}

async function getLoan(id) {
  return getDb().collection("loans").findOne({ _id: parseId(id, "loan ID") });
}

async function createLoan(data) {
  const memberId = parseId(data?.memberId, "memberId");
  const copyId = parseId(data?.copyId, "copyId");
  const db = getDb();
  const member = await db.collection("members").findOne({ _id: memberId });
  if (!member) {
    const e = new Error("Member not found");
    e.status = 404;
    throw e;
  }
  if (member.status !== "active") {
    const e = new Error("Member is not active");
    e.status = 409;
    throw e;
  }

  const copy = await db.collection("copies").findOne({ _id: copyId });
  if (!copy) {
    const e = new Error("Copy not found");
    e.status = 404;
    throw e;
  }

  const now = new Date();
  const doc = {
    memberId: member._id,
    copyId: copy._id,
    borrowedAt: now,
    dueAt: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
    returnedAt: null
  };

  try {
    const res = await db.collection("loans").insertOne(doc);

    if (copy.bookId) {
      await db.collection("reservations").updateMany(
        {
          memberId: member._id,
          bookId: copy.bookId,
          status: "pending",
          expiresAt: { $gt: now }
        },
        { $set: { status: "completed" } }
      );
    }

    return { _id: res.insertedId, ...doc };
  } catch (err) {
    if (err.code === 11000) {
      const e = new Error("Copy already has an open loan");
      e.status = 409;
      throw e;
    }
    throw err;
  }
}

async function returnLoan(id) {
  const db = getDb();
  const res = await db.collection("loans").updateOne(
    { _id: parseId(id, "loan ID"), returnedAt: { $type: "null" } },
    { $set: { returnedAt: new Date() } }
  );

  if (res.matchedCount === 0) {
    const e = new Error("Open loan not found");
    e.status = 404;
    throw e;
  }
  return { ok: true };
}

async function overdueLoans() {
  const db = getDb();
  return db.collection("loans")
    .find({ returnedAt: null, dueAt: { $lt: new Date() } })
    .sort({ dueAt: 1 })
    .limit(100)
    .toArray();
}

module.exports = { listOpenLoans, getLoan, createLoan, returnLoan, overdueLoans };