const express = require("express");
const service = require("../services/loans.service");
const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    res.json(await service.listOpenLoans(req.query.memberId));
  } catch (e) { next(e); }
});

router.get("/overdue", async (req, res, next) => {
  try {
    res.json(await service.overdueLoans());
  } catch (e) { next(e); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const loan = await service.getLoan(req.params.id);
    if (!loan) return res.status(404).json({ error: "Loan not found" });
    res.json(loan);
  } catch (e) { next(e); }
});

router.post("/", async (req, res, next) => {
  try {
    const loan = await service.createLoan(req.body);
    res.status(201).json(loan);
  } catch (e) { next(e); }
});

router.patch("/:id/return", async (req, res, next) => {
  try {
    res.json(await service.returnLoan(req.params.id));
  } catch (e) { next(e); }
});

module.exports = router;