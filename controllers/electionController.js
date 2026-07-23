import Election from "../models/Election.js";
import User from "../models/User.js";

export const createElection = async (req, res) => {
  try {
    const election = await Election.create(req.body);
    res.status(201).json(election);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Citizens only see elections relevant to their domicile province (or nationwide ones)
export const getElectionsForUser = async (req, res) => {
  const elections = await Election.find({
    $or: [{ province: req.user.domicileProvince }, { province: "All Pakistan" }],
  }).sort({ startDate: -1 });
  res.json(elections);
};

export const getAllElections = async (req, res) => {
  const elections = await Election.find().sort({ createdAt: -1 });
  res.json(elections);
};

export const updateElection = async (req, res) => {
  try {
    const election = await Election.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!election) return res.status(404).json({ message: "Election not found" });
    res.json(election);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteElection = async (req, res) => {
  const election = await Election.findByIdAndDelete(req.params.id);
  if (!election) return res.status(404).json({ message: "Election not found" });
  res.json({ message: "Election deleted" });
};

export const castVote = async (req, res) => {
  try {
    const { electionId, candidateId } = req.body;
    const user = req.user;

    if (!user.isEligibleToVote) {
      return res.status(403).json({ message: "You are not eligible to vote (must be 18+)." });
    }

    const election = await Election.findById(electionId);
    if (!election) return res.status(404).json({ message: "Election not found" });

    if (election.province !== "All Pakistan" && election.province !== user.domicileProvince) {
      return res.status(403).json({ message: `This election is only for ${election.province} domicile holders.` });
    }

    if (election.status !== "active") {
      return res.status(400).json({ message: "This election is not currently active." });
    }

    if (election.voters.includes(user._id)) {
      return res.status(400).json({ message: "You have already voted in this election." });
    }

    const candidate = election.candidates.id(candidateId);
    if (!candidate) return res.status(404).json({ message: "Candidate not found" });

    candidate.votes += 1;
    election.voters.push(user._id);
    await election.save();

    await User.findByIdAndUpdate(user._id, { hasVoted: true });

    res.json({ message: "Vote cast successfully!" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
