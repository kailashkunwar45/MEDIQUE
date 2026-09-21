const { Queue } = require("../models/queue.model");
const { Appointment, AppointmentStatus } = require("../models/appointment.model");
const socket = require("../socket");
const notification = require("../services/notification.service");
const { User } = require("../models/user.model");
const { Hospital } = require("../models/hospital.model");

const getQueueStatus = async (req, res) => {
  try {
    const { hospitalId, doctorId, date } = req.query;
    const queryDate = date ? new Date(date).setHours(0, 0, 0, 0) : new Date().setHours(0, 0, 0, 0);

    const queue = await Queue.findOne({
      hospitalId,
      doctorId,
      date: queryDate,
    });

    if (!queue) {
      return res.status(404).json({ message: "Queue not found" });
    }

    const doctor = await User.findById(doctorId).select("name specialization email phone roomNumber").lean();
    const hospital = await Hospital.findById(hospitalId).select("name address contactPhone").lean();

    // Fetch active appointments for today to build dynamic ETA
    const appointments = await Appointment.find({
      hospitalId,
      doctorId,
      date: {
        $gte: new Date(queryDate),
        $lt: new Date(queryDate + 24 * 60 * 60 * 1000),
      },
      status: { $ne: AppointmentStatus.CANCELLED },
    })
      .populate("patientId", "name")
      .sort({ tokenNumber: 1 })
      .lean();

    // Calculate dynamic average consultation time (default 12-15 mins)
    const completedAppts = appointments.filter((a) => a.status === AppointmentStatus.COMPLETED && a.updatedAt);
    let avgConsultationMins = 15;
    if (completedAppts.length >= 2) {
      const times = completedAppts.map((a) => new Date(a.updatedAt).getTime()).sort();
      let diffs = [];
      for (let i = 1; i < times.length; i++) {
        const diffMins = Math.round((times[i] - times[i - 1]) / 60000);
        if (diffMins > 2 && diffMins < 60) {
          diffs.push(diffMins);
        }
      }
      if (diffs.length > 0) {
        avgConsultationMins = Math.round(diffs.reduce((a, b) => a + b, 0) / diffs.length);
      }
    }

    // Attach ETA & status to each token
    const queueList = appointments.map((appt) => {
      const tokenNum = appt.tokenNumber || 0;
      const tokensAhead = Math.max(0, tokenNum - queue.currentToken);
      const estWaitMins = tokensAhead * avgConsultationMins;
      const etaTime = new Date(Date.now() + estWaitMins * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      let tokenState = "waiting";
      if (tokenNum === queue.currentToken) {
        tokenState = "serving";
      } else if (tokenNum < queue.currentToken) {
        tokenState = "completed";
      } else if (tokenNum === queue.currentToken + 1) {
        tokenState = "next";
      }

      return {
        _id: appt._id,
        tokenNumber: tokenNum,
        patientName: appt.patientId?.name || "Anonymous Patient",
        status: appt.status,
        tokenState,
        estWaitMins,
        etaTime,
      };
    });

    const servingItem = queueList.find((q) => q.tokenNumber === queue.currentToken) || null;
    const nextItem = queueList.find((q) => q.tokenNumber === queue.currentToken + 1) || null;

    res.json({
      ...queue.toObject(),
      doctor,
      hospital,
      avgConsultationMins,
      servingItem,
      nextItem,
      queueList,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const callNextPatient = async (req, res) => {
  try {
    const doctorId = req.user?._id;
    const { queueId } = req.body;
    const queue = await Queue.findOne({ _id: queueId, doctorId });
    if (!queue) {
      return res.status(404).json({ message: "Queue not found or unauthorized" });
    }

    if (queue.currentToken < queue.totalTokens) {
      queue.currentToken += 1;
      await queue.save();

      if (queue.currentToken > 1) {
        await Appointment.findOneAndUpdate(
          { doctorId, date: queue.date, tokenNumber: queue.currentToken - 1 },
          { status: AppointmentStatus.COMPLETED }
        );
      }

      const nextAppointment = await Appointment.findOne({
        doctorId,
        date: queue.date,
        tokenNumber: queue.currentToken,
      }).populate("patientId", "email name phone");

      const doctor = await User.findById(doctorId);
      const hospital = await Hospital.findById(queue.hospitalId);

      if (nextAppointment) {
        const patient = nextAppointment.patientId;
        await notification.NotificationService.notifyNextInQueue(patient.email, patient.phone || "", doctor?.name || "Doctor");
      }

      const io = socket.getIo();
      const payload = {
        queueId: queue._id,
        hospitalId: queue.hospitalId,
        doctorId: queue.doctorId,
        currentToken: queue.currentToken,
        totalTokens: queue.totalTokens,
        doctorName: doctor?.name || "Doctor",
        hospitalName: hospital?.name || "Hospital",
        roomNumber: doctor?.roomNumber || "Consultation Room",
        patientName: nextAppointment?.patientId?.name || `Token #${queue.currentToken}`,
        timestamp: new Date().toISOString(),
      };

      // Broadcast to specific queue room and general hospital room
      io.to(`queue_${queue.hospitalId}_${queue.doctorId}`).emit("queueUpdated", payload);
      io.to(`queue_${queue.hospitalId}_${queue.doctorId}`).emit("tokenAnnounce", payload);
      io.to(`hospital_${queue.hospitalId}`).emit("hospitalQueueUpdate", payload);

      res.json({ message: "Next patient called", queue, nextAppointment, announcement: payload });
    } else {
      res.status(400).json({ message: "No more patients in the queue" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const announceToken = async (req, res) => {
  try {
    const doctorId = req.user?._id;
    const { queueId } = req.body;
    const queue = await Queue.findOne({ _id: queueId, doctorId });
    if (!queue) {
      return res.status(404).json({ message: "Queue not found or unauthorized" });
    }

    const currentAppt = await Appointment.findOne({
      doctorId,
      date: queue.date,
      tokenNumber: queue.currentToken,
    }).populate("patientId", "name phone email");

    const doctor = await User.findById(doctorId);
    const hospital = await Hospital.findById(queue.hospitalId);

    const payload = {
      queueId: queue._id,
      hospitalId: queue.hospitalId,
      doctorId: queue.doctorId,
      currentToken: queue.currentToken,
      totalTokens: queue.totalTokens,
      doctorName: doctor?.name || "Doctor",
      hospitalName: hospital?.name || "Hospital",
      roomNumber: doctor?.roomNumber || "Consultation Room",
      patientName: currentAppt?.patientId?.name || `Token #${queue.currentToken}`,
      timestamp: new Date().toISOString(),
      isReannounce: true,
    };

    const io = socket.getIo();
    io.to(`queue_${queue.hospitalId}_${queue.doctorId}`).emit("tokenAnnounce", payload);

    res.json({ message: "Token announced successfully", payload });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  callNextPatient,
  getQueueStatus,
  announceToken,
};
