import express from "express";
import path from "node:path";
import fs from "node:fs";
import cors from "cors";
const app = express();
app.use(
  express.json({
    limit: "10mb",
  }),
);
app.use(express.static(path.join(process.cwd(), "script")));
// app.use((req, res, next) => {
//   res.set("Access-Control-Allow-Origin", "*");
//   res.set("Access-Control-Allow-Methods", "*");
//   next();
// });
app.use(
  cors({
    origin: true || "https://erpdev.mygstcafe.com",
    methods: ["POST", "GET"],
  }),
);

app.post("/stole", (req, res) => {
  console.log(req.body);
  fs.writeFileSync("./data.json", JSON.stringify(req.body));
  return res.end();
});
app.listen(3000, function () {
  console.log(`server is listning on port 3000`);
});
