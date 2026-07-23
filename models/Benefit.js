import mongoose from "mongoose";

const benefitSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    imageUrl: { type: String, default: "" },
    category: {
      type: String,
      enum: ["education", "health", "employment", "financial", "women", "children", "general"],
      default: "general",
    },
    targetProvince: { type: String, default: "All Pakistan" },
    applyEnabled: { type: Boolean, default: true },
    eligibilityCriteria: { type: String, default: "Open to all registered citizens matching the target province." },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.model("Benefit", benefitSchema);
