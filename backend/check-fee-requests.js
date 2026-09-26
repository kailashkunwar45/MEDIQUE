require("dotenv").config({ path: __dirname + "/.env" });
const mongoose = require("mongoose");

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB Connected\n");

  const db = mongoose.connection.db;
  const users = db.collection("users");

  // Find all doctors with a pending fee request
  const docs = await users.find({
    role: "doctor",
    "pendingFeeUpdate.status": "pending"
  }).toArray();

  if (docs.length === 0) {
    console.log("❌ No pending fee requests found in the database.");
    
    // Search for Prativa specifically
    const prativa = await users.find({ name: /prativa/i }).toArray();
    if (prativa.length > 0) {
      console.log("\nFound Dr. Prativa:");
      prativa.forEach(d => {
        console.log(`  Name: ${d.name}`);
        console.log(`  Email: ${d.email}`);
        console.log(`  Current Fee: ${d.appointmentFee}`);
        console.log(`  Pending Fee Update: ${JSON.stringify(d.pendingFeeUpdate)}`);
      });
    } else {
      console.log("❌ No doctor named 'Prativa' found either.");
    }
  } else {
    console.log(`✅ Found ${docs.length} pending fee request(s):\n`);
    docs.forEach(d => {
      console.log(`  Doctor: ${d.name} (${d.email})`);
      console.log(`  Current Fee: Rs. ${d.appointmentFee}`);
      console.log(`  Requested Fee: Rs. ${d.pendingFeeUpdate?.newFee}`);
      console.log(`  Reason: ${d.pendingFeeUpdate?.reason}`);
      console.log(`  Requested At: ${d.pendingFeeUpdate?.requestedAt}`);
      console.log("");
    });
  }

  await mongoose.disconnect();
}

run().catch(e => { console.error(e); process.exit(1); });
