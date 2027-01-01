const express = require("express");
const reservationsService = require("../services/reservations.service");

const router = express.Router();

// GET /api/reservations
router.get("/", async (req, res) => {
    const result = await reservationsService.listReservations(
        req.query
    );

    res.status(200).json(result);
});

// POST /api/reservations
router.post("/", async (req, res) => {
    const reservation = await reservationsService.createReservation(
        req.body
    );

    res.status(201).json(reservation);
});

// PATCH /api/reservations/:id/cancel
router.patch("/:id/cancel", async (req, res) => {
    const reservation = await reservationsService.cancelReservation(
        req.params.id
    );

    res.status(200).json(reservation);
});

// DELETE /api/reservations/:id
router.delete("/:id", async (req, res) => {
    const result = await reservationsService.deleteReservation(
        req.params.id
    );

    res.status(200).json(result);
});

module.exports = router;