import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";
import nodemailer from "nodemailer";

const app = express();
const PORT = 3000;
const JWT_SECRET = "super-secret-key-change-in-production";

app.use(express.json());

// Initialize SQLite database
const db = new Database("users.db");

// Configure Nodemailer
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'madhar.parth123@gmail.com',
    pass: process.env.EMAIL_PASS || ''
  }
});

// Create users table
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    verified INTEGER DEFAULT 0,
    verification_code TEXT
  )
`);

try {
  db.exec("ALTER TABLE users ADD COLUMN verification_code TEXT");
} catch (e) {
  // Column might already exist
}

// API Routes
app.post("/api/register", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const hashedPassword = bcrypt.hashSync(password, 10);
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit code
    
    const stmt = db.prepare("INSERT INTO users (email, password, verified, verification_code) VALUES (?, ?, ?, ?)");
    stmt.run(email, hashedPassword, 0, verificationCode);
    
    // Try to send real email if password is provided
    if (process.env.EMAIL_PASS) {
      try {
        await transporter.sendMail({
          from: 'madhar.parth123@gmail.com',
          to: email,
          subject: 'INTELSYS - Operator Verification Code',
          text: `Your 6-digit verification code is: ${verificationCode}\n\nPlease enter this code to verify your identity.`,
          html: `
            <div style="font-family: monospace; background: #0f172a; color: #e2e8f0; padding: 20px; border-radius: 8px;">
              <h2 style="color: #60a5fa;">INTELSYS - Operator Verification</h2>
              <p>A new operator profile has been initialized with this email address.</p>
              <p>Your 6-digit verification code is:</p>
              <div style="font-size: 24px; font-weight: bold; padding: 10px; background: #1e293b; display: inline-block; letter-spacing: 4px;">
                ${verificationCode}
              </div>
              <p style="color: #94a3b8; font-size: 12px; margin-top: 20px;">If you did not request this, please ignore this transmission.</p>
            </div>
          `
        });
        console.log(`[EMAIL SENT] Verification code sent to ${email}`);
        
        return res.json({ 
          message: "Registration successful. Please check your email for the verification code.",
          isRealEmail: true
        });
      } catch (mailError) {
        console.error("Failed to send email:", mailError);
        // Fallback to mock if email fails
      }
    }
    
    console.log(`[EMAIL MOCK] Sent verification code ${verificationCode} to ${email}`);
    
    res.json({ 
      message: "Registration successful. Please verify your email.",
      mockEmailCode: verificationCode,
      isRealEmail: false
    });
  } catch (error: any) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      res.status(400).json({ error: "Email already exists" });
    } else {
      res.status(500).json({ error: "Internal server error" });
    }
  }
});

app.post("/api/verify", (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) {
    return res.status(400).json({ error: "Email and code are required" });
  }

  const stmt = db.prepare("SELECT * FROM users WHERE email = ?");
  const user = stmt.get(email) as any;

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  if (user.verified) {
    return res.status(400).json({ error: "User already verified" });
  }

  if (user.verification_code !== code) {
    return res.status(400).json({ error: "Invalid verification code" });
  }

  const updateStmt = db.prepare("UPDATE users SET verified = 1, verification_code = NULL WHERE email = ?");
  updateStmt.run(email);

  res.json({ message: "Email verified successfully. You can now log in." });
});

app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const stmt = db.prepare("SELECT * FROM users WHERE email = ?");
  const user = stmt.get(email) as any;

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  if (!user.verified) {
    return res.status(403).json({ error: "Email not verified. Please verify your email first." });
  }

  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "24h" });
  res.json({ token, user: { id: user.id, email: user.email } });
});

app.get("/api/me", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const stmt = db.prepare("SELECT id, email, verified FROM users WHERE id = ?");
    const user = stmt.get(decoded.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ user });
  } catch (error) {
    res.status(401).json({ error: "Invalid token" });
  }
});

app.get("/api/profile", (req, res) => {
  try {
    const profileData = fs.readFileSync(path.resolve("src/data/profile.json"), "utf-8");
    res.json(JSON.parse(profileData));
  } catch (error) {
    res.status(500).json({ error: "Failed to load profile data" });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
