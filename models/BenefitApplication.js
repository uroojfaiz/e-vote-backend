import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    benefit: { type: mongoose.Schema.Types.ObjectId, ref: "Benefit", required: true },
    status: { type: String, enum: ["submitted", "under_review", "approved", "rejected"], default: "submitted" },
  },
  { timestamps: true }
);

applicationSchema.index({ user: 1, benefit: 1 }, { unique: true });

export default mongoose.model("BenefitApplication", applicationSchema);
