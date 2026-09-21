const express = require("express");
const prescription = require("../controllers/prescription.controller");
const auth = require("../middlewares/auth.middleware");
const user = require("../models/user.model");

const router = express.Router();

router.post("/", auth.protect, auth.authorize(user.UserRole.DOCTOR), prescription.createOrUpdatePrescription);
router.get("/patient", auth.protect, auth.authorize(user.UserRole.PATIENT), prescription.getPatientPrescriptions);
router.get("/appointment/:appointmentId", auth.protect, prescription.getPrescriptionByAppointment);

module.exports = router;
