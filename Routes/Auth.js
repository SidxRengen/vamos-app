require("dotenv").config();
const express = require("express");
const AuthRoute = express.Router();
const nodemailer = require("nodemailer");
const User = require("../schema/UserSchema");
const History = require("../schema/History");
const { createClient } = require("redis");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

//connecting to local redis for now
const client = createClient({
  password: `${process.env.REDIS_PASS}`,
  socket: {
    host: `${process.env.REDIS_ENDPOINT}`,
    port: process.env.REDIS_PORT,
  },
});

client.on("error", (err) => console.log("Redis Client Error", err));

client.connect().then(() => {
  console.log("connected!");
});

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
  const {
    username,
    email,
    degree,
    branch,
    enrollment,
    phone,
    year,
    otp,
    password,
  } = req.body;
  let verificationOTP;

  if (client.isOpen) {
    verificationOTP = await client.get(`${email}`);

    if (parseInt(otp) === parseInt(verificationOTP)) {
      const isUserExist = await User.findOne({ email });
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
            password,
          });

          res.status(200).json({ message: "Signup successful", user: result });
        } catch (error) {
          console.log("error", error);
          res.status(500).json({ message: "Internal Server Error" });
        }
      } else {
        res.status(400).json({ message: "User already exists" });
      }
    } else {
      res.status(404).json({ message: "Wrong OTP" });
    }
  } else {
    res.status(401).json({ message: "Client Disconnected" });
  }
});

// AuthRoute.post("/login", async (req, res) => {
//   const { email, otp, password } = req.body;
//   let verificationOTP;

//   try {
//     if (client.isOpen) {
//       verificationOTP = await client.get(`${email}`);

//       if (parseInt(otp) === parseInt(verificationOTP)) {
//         try {
//           const user = await User.findOne({ email });
//           if (!user) {
//             res.status(401).send("User not found");
//           } else {
//             const isMatch = await bcrypt.compare(password, user.password);
//             if (isMatch) {
//               res.status(200).send(user);
//             } else {
//               res.status(401).send("Incorrect password");
//             }
//           }
//         } catch (error) {
//           console.log("error: ", error);
//           res.status(500).send("Internal Server Error");
//         }
//       } else {
//         res.status(401).send("Wrong OTP");
//       }
//     } else {
//       res.status(401).send("Client Disconnected");
//     }
//   } catch (err) {
//     console.log(err);
//     res.status(500).send("Internal Server Error");
//   }
// });
AuthRoute.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).send("User not found");
    }
    const JWT_SECRET = process.env.SECRET;
    const isMatch = await bcrypt.compare(password, user.password);
    if (isMatch) {
      const token = jwt.sign({ userId: user._id }, JWT_SECRET, {
        expiresIn: "1h",
      });
      return res.status(200).send({ token, user });
    } else {
      return res.status(401).send("Incorrect password");
    }
  } catch (error) {
    console.log("error: ", error);
    return res.status(500).send("Internal Server Error");
  }
});

AuthRoute.post("/verify-email", async (req, res) => {
  const { email } = req.body;

  const verificationCode = generateVerificationCode();
  sendVerificationEmail(email, verificationCode);
  try {
    await client.set(`${email}`, verificationCode);
    res.sendStatus(200);
  } catch (err) {
    res.send({ error: err });
  }
  // await client.disconnect();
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

AuthRoute.post("/verify-otp", async (req, res) => {
  const { email, otp } = req.body;

  try {
    // Check if Redis client is connected
    if (!client.isOpen) {
      return res.status(401).send("Client Disconnected");
    }

    // Fetch the OTP stored in Redis
    const storedOTP = await client.get(`${email}`);

    // Verify the OTP
    if (parseInt(otp) !== parseInt(storedOTP)) {
      return res.status(400).send("Invalid OTP");
    }

    // OTP is valid
    return res.status(200).send("OTP Verified Successfully");
  } catch (error) {
    console.error("Error verifying OTP:", error);
    res.status(500).send("Internal Server Error");
  }
});

AuthRoute.post("/reset-password", async (req, res) => {
  const { email, newPassword } = req.body;

  try {
    // Check if Redis client is connected
    if (!client.isOpen) {
      return res.status(401).send("Client Disconnected");
    }

    // // Check if OTP was previously verified (could be implemented via a flag or expiry in Redis)
    // const otpVerified = await client.get(`${email}-otp-verified`);

    // if (otpVerified !== "true") {
    //   return res.status(400).send("OTP not verified or expired");
    // }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the user's password in the database
    const user = await User.findOneAndUpdate(
      { email },
      { password: hashedPassword },
      { new: true }
    );

    if (!user) {
      return res.status(404).send("User not found");
    }

    // Delete the OTP verification flag from Redis after successful reset
    await client.del(`${email}-otp-verified`);

    // Respond with success message
    return res.status(200).send("Password reset successfully");
  } catch (error) {
    console.error("Error resetting password:", error);
    return res.status(500).send("Internal Server Error");
  }
});

AuthRoute.post("/user", async (req, res) => {
  const { id } = req.body;
  try {
    const user = await User.findById(id);
    res.status(200).send(user);
    return;
  } catch (error) {
    console.log(error);
  }
});
module.exports = AuthRoute;
