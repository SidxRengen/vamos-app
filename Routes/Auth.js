require("dotenv").config();
const express = require("express");
const AuthRoute = express.Router();
// const { sign } = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const User = require("../schema/UserSchema");
const History = require("../schema/History");
const session = require("express-session");
const cookieParser = require("cookie-parser");
// const EverificationCode = [];
AuthRoute.use(cookieParser());
const sess = {
  secret: `${process.env.SECRET}`,
  resave: false,
  saveUninitialized: true,
  cookie: {},
};

if (AuthRoute.get("env") === "production") {
  AuthRoute.set("trust proxy", 1); // trust first proxy
  sess.cookie.secure = true; // serve secure cookies
}

AuthRoute.use(session(sess));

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

AuthRoute.post("/signup", async (req, res) => {
  const { username, email, degree, branch, enrollment, phone, year, otp } =
    req.body;

  if (parseInt(otp) == req.session[`otp_${email}`]) {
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
    req.session.destroy(() => {
      res.clearCookie(`otp_${email}`);
    });
  } else {
    res.send("wrong otp").status(404);
  }
}); //ok

AuthRoute.post("/login", async (req, res) => {
  const { email, otp } = req.body;

  if (parseInt(otp) == req.cookies[`otp_${email}`]) {
    try {
      const user = await User.findOne({ email });
      if (!user) {
        res.send([]).status(401);
      } else {
        res.send(user).status(200);
      }
    } catch (error) {
      console.log("error: ", error);
    }
    req.session.destroy(() => {
      res.clearCookie(`otp_${email}`);
    });
  } else {
    res.send("wrong otp").status(401);
  }
}); //ok

AuthRoute.post("/verify-email", (req, res) => {
  const { email } = req.body;

  const verificationCode = generateVerificationCode();
  sendVerificationEmail(email, verificationCode);
  try {
    res.cookie(`otp_${email}`, verificationCode);
    res.sendStatus(200);
  } catch (err) {
    res.send({ error: err });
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

module.exports = AuthRoute;
