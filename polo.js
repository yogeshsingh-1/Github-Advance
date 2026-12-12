import { createHash } from "node:crypto";
import fs from "node:fs";

const data = fs.readFileSync("./process.json", "utf-8");
fs.writeFileSync(
  "./crypto.txt",
  createHash("SHA256").update(data).digest("base64"),
);

// wC0q/2K6HZqIiE0uScmQaC5PqWnYaUCmCvNzgJ3kmoI=
// rEXtLn97twbwC5Nvk79YuBnVWTTzMlmjLR50IXFD8UQ=
