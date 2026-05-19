import nodemailer from "nodemailer";

let transporter;

export const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "your_email@gmail.com",
        pass: process.env.GOOGLE_APP_PASSWORD,
      },
    });

    console.log("Mail transporter ready");
  }

  return transporter;
};