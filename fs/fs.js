import fs from "node:fs";

const data = fs.readFileSync("./a.txt");

console.log(data);
console.log(data.length);
console.log(JSON.stringify(data.toString()));

const a = 11111111;
console.log(parseInt(a, 2));
const b = 255;
console.log(b.toString("16"));
// console.log(first);
