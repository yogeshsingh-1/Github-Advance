# express-slow-down ek Express.js middleware hai, jiska use API requests ko immediately reject karne ke bajaye unke response ko progressively slow karne ke liye kiya jata hai.

Basic rate-limiting middleware for Express that slows down responses rather than blocking them outright. Use to slow repeated requests to public APIs and/or endpoints such as password reset.

Ye API Throttling implement karne ka ek tarika hai. Iska purpose excessive requests ko discourage karna aur backend par load control karna hai.
