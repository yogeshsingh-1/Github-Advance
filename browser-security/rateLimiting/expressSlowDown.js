import express from "express";
import { slowDown } from "express-slow-down";
const app = express();
const limiter = slowDown({
  windowMs: 2 * 1000, // 2 Sec
  delayAfter: 5, // Allow 5 requests per 2 Sec.
  delayMs: (hits) => hits * 2000, // Add 100 ms of delay to every request after the 5th one.
  message: "Your request is too high!",
});

app.use(express.json());
app.use(limiter);
app.use(express.static("public"));
app.get("/create/user", (req, res) => {
  res.status(200).send("User registered Successfully");
});

app.listen(3000, () => console.log(`server is listening on port 3000`));
