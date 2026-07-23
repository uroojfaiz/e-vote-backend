import Benefit from "../models/Benefit.js";
import BenefitApplication from "../models/BenefitApplication.js";

// Citizens see benefits relevant to their province (or All Pakistan), newest first
export const getBenefitsForUser = async (req, res) => {
  const { category } = req.query;
  const filter = {
    $or: [{ targetProvince: req.user.domicileProvince }, { targetProvince: "All Pakistan" }],
  };
  if (category && category !== "all") filter.category = category;

  const benefits = await Benefit.find(filter).sort({ createdAt: -1 }).limit(100);
  const myApps = await BenefitApplication.find({ user: req.user._id, benefit: { $in: benefits.map((b) => b._id) } });
  const appliedIds = new Set(myApps.map((a) => a.benefit.toString()));

  const withStatus = benefits.map((b) => ({ ...b.toObject(), applied: appliedIds.has(b._id.toString()) }));
  res.json(withStatus);
};

export const applyToBenefit = async (req, res) => {
  try {
    const benefit = await Benefit.findById(req.params.id);
    if (!benefit) return res.status(404).json({ message: "Benefit not found" });
    if (!benefit.applyEnabled) return res.status(400).json({ message: "This is an informational update — no application needed." });

    if (benefit.targetProvince !== "All Pakistan" && benefit.targetProvince !== req.user.domicileProvince) {
      return res.status(403).json({ message: `This benefit is only available for ${benefit.targetProvince} domicile holders.` });
    }

    const application = await BenefitApplication.create({ user: req.user._id, benefit: benefit._id });
    res.status(201).json({ message: "Application submitted successfully!", application });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: "You have already applied for this benefit." });
    res.status(500).json({ message: err.message });
  }
};

export const getMyApplications = async (req, res) => {
  const apps = await BenefitApplication.find({ user: req.user._id }).populate("benefit").sort({ createdAt: -1 });
  res.json(apps);
};

// Admin: all benefits grouped by category with counts, for the category-wise management view
export const getBenefitsGrouped = async (req, res) => {
  const all = await Benefit.find().sort({ createdAt: -1 });
  const categories = ["education", "health", "employment", "financial", "women", "children", "general"];
  const grouped = categories.map((cat) => ({
    category: cat,
    count: all.filter((b) => b.category === cat).length,
    items: all.filter((b) => b.category === cat).slice(0, 20),
  }));
  res.json(grouped);
};

export const deleteBenefit = async (req, res) => {
  await Benefit.findByIdAndDelete(req.params.id);
  res.json({ message: "Benefit removed" });
};
