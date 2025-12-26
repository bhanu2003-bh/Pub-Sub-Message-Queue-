import express, { Request, Response } from "express";
import {createClient} from "redis";

const app = express();
const port = 3000;

// ✅ middleware to read JSON body
app.use(express.json());

// ✅ Redis client
const client = createClient();

client.on("error", (err) => {
  console.error("Redis Error:", err);
});

// ✅ connect ONCE
(async () => {
  await client.connect();
  console.log("Redis connected");
})();

// ✅ POST endpoint (producer)
app.post("/submit", async (req: Request, res: Response) => {
  try {
    const { submissionid, status, testcase, problemid, userid } = req.body;

    if (!submissionid || !userid) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const job = {
      submissionid,
      status,
      testcase,
      problemid,
      userid,
      createdAt: Date.now()
    };

    const queueLength = await client.lPush(
      "Submission",
      JSON.stringify(job)
    );

    res.status(200).json({
      message: "Submission queued",
      queueLength
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to push to queue"
    });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
