require("dotenv").config();
const express = require("express");
const AuthRoute = express.Router();
// const { sign } = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const bcrypt = require("bcrypt");
const User = require("../schema/UserSchema");
const History = require("../schema/History");

// const EverificationCode = [];

const generateVerificationCode = () => {
  //generating a 4 digit code
  const code = Math.floor(1000 + Math.random() * 9000);
  return code.toString();
};

const sendVerificationEmail = (email, verificationCode) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: `${process.env.COMPANY_MAIL}`,
      pass: `${process.env.COMPANY_PASS}`,
    },
  });

  const mailOpt = {
    from: `${process.env.COMPANY_MAIL}`,
    to: email,
    subject: "Verification email from Vamos",
    text: `Your verification code is ${verificationCode}`,
  };

  transporter.sendMail(mailOpt, (err, info) => {
    if (err) console.log("mail err: ", err);
    else {
      console.log("sent!");
    }
  });
};
//only in building not in hosting yet
const sendResetPassword = (email, userID) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: `${process.env.COMPANY_MAIL}`,
      pass: `${process.env.COMPANY_PASS}`,
    },
  });

  const mailOpt = {
    from: `${process.env.COMPANY_MAIL}`,
    to: email,
    subject: "Reset Password - Vamos",
    text: `Your reset password reset link is ${
      process.env.HOSTED_LINK
        ? process.env.HOSTED_LINK + `/reset-password/` + userID
        : process.env.LOCAL_HOST + `/reset-password/` + userID
    }`,
  };

  transporter.sendMail(mailOpt, (err, info) => {
    if (err) console.log("mail err: ", err);
    else console.log("Sent mail");
  });
};

//since it is implimented in flutter
// AuthRoute.get("/logout", (req, res) => {
//   // req.logOut();
//   req.session.destroy(() => {
//     res.clearCookie("jsonwebtoken");
//     res.sendStatus(200);
//   });
// }); //ok

AuthRoute.post("/signup", async (req, res) => {
  const { username, email, degree, branch, enrollment, phone, year } = req.body;
  
  const isUserExist = await User.find({ email });
  if (!isUserExist) {
    try {
      const result = await User.create({
        username,
        email,
        enrollment,
        phone,
        year,
        branch,
        degree,
      });

      await History.create({
        history: [],
        _id: result._id,
      });

      res.send(result);
    } catch (error) {
      console.log("error", error);
    }
  } else {
    res.sendStatus(400); // either pass!=cpass or user already exist
  }
}); //ok

AuthRoute.post("/login", async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      res.send([]);
    } else {
          res.send(user);
    }
  } catch (error) {
    console.log("error: ", error);
  }
}); //ok

AuthRoute.post("/verify-email", async (req, res) => {
  const { email } = req.body;
  const isUserExist = await User.findOne({ email });
  if (!isUserExist) {
    const verificationCode = generateVerificationCode();
    sendVerificationEmail(email, verificationCode);
    res.send(verificationCode).status(200);
  } else {
    res.send("User already exist.").status(409);
  }
}); //ok

AuthRoute.post("/edit/:userID", async (req, res) => {
  const userID = req.params.userID;
  const { username, email, degree, branch, enrollment, phone, year } = req.body;
    try {
      const updatedUser = await User.findByIdAndUpdate(
        userID,
        {
          username,
          email,
          phone,
          enrollment,
          degree,
          branch,
          year,
        },
        { new: true }
      );

      if (!updatedUser) {
        return res.status(404).json({ error: "User not found" });
      }
      res.send(updatedUser);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Server error" });
    }
  
}); //ok for now

// for sending password reset link on mail
AuthRoute.post("/send-reset-password", async (req, res) => {
  const { email } = req.body;
  const isUserExist = await User.findOne({ email });
  if (isUserExist) {
    sendResetPassword(email, isUserExist._id);
    res.sendStatus(200);
  } else {
    res.sendStatus(409);
  }
});


module.exports = AuthRoute;
