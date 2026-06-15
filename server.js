const express = require("express");
const cors    = require("cors");
const fetch   = require("node-fetch");

const app = express();
app.use(cors());
app.use(express.json());

const DHAN = "https://api.dhan.co";

// Health check
app.get("/", (_, res) => res.json({ status: "ok", service: "Dhan Relay" }));

// Relay any POST to Dhan
app.post("/dhan/*", async (req, res) => {
  const path  = "/" + req.params[0];
  const token = req.headers["access-token"];
  const cid   = req.headers["client-id"];

  if (!token || !cid) return res.status(401).json({ error: "Missing access-token or client-id header" });

  try {
    const dhanRes = await fetch(DHAN + path, {
      method:  "POST",
      headers: {
        "access-token":  token,
        "client-id":     cid,
        "Content-Type":  "application/json",
      },
      body: JSON.stringify(req.body),
    });
    const data = await dhanRes.json();
    res.status(dhanRes.status).json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Dhan relay running on port", PORT));
