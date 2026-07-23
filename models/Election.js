import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema({
  name: { type: String, required: true },
  party: { type: String, required: true },
  partyColor: { type: String, default: "#01411C" },
  gender: { type: String, enum: ["male", "female"], default: "male" },
  symbol: { type: String, default: "🗳️" },
  photoUrl: { type: String, default: "" },
  votes: { type: Number, default: 0 },
});

const electionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    province: { type: String, required: true }, // "All Pakistan" or a specific province
    description: { type: String, default: "" },
    candidates: [candidateSchema],
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: { type: String, enum: ["upcoming", "active", "closed"], default: "upcoming" },
    voters: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export default mongoose.model("Election", electionSchema);
