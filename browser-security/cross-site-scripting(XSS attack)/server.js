import express from "express";
import path from "node:path";
import fs from "node:fs";
import cors from "cors";
import cookieParser from "cookie-parser";
const app = express();
app.use(
    express.json({
        limit: "10mb",
    }),
);
app.use(
    cors({
        origin: true,
        methods: ["POST", "GET"],
    }),
);
app.use(cookieParser())
const autMiddlware = (req, res, next) => {
    // console.log(req.cookies)
    if (req.cookies.sid) {
        // console.log(req.headers)
        return next()
    }
    return res.send(`Hi from Yogesh<br /><br />
  <a href="http://localhost:3000/login">Click to login</a>`)
}

app.get("/login", (req, res) => {
    // console.log(req.body);
    // fs.writeFileSync("./data.json", JSON.stringify(req.body));
    res.cookie('sid', 12345, {
        sameSite: 'lax', secure: true
    })
    return res.redirect('/');
});
app.use(autMiddlware, express.static(path.join(process.cwd(), 'script')));


// app.get("/", (req, res) => {
//     res.send('hello world!')
// })
app.post("/submit", (req, res) => {
    // console.log(req.body);
    console.log(req.cookies)
    // fs.writeFileSync("./data.json", JSON.stringify(req.body));
    return res.send(`Form Submitted Succesfully!`);
});
app.post("/stole", (req, res) => {
    console.log(req.body);
    fs.writeFileSync("./data.json", JSON.stringify(req.body));
    return res.end();
});
app.listen(3000, function () {
    console.log(`server is listning on port 3000`);
});
