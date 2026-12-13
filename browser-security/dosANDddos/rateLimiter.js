import express from 'express'

import { rateLimit } from 'express-rate-limit'
import helmet from "helmet";

const limiter = rateLimit({
    windowMs: 5 * 1000, // 5 sec
    limit: 2, // Limit each IP to 5 requests per `window` (here, per 5 sec).
    standardHeaders: 'draft-8', // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
    ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
    // store: ... , // Redis, Memcached, etc. See below.
    message: 'Itna kyu request kar raha hai'
})
const app = express()
app.use(helmet());  // This will set 13 HTTP response headers in your app.


// ratelimit: "2-in-5sec"; r=0; t=5
// ratelimit-policy:
// "2-in-5sec"; q=2; w=5; pk=:MTJjYTE3YjQ5YWYy:
// retry-after:
// 5




app.use(express.json());

console.log(app.settings)

// console.log(app.disable('x-powered-by'))
// or
// app.set("x-powered-by", false);

console.log(app.get("views"))
app.get('/', limiter, (req, res) => {
    res.send('Junior JI');
})

app.listen(3000, '0.0.0.0', () => console.log('server is run on port 3000'))


// curl -i http://localhost:3000