import User from "../models/User.js";
import Benefit from "../models/Benefit.js";
import Notification from "../models/Notification.js";
import { sendBenefitEmail } from "../utils/sendEmail.js";
import { runEligibilityCheckNow } from "../utils/eligibilityCron.js";
import { uploadBufferToCloudinary } from "../config/cloudinary.js";

export const uploadBenefitImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No image file provided" });
    const url = await uploadBufferToCloudinary(req.file.buffer, req.file.mimetype);
    res.json({ url });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Full demographic breakdown for the analytics dashboard
export const getDemographics = async (req, res) => {
  try {
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
    fourteenDaysAgo.setHours(0, 0, 0, 0);

    const [totalUsers, eligibleVoters, genderBreakdown, provinceBreakdown, educationBreakdown, employmentBreakdown, ageMinors, registrationTrendRaw] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ isEligibleToVote: true }),
        User.aggregate([{ $group: { _id: "$gender", count: { $sum: 1 } } }]),
        User.aggregate([{ $group: { _id: "$province", count: { $sum: 1 } } }]),
        User.aggregate([{ $group: { _id: "$educationLevel", count: { $sum: 1 } } }]),
        User.aggregate([{ $group: { _id: "$employmentStatus", count: { $sum: 1 } } }]),
        User.countDocuments({ isEligibleToVote: false }),
        User.aggregate([
          { $match: { createdAt: { $gte: fourteenDaysAgo } } },
          { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
          { $sort: { _id: 1 } },
        ]),
      ]);

    // Fill in missing days with 0, and make it cumulative (a real "growing" line)
    const dayMap = Object.fromEntries(registrationTrendRaw.map((d) => [d._id, d.count]));
    let running = await User.countDocuments({ createdAt: { $lt: fourteenDaysAgo } });
    const registrationTrend = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date(fourteenDaysAgo);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      running += dayMap[key] || 0;
      registrationTrend.push({ date: key, total: running });
    }

    res.json({
      totalUsers,
      eligibleVoters,
      minors: ageMinors,
      genderBreakdown,
      provinceBreakdown,
      educationBreakdown,
      employmentBreakdown,
      registrationTrend,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const listUsers = async (req, res) => {
  const { province, gender, eligible, search } = req.query;
  const filter = {};
  if (province) filter.province = province;
  if (gender) filter.gender = gender;
  if (eligible !== undefined) filter.isEligibleToVote = eligible === "true";
  if (search) filter.fullName = { $regex: search, $options: "i" };

  const users = await User.find(filter).select("-password").limit(200).sort({ createdAt: -1 });
  res.json(users);
};

// Admin posts a benefit/scheme -> notify + email every registered citizen
export const createBenefit = async (req, res) => {
  try {
    const { title, description, category, targetProvince, eligibilityCriteria, applyEnabled, imageUrl } = req.body;
    const benefit = await Benefit.create({
      title, description, category, targetProvince: targetProvince || "All Pakistan",
      eligibilityCriteria, applyEnabled, imageUrl,
      createdBy: req.user._id,
    });

    const filter = targetProvince && targetProvince !== "All Pakistan" ? { province: targetProvince } : {};
    const users = await User.find(filter).select("email fullName");

    await Notification.insertMany(
      users.map((u) => ({
        user: u._id,
        type: "benefit",
        title,
        message: description,
        link: `/benefits/${category}`,
        emailSent: true,
      }))
    );

    // Fire emails without blocking the response
    Promise.allSettled(users.map((u) => sendBenefitEmail(u.email, u.fullName, title, description, imageUrl)));

    res.status(201).json({ benefit, notifiedCount: users.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateBenefit = async (req, res) => {
  try {
    const { title, description, category, targetProvince, eligibilityCriteria, applyEnabled, imageUrl } = req.body;
    const benefit = await Benefit.findByIdAndUpdate(
      req.params.id,
      { title, description, category, targetProvince, eligibilityCriteria, applyEnabled, imageUrl },
      { new: true, runValidators: true }
    );
    if (!benefit) return res.status(404).json({ message: "Benefit not found" });
    res.json(benefit);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const triggerEligibilityCheck = async (req, res) => {
  const updated = await runEligibilityCheckNow();
  res.json({ message: `${updated} users updated to eligible and notified.` });
};
