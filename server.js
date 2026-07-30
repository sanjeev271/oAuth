import express from "express";
import axios from "axios";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import crypto from "crypto";
import cors from "cors";

dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser());

// Environment Variables
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URI = process.env.REDIRECT_URI;
const FRONTEND_URL = process.env.FRONTEND_URL;
const JWT_SECRET = process.env.JWT_SECRET;
const IS_PRODUCTION = process.env.NODE_ENV === "production";



app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173", // Exact frontend domain
    credentials: true, // Allow cookies to be sent back and forth
  })
);

// Guard against missing essential environment variables
if (!CLIENT_ID || !CLIENT_SECRET || !REDIRECT_URI || !JWT_SECRET || !FRONTEND_URL) {
  console.error("CRITICAL ERROR: Missing required environment variables.");
  process.exit(1);
}

// 1. Google OAuth Initiation
app.get("/auth/google", (req, res) => {
  // Generate a random CSRF token
  const state = crypto.randomBytes(16).toString("hex");

  // Save the state token in a temporary cookie to verify on callback
  res.cookie("oauth_state", state, {
    httpOnly: true,
    secure: IS_PRODUCTION,
    maxAge: 10 * 60 * 1000, // 10 minutes expiry
    sameSite: IS_PRODUCTION ? "none" : "lax",
  });

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: "openid email profile",
    state: state, // Pass state to Google
    prompt: "select_account", // Optional: Forces Google account picker
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

// 2. Google OAuth Callback
app.get("/auth/google/callback", async (req, res) => {
  try {
    const { code, state } = req.query;
    const storedState = req.cookies.oauth_state;

    // Verify CSRF state token
    if (!code || !state || !storedState || state !== storedState) {
      return res.status(400).json({
        message: "Invalid or missing state parameter. CSRF validation failed.",
      });
    }

    // Clear state cookie after validation
    res.clearCookie("oauth_state");

    // Exchange authorization code for tokens
    const tokenResponse = await axios.post(
      "https://oauth2.googleapis.com/token",
      new URLSearchParams({
        code: String(code),
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
        grant_type: "authorization_code",
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    const { id_token } = tokenResponse.data;

    // Decode id_token directly to get user profile (No extra HTTP request needed)
    const googleUser = jwt.decode(id_token);

    if (!googleUser) {
      return res.status(400).json({ message: "Failed to parse Google ID token." });
    }

    // Issue application JWT
    const token = jwt.sign(
      {
        id: googleUser.sub,
        email: googleUser.email,
        name: googleUser.name,
        picture: googleUser.picture,
      },
      JWT_SECRET,
      { expiresIn: "2h" }
    );

    // Set production-ready cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: IS_PRODUCTION,
      sameSite: IS_PRODUCTION ? "none" : "lax", // 'none' required if FE and BE are on different domains
      maxAge: 2 * 60 * 60 * 1000, // Matches JWT 2h expiry
    });

    res.redirect(FRONTEND_URL);
  } catch (error) {
    console.error("OAuth Error:", error.response?.data || error.message);
    res.status(500).json({
      message: "Google Authentication Failed",
    });
  }
});

// 3. Protected Route
app.get("/api/profile", (req, res) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const user = jwt.verify(token, JWT_SECRET);
    res.json(user);
  } catch (err) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
});

// 4. Logout
app.get("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: IS_PRODUCTION,
    sameSite: IS_PRODUCTION ? "none" : "lax",
  });

  res.json({ message: "Logged Out Successfully" });
});

// Server
app.listen(4000, () => {
  console.log("Server running on http://localhost:4000");
});