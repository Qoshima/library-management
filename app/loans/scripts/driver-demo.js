require("dotenv").config();
const { connect, close, getDb } = require("../src/config/database");
const { listOpenLoans, createLoan } = require("../src/services/loans.service");

(async () => {
  await connect();
  const db = getDb();

  const member = await db.collection("members").findOne({ status: "active" });
  const openCopyIds = await db.collection("loans").distinct("copyId", { returnedAt: null });
  const copy = await db.collection("copies").findOne({ _id: { $nin: openCopyIds } });

  const readResult = await listOpenLoans(member._id.toHexString());
  console.log("READ open loans:", readResult.length);

  const created = await createLoan({
    memberId: member._id.toHexString(),
    copyId: copy._id.toHexString()
  });
  console.log("WRITE created loan:", created);

  await close();
})();