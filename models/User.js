import mongoose from "mongoose";

const PROVINCES = [
  "Sindh",
  "Punjab",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Gilgit-Baltistan",
  "Azad Jammu & Kashmir",
  "Islamabad Capital Territory",
];

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },

    cnic: { type: String, required: true, unique: true, trim: true }, // 13 digit format 00000-0000000-0
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, enum: ["male", "female", "other"], required: true },

    province: { type: String, enum: PROVINCES, required: true },
    city: { type: String, required: true, trim: true },
    domicileProvince: { type: String, enum: PROVINCES, required: true },
    address: { type: String, required: true, trim: true },

    educationLevel: {
      type: String,
      enum: ["none", "primary", "matric", "intermediate", "bachelors", "masters", "phd"],
      default: "none",
    },
    employmentStatus: {
      type: String,
      enum: ["student", "employed_private", "employed_government", "self_employed_business", "unemployed", "retired"],
      required: true,
    },

    profileComplete: { type: Boolean, default: false },
    isEligibleToVote: { type: Boolean, default: false }, // computed: age >= 18
    eligibilityNotifiedAt: { type: Date, default: null },

    role: { type: String, enum: ["citizen", "admin"], default: "citizen" },
    hasVoted: { type: Boolean, default: false },

    avatar: { type: String, default: "" },
  },
  { timestamps: true }
);

// virtual: current age
userSchema.virtual("age").get(function () {
  const diff = Date.now() - new Date(this.dateOfBirth).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
});

userSchema.set("toJSON", { virtuals: true });

export const PROVINCE_LIST = PROVINCES;
export default mongoose.model("User", userSchema);
