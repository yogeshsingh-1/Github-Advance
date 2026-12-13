import express from "express";
import path from "node:path";
import helmet from "helmet";

const app = express();

app.use(helmet());  // This will set 13 HTTP response headers in your app.

// app.use((req, res, next) => {
//     res.set({
//         "Content-Security-Policy":
//             "default-src 'self'; script-src 'self'; frame-ancestors 'none'; connect-src 'self'",

//         "X-Frame-Options": "DENY",

//         "X-Content-Type-Options": "nosniff",

//         "Referrer-Policy": "no-referrer",

//         "Permissions-Policy":
//             "camera=(), microphone=(), geolocation=()"
//     });

//     res.set({
//         "X-Content-Type-Options": "nosniff",
//         "Strict-Transport-Security": "max-age=31536000",
//         "Cache-Control": "no-store",
//     });
//     next();
// });

// app.use(
//     express.static(path.join(process.cwd(), "dist"))
// );


app.get('/', (req, res) => res.send('bye'))
app.listen(3000);