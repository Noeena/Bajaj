import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

const EMAIL = process.env.OFFICIAL_EMAIL;

/* ---------- HELPERS ---------- */
const isPrime = (n) => {
  if (n < 2) return false;
  for (let i = 2; i <= Math.sqrt(n); i++) {
    if (n % i === 0) return false;
  }
  return true;
};

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);

/* ---------- POST /bfhl ---------- */
app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;

    if (!body || Object.keys(body).length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: EMAIL,
      });
    }

    const key = Object.keys(body)[0];
    const value = body[key];

    let data;

    if (key === "fibonacci") {
      const n = Number(value);

      if (isNaN(n) || n < 1) {
        return res.status(400).json({
          is_success: false,
          official_email: EMAIL,
        });
      }

      const fib = [0, 1];
      for (let i = 2; i < n; i++) {
        fib.push(fib[i - 1] + fib[i - 2]);
      }
      data = fib.slice(0, n);
    }

    else if (key === "prime") {
      data = value.filter(isPrime);
    }

    else if (key === "lcm") {
      data = value.reduce((a, b) => lcm(a, b));
    }

    else if (key === "hcf") {
      data = value.reduce((a, b) => gcd(a, b));
    }

    else if (key === "AI") {
      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          contents: [
            {
              parts: [{ text: value + " (answer in one word)" }],
            },
          ],
        }
      );

      data =
        response.data.candidates[0].content.parts[0].text
          .trim()
          .split(" ")[0];
    }

    else {
      return res.status(400).json({
        is_success: false,
        official_email: EMAIL,
      });
    }

    res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data: data,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      is_success: false,
      official_email: EMAIL,
    });
  }
});

/* ---------- GET /health ---------- */
app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: EMAIL,
  });
});

/* ---------- START SERVER ---------- */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});