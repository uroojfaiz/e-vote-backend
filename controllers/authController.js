import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import { sendWelcomeEmail } from "../utils/sendEmail.js";

const genToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });

const setTokenCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
};

const calcAge = (dob) => {
  const diff = Date.now() - new Date(dob).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
};

export const registerUser = async (req, res) => {
  try {
    const {
      fullName, email, password, cnic, dateOfBirth, gender,
      province, city, domicileProvince, address,
      educationLevel, employmentStatus,
    } = req.body;

    if (!fullName || !email || !password || !cnic || !dateOfBirth || !gender || !province || !domicileProvince) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    const exists = await User.findOne({ $or: [{ email }, { cnic }] });
    if (exists) return res.status(400).json({ message: "Email or CNIC already registered" });

    const hashed = await bcrypt.hash(password, 10);
    const age = calcAge(dateOfBirth);
    const isEligible = age >= 18;

    const user = await User.create({
      fullName, email, password: hashed, cnic, dateOfBirth, gender,
      province, city, domicileProvince, address,
      educationLevel, employmentStatus,
      profileComplete: true,
      isEligibleToVote: isEligible,
      eligibilityNotifiedAt: isEligible ? new Date() : null,
    });

    await Notification.create({
      user: user._id,
      type: "system",
      title: "Welcome to E-Vote Pakistan",
      message: isEligible
        ? "Your registration is complete and you are eligible to vote."
        : "Your registration is complete. You'll be notified automatically once you turn 18.",
    });

    sendWelcomeEmail(email, fullName).catch((e) => console.error("Email error:", e.message));

    const token = genToken(user._id);
    setTokenCookie(res, token);

    res.status(201).json({
      token,
      user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role, isEligibleToVote: user.isEligibleToVote },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const token = genToken(user._id);
    setTokenCookie(res, token);
    res.json({
      token,
      user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role, isEligibleToVote: user.isEligibleToVote },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const logoutUser = (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
};

export const getMe = async (req, res) => {
  res.json(req.user);
};
