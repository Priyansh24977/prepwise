import { randomInt } from "node:crypto";
import User from "../models/user.model.js";
import tokenBlacklistModel from "../models/blacklist.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import OtpModel from "../models/otp.model.js";
import { sendOtpEmail } from "../services/email.service.js";

/**
 * @name sendOtpController
 * @description Generates and sends OTP for registration verification
 * @route POST /api/auth/send-otp
 * @access Public
 */
export async function sendOtpController(req, res) {
  try {
    const username = String(req.body.username || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();

    if (!username || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Enter a valid email address and username." });
    }
    if (username.length < 2 || username.length > 40) {
      return res.status(400).json({ message: "Username must be between 2 and 40 characters." });
    }

    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.status(409).json({ message: "An account already exists with this username or email." });
    }

    const otp = String(randomInt(100000, 1000000));
    await OtpModel.deleteMany({ email });
    await OtpModel.create({ email, otp, createdAt: new Date() });

    try {
      await sendOtpEmail(email, otp);
    } catch (emailError) {
      await OtpModel.deleteMany({ email });
      console.error("OTP email delivery failed:", emailError.message);
      const notConfigured = emailError.code === 'EMAIL_NOT_CONFIGURED';
      return res.status(notConfigured ? 503 : 502).json({
        success: false,
        message: notConfigured
          ? "Email delivery is not configured on the server. Add SMTP credentials to backend/.env and restart the backend."
          : "We couldn't deliver the verification email. Check the email address or try again later.",
      });
    }

    return res.status(200).json({ success: true, message: `Verification code sent to ${email}.` });
  } catch (err) {
    console.error("SEND OTP ERROR:", err);
    return res.status(500).json({ success: false, message: "Unable to send verification code right now." });
  }
}

/**
 * @name registerWithOtpController
 * @description Verifies OTP and registers the user
 * @route POST /api/auth/register-with-otp
 * @access Public
 */
export async function registerWithOtpController(req, res) {
  try {
    const username = String(req.body.username || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const otp = String(req.body.otp || "").trim();

    if (!username || !email || !password || !otp) {
      return res.status(400).json({ message: "Please provide username, email, password, and OTP code." });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must contain at least 8 characters." });
    }
    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({ message: "Enter the 6-digit verification code." });
    }

    const isUser = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (isUser) {
      return res.status(400).json({
        message: "User already exists with this username or email",
      });
    }

    const otpRecord = await OtpModel.findOne({
      email,
      otp,
      createdAt: { $gte: new Date(Date.now() - 5 * 60 * 1000) },
    });

    if (!otpRecord) {
      return res.status(400).json({
        message: "Invalid or expired OTP verification code",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    await OtpModel.deleteMany({ email: email.toLowerCase() });

    const token = jwt.sign(
      {
        id: user._id,
        username: user.username,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      success: true,
      message: "Account verified and created successfully",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: err.message || "Registration failed",
    });
  }
}

/**
 * @name registerUserController
 * @description Controller to handle user registration
 * @route POST /api/auth/register
 * @access Public
 */
export async function registerUserController(req, res) {
  try {
    const username = String(req.body.username || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!username || !email || !password) {
      return res.status(400).json({ message: "Please provide all required fields." });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must contain at least 8 characters." });
    }

    const isUser = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (isUser) {
      return res.status(400).json({
        message: "User already exists with this username or email",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    const token = jwt.sign(
      {
        id: user._id,
        username: user.username,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
}

/**
 * @name loginUserController
 * @description Controller to handle user login
 * @route POST /api/auth/login
 * @access Public
 */
export async function loginUserController(req, res) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) {
      return res.status(400).json({ message: "Please provide email and password." });
    }

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Signed in successfully.",
      user: { id: user._id, username: user.username, email: user.email },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return res.status(500).json({ message: "Unable to sign in right now." });
  }
}

/**
 * @name logoutUserController
 * @description Controller to handle user logout
 * @route GET /api/auth/logout
 * @access Public
 */

export async function logoutUserController(req, res) {
  const token = req.cookies.token;

  if (token) {
    const blacklist = new tokenBlacklistModel({ token });
    await blacklist.save();
  }

  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
  });
  res.status(200).json({
    message: "user logout successfully",
  });
}
/**
 * @name getmeController
 * @description Controller to get the logged in user details
 * @route GET /api/auth/getme
 * @access Private
 */
export async function getmeController(req, res) {
  const user = await User.findById(req.user.id).select("username email");
  if (!user) return res.status(401).json({ message: "Account no longer exists." });
  return res.status(200).json({
    message: "User details fetched successfully.",
    user: { id: user._id, username: user.username, email: user.email },
  });
}

