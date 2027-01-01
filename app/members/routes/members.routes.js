const express = require("express");
const membersService = require("../services/members.service");

const router = express.Router();

// GET /api/members
router.get("/", async (req, res) => {
    const result = await membersService.listMembers(req.query);

    res.status(200).json(result);
});

// GET /api/members/:id
router.get("/:id", async (req, res) => {
    const member = await membersService.getMemberById(
        req.params.id
    );

    res.status(200).json(member);
});

// POST /api/members
router.post("/", async (req, res) => {
    const member = await membersService.createMember(req.body);

    res.status(201).json(member);
});

// PATCH /api/members/:id
router.patch("/:id", async (req, res) => {
    const member = await membersService.updateMember(
        req.params.id,
        req.body
    );

    res.status(200).json(member);
});

// DELETE /api/members/:id
router.delete("/:id", async (req, res) => {
    const result = await membersService.deleteMember(
        req.params.id
    );

    res.status(200).json(result);
});

module.exports = router;