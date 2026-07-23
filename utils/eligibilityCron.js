import cron from "node-cron";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import { sendEligibilityEmail } from "./sendEmail.js";

const calcAge = (dob) => {
  const diff = Date.now() - new Date(dob).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
};

// Runs once every day at midnight — checks who has just become 18 and notifies them.
export const startEligibilityCron = () => {
  cron.schedule("0 0 * * *", async () => {
    console.log("Running daily eligibility check...");
    const notYetEligible = await User.find({ isEligibleToVote: false });
    for (const user of notYetEligible) {
      if (calcAge(user.dateOfBirth) >= 18) {
        user.isEligibleToVote = true;
        user.eligibilityNotifiedAt = new Date();
        await user.save();

        await Notification.create({
          user: user._id,
          type: "eligibility",
          title: "You're Now Eligible to Vote",
          message: "You have turned 18 and can now participate in elections on E-Vote Pakistan.",
          link: "/voting",
          emailSent: true,
        });

        sendEligibilityEmail(user.email, user.fullName).catch((e) =>
          console.error("Eligibility email error:", e.message)
        );
      }
    }
  });
};

// Exposed for manual/admin-triggered run as well (useful for demo/testing without waiting a day)
export const runEligibilityCheckNow = async () => {
  const notYetEligible = await User.find({ isEligibleToVote: false });
  let updated = 0;
  for (const user of notYetEligible) {
    if (calcAge(user.dateOfBirth) >= 18) {
      user.isEligibleToVote = true;
      user.eligibilityNotifiedAt = new Date();
      await user.save();
      await Notification.create({
        user: user._id,
        type: "eligibility",
        title: "You're Now Eligible to Vote",
        message: "You have turned 18 and can now participate in elections on E-Vote Pakistan.",
        link: "/voting",
        emailSent: true,
      });
      sendEligibilityEmail(user.email, user.fullName).catch((e) => console.error(e.message));
      updated++;
    }
  }
  return updated;
};
