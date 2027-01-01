const database = db.getSiblingDB("library_management");

const members = database.members.find({ status: "active" }).toArray();
const copies = database.copies.find().toArray();

if (members.length === 0 || copies.length === 0) {
  throw new Error("Populate members and copies before generating loans");
}

database.loans.deleteMany({});

const now = Date.now();
const DAY = 24 * 60 * 60 * 1000;
const intervals = new Map();

function key(id) { return id.toString(); }

function overlaps(copyId, start, end) {
  const arr = intervals.get(key(copyId)) || [];
  return arr.some(([s, e]) => start < e && end > s);
}

function addInterval(copyId, start, end) {
  const k = key(copyId);
  if (!intervals.has(k)) intervals.set(k, []);
  intervals.get(k).push([start, end]);
}

function rand(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

const plan = [];
for (let i = 0; i < 1700; i++) plan.push("returned");
for (let i = 0; i < 200; i++) plan.push("active");
for (let i = 0; i < 100; i++) plan.push("overdue");

for (let i = plan.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [plan[i], plan[j]] = [plan[j], plan[i]];
}

const loans = [];

for (const type of plan) {
  let created = false;

  for (let attempt = 0; attempt < 2000 && !created; attempt++) {
    const member = rand(members);
    const copy = rand(copies);
    const reg = member.registeredAt
      ? new Date(member.registeredAt).getTime()
      : now - 5 * 365 * DAY;

    let borrowedAt, dueAt, returnedAt, end;

    if (type === "returned") {
      const earliest = Math.max(reg + DAY, now - 365 * DAY);
      const latest = now - DAY;
      if (earliest >= latest) continue;

      borrowedAt = earliest + Math.floor(Math.random() * (latest - earliest));
      dueAt = borrowedAt + 14 * DAY;
      returnedAt = Math.min(
        now - 60 * 1000,
        borrowedAt + Math.floor((1 + Math.random() * 30) * DAY)
      );
      if (returnedAt <= borrowedAt) returnedAt = borrowedAt + DAY;
      end = returnedAt;
    } else if (type === "active") {
      const earliest = Math.max(reg + DAY, now - 13 * DAY);
      const latest = now - 60 * 60 * 1000;
      if (earliest >= latest) continue;

      borrowedAt = earliest + Math.floor(Math.random() * (latest - earliest));
      dueAt = borrowedAt + 14 * DAY;
      if (dueAt <= now) continue;
      returnedAt = null;
      end = now + 365 * DAY;
    } else {
      const earliest = Math.max(reg + DAY, now - 120 * DAY);
      const latest = now - 15 * DAY;
      if (earliest >= latest) continue;

      borrowedAt = earliest + Math.floor(Math.random() * (latest - earliest));
      dueAt = borrowedAt + 14 * DAY;
      if (dueAt >= now) continue;
      returnedAt = null;
      end = now + 365 * DAY;
    }

    if (overlaps(copy._id, borrowedAt, end)) continue;
    addInterval(copy._id, borrowedAt, end);

    loans.push({
      memberId: member._id,
      copyId: copy._id,
      borrowedAt: new Date(borrowedAt),
      dueAt: new Date(dueAt),
      returnedAt: returnedAt === null ? null : new Date(returnedAt)
    });

    created = true;
  }

  if (!created) throw new Error("Could not create " + type + " loan");
}

printjson({ prepared: loans.length });
database.loans.insertMany(loans);
printjson({ totalLoans: database.loans.countDocuments() });