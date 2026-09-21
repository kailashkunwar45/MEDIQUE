const mongoose = require("mongoose");
const { Prescription } = require("../models/prescription.model");
const { Appointment, AppointmentStatus } = require("../models/appointment.model");

const createOrUpdatePrescription = async (req, res) => {
  try {
    const doctorId = req.user?._id;
    const {
      appointmentId,
      diagnosis,
      chiefComplaints,
      vitals,
      medicines,
      labTests,
      advice,
      followUpDate,
    } = req.body;

    if (!appointmentId || !mongoose.Types.ObjectId.isValid(String(appointmentId))) {
      return res.status(400).json({ message: "Valid appointmentId is required" });
    }

    if (!diagnosis || !diagnosis.trim()) {
      return res.status(400).json({ message: "Diagnosis is required" });
    }

    const appointment = await Appointment.findOne({ _id: appointmentId, doctorId });
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found or unauthorized" });
    }

    let prescription = await Prescription.findOne({ appointmentId });

    if (prescription) {
      prescription.diagnosis = diagnosis;
      prescription.chiefComplaints = chiefComplaints;
      prescription.vitals = vitals;
      prescription.medicines = Array.isArray(medicines) ? medicines : [];
      prescription.labTests = Array.isArray(labTests) ? labTests : [];
      prescription.advice = advice;
      prescription.followUpDate = followUpDate ? new Date(followUpDate) : null;
      await prescription.save();
    } else {
      prescription = await Prescription.create({
        appointmentId,
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        hospitalId: appointment.hospitalId,
        diagnosis,
        chiefComplaints,
        vitals,
        medicines: Array.isArray(medicines) ? medicines : [],
        labTests: Array.isArray(labTests) ? labTests : [],
        advice,
        followUpDate: followUpDate ? new Date(followUpDate) : null,
      });
    }

    const populated = await Prescription.findById(prescription._id)
      .populate("patientId", "name email phone age gender")
      .populate("doctorId", "name email phone specialization licenseNumber")
      .populate("hospitalId", "name address contactEmail contactPhone");

    res.status(200).json({ message: "Prescription saved successfully", prescription: populated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPrescriptionByAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(String(appointmentId))) {
      return res.status(400).json({ message: "Invalid appointmentId" });
    }

    const prescription = await Prescription.findOne({ appointmentId })
      .populate("patientId", "name email phone age gender")
      .populate("doctorId", "name email phone specialization licenseNumber")
      .populate("hospitalId", "name address contactEmail contactPhone");

    if (!prescription) {
      return res.status(404).json({ message: "No prescription found for this encounter" });
    }

    res.json(prescription);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPatientPrescriptions = async (req, res) => {
  try {
    const patientId = req.user?._id;
    const prescriptions = await Prescription.find({ patientId })
      .populate("doctorId", "name email phone specialization")
      .populate("hospitalId", "name address contactEmail contactPhone")
      .populate("appointmentId", "date status")
      .sort({ createdAt: -1 });

    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createOrUpdatePrescription,
  getPrescriptionByAppointment,
  getPatientPrescriptions,
};
