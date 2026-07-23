import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD, // Gmail App Password, not normal password
  },
});

const wrapper = (bodyHtml) => `
<div style="font-family:'Segoe UI',Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e0e0e0;border-radius:10px;overflow:hidden;">
  <div style="background:linear-gradient(135deg,#01411C,#046A38);padding:24px;text-align:center;">
    <h2 style="color:#fff;margin:0;letter-spacing:0.5px;">🇵🇰 E-Vote Pakistan</h2>
    <p style="color:#d9f2e6;margin:4px 0 0;font-size:13px;">National Digital Voting System</p>
  </div>
  <div style="padding:24px;background:#ffffff;color:#1a1a1a;">
    ${bodyHtml}
  </div>
  <div style="background:#f6f8f7;padding:14px;text-align:center;font-size:12px;color:#777;">
    This is an automated message from E-Vote Pakistan. Please do not reply.
  </div>
</div>`;

export const sendEligibilityEmail = async (to, name) => {
  const html = wrapper(`
    <h3 style="color:#01411C;">Assalam-o-Alaikum ${name},</h3>
    <p>Congratulations! You have turned <b>18</b> and are now <b>eligible to vote</b> in E-Vote Pakistan.</p>
    <p>Log in to your dashboard to view active elections in your province and cast your vote.</p>
    <a href="${process.env.CLIENT_URL}/login" style="display:inline-block;margin-top:10px;background:#01411C;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;">Go to Dashboard</a>
  `);
  await transporter.sendMail({
    from: `"E-Vote Pakistan" <${process.env.EMAIL_USER}>`,
    to,
    subject: "🎉 You're Now Eligible to Vote!",
    html,
  });
};

export const sendBenefitEmail = async (to, name, title, description, imageUrl) => {
  const html = wrapper(`
    <h3 style="color:#01411C;">Assalam-o-Alaikum ${name},</h3>
    <p>A new government benefit/update has been announced:</p>
    ${imageUrl ? `<img src="${imageUrl}" alt="${title}" style="width:100%;border-radius:8px;margin-bottom:10px;" />` : ""}
    <div style="background:#f0f7f2;border-left:4px solid #01411C;padding:12px;border-radius:4px;">
      <b>${title}</b>
      <p style="margin:6px 0 0;">${description}</p>
    </div>
  `);
  await transporter.sendMail({
    from: `"E-Vote Pakistan" <${process.env.EMAIL_USER}>`,
    to,
    subject: `📢 New Update: ${title}`,
    html,
  });
};

export const sendWelcomeEmail = async (to, name) => {
  const html = wrapper(`
    <h3 style="color:#01411C;">Welcome ${name}!</h3>
    <p>Your registration on E-Vote Pakistan is successful. Complete your profile to check your voting eligibility status.</p>
  `);
  await transporter.sendMail({
    from: `"E-Vote Pakistan" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Welcome to E-Vote Pakistan",
    html,
  });
};
