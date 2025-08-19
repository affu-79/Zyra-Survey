import express from "express";
import mongoose from "mongoose";
import bodyParser from "body-parser";
import cors from "cors";

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

// ✅ MongoDB Atlas connection
mongoose
  .connect("mongodb+srv://ZyraServey:ahmedsultan5678@cluster0.zo9id1s.mongodb.net/surveyDB", {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  .then(() => console.log("✅ Connected to MongoDB Atlas"))
  .catch(err => console.log("❌ DB Error: ", err));

// =======================
// Survey Response Schema
// =======================
const responseSchema = new mongoose.Schema({
  surveyType: String,   // "english" | "hindi" | "google"
  ip: String,
  questionId: Number,
  choice: String,
  timestamp: String
});

const Response = mongoose.model("Response", responseSchema);

// Save or update response
app.post("/api/save-response", async (req, res) => {
  try {
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
    const { surveyType, questionId, choice, timestamp } = req.body;

    const updated = await Response.findOneAndUpdate(
      { ip, surveyType, questionId },
      { choice, timestamp },
      { upsert: true, new: true }
    );

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// =======================
// Prebook Schema & API
// =======================
const prebookSchema = new mongoose.Schema({
  contact: String,       // email or mobile
  timestamp: { type: Date, default: Date.now }
});

const Prebook = mongoose.model("Prebook", prebookSchema);

app.post("/api/prebook", async (req, res) => {
  try {
    const { contact } = req.body;
    if (!contact) return res.status(400).json({ success: false, error: "No contact provided" });

    const newEntry = new Prebook({ contact });
    await newEntry.save();

    res.json({ success: true, data: newEntry });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// =======================
// Start Server
// =======================
app.listen(PORT, () =>
  console.log(`🚀 Server running at http://localhost:${PORT}`)
);
