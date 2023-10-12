require("dotenv").config();
const express = require("express");
const AuthRoute = express.Router();
// const { sign } = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const bcrypt = require("bcrypt");
const User = require("../schema/UserSchema");
const History = require("../schema/History");

const EverificationCode = [];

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
    text: `Your reset password reset link is ${process.env.HOSTED_LINK ?  (process.env.HOSTED_LINK + `/reset-password/`+userID):(process.env.LOCAL_HOST+`/reset-password/`+userID)}`,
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
  // const { username, email, password, enrollment, verifyCode } = req.body;
  const { username, email, password, degree, branch, cpassword, verifyCode } =
    req.body;
  const enrollment = parseInt(req.body.enrollment);
  const phone = parseInt(req.body.phone);
  const year = parseInt(req.body.year);
  const verificationCode = req.session.verificationCode; // replace with redis
  // if (req.cookies.jsonwebtoken) res.clearCookie("jsonwebtoken");
  const isUserExist = await User.find({ email });
  if (
    parseInt(verificationCode) === parseInt(verifyCode) &&
    password === cpassword &&
    !isUserExist
  ) {
    try {
      bcrypt.hash(
        password,
        parseInt(process.env.SALT_ROUNDS),
        async (err, hash) => {
          // Store hash in your password DB.
          if (err) console.log("hash err: ", err);
          else {
            const result = await User.create({
              username,
              email,
              password: hash,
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
            // const jsonwebtoken = sign(
            //   { userId: result._id },
            //   `${process.env.SECRET}`,
            //   { expiresIn: "48h" }
            // );
            // res.cookie("jsonwebtoken", jsonwebtoken, { httpOnly: true });
            res.send(result);
          }
        }
      );
    } catch (error) {
      console.log("error");
    }
  } else {
    res.sendStatus(400); // either pass!=cpass or user already exist
  }
}); //ok

AuthRoute.post("/login", async (req, res) => {
  const { email, password } = req.body;
  // if (req.cookies.jsonwebtoken) res.clearCookie("jsonwebtoken");
  try {
    const user = await User.findOne({ email });
    if (!user) {
      res.send([]);
    } else {
      bcrypt.compare(password, user.password, async (err, result) => {
        if (err) console.log("hash compare err: ", err);
        if (result) {
          // const jsonwebtoken = sign(
          //   { userId: user._id },
          //   `${process.env.SECRET}`,
          //   { expiresIn: "48h" }
          // );
          // res.cookie("jsonwebtoken", jsonwebtoken, { httpOnly: true });
          res.send(user);
        } else {
          res.send([]);
        }
      });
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
    // console.log('email sent');
    req.session.verificationCode = verificationCode;
    req.session.email = email;

    res.sendStatus(200);
  } else {
    res.sendStatus(409);
  }
}); //ok

AuthRoute.post("/edit/:userID", async (req, res) => {
  const userID = req.params.userID;
  const { verifyCode, username, email, degree, branch } = req.body;
  const enrollment = parseInt(req.body.enrollment);
  const phone = parseInt(req.body.phone);
  const year = parseInt(req.body.year);
  if (parseInt(verifyCode) === parseInt(EverificationCode[0])) {
    // include redis here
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
          year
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
  } else {
    res.status(409).send("Invalid code");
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

//reset's password in DB
AuthRoute.put("/resetP/:userId", async (req, res) => {
  const { userId } = req.params;
  const { password } = req.body;
  try {
    bcrypt.hash(
      password,
      parseInt(process.env.SALT_ROUNDS),
      async (err, hash) => {
        // Store hash in your password DB.
        if (err) console.log("hash err: ", err);
        else {
          await User.findByIdAndUpdate(
            userId,
            { password: hash },
            { new: true }
          );
        }
      }
    );

    res.sendStatus(200);
  } catch (err) {
    res.sendStatus(401);
    console.log(err);
  }
});

module.exports = { AuthRoute, generateVerificationCode };
