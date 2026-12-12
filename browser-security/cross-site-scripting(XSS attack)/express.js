import express from "express";
import path from "node:path";
import fs, { readFileSync } from "node:fs";
import cors from "cors";
const app = express();
app.use(
  express.json({
    limit: "10mb",
  }),
);
// app.use(express.static(path.join(process.cwd(), "script")))
// app.use((req, res, next) => {
//   res.set("Access-Control-Allow-Origin", "*");
//   res.set("Access-Control-Allow-Methods", "*");
//   next();
// });
app.use((req, res, next) => {
  res.set({
    "Content-Security-Policy":
      "default-src 'self'; script-src 'self' 'sha256-8TMcCHQLmy3/172wbSWYaqg2awjwAO5x3pr1d/2CWB4='; frName-src 'self' https://www.youtube-nocookie.com; report-uri /csp-report;",
  });
  next();
});

// app.use((req, res, next) => {
//   res.set({
//     "Content-Security-Policy": [
//       "default-src 'self'",
//       "script-src 'self' 'sha256-8TMcCHQLmy3/172wbSWYaqg2awjwAO5x3pr1d/2CWB4='",
//       "frame-src 'self'",
//       "report-uri /csp-report",
//     ].join("; "),
//   }); 

//   next();
// });

app.use(
  cors({
    origin: true,
    methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE"],
  }),
);
app.use(express.static(process.cwd()));
app.get("/", (req, res) => {
  // res.sendFile("csp.html");
  // const html = readFileSync(path.join(process.cwd(), "csp.html"), "utf-8");
  // return res.send(html);

  return res.sendFile(path.join(process.cwd(), "csp.html"));
});

app.post(
  "/csp-report",
  express.json({ type: "application/csp-report" }),
  (req, res) => {
    console.log(req.body);
    res.sendStatus(204);
  },
);
app.post("/stole", (req, res) => {
  console.log(req.body);
  fs.writeFileSync("./data.json", JSON.stringify(req.body));
  return res.end();
});
app.listen(3000, function () {
  console.log(`server is listning on port 3000`);
});
