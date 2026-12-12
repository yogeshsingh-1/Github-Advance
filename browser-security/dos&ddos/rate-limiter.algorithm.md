# Rate Limiter algorithm

Learning order:

- Fixed Window: Ek fixed time interval mein limited requests allow karta hai aur interval complete hone par counter reset kar deta hai.

- Sliding Window Log: Har accepted request ka timestamp store karta hai aur pichhle specified time interval ki requests count karta hai.

- Sliding Window Counter: Previous aur current window ke request count ka use karke estimated request count calculate karta hai.

- Token Bucket: Har request ek token consume karti hai aur tokens fixed rate par refill hote rehte hain.

- Leaky Bucket: Incoming requests ko queue mein store karke constant rate par process karta hai.

- Concurrency Limiting: Ek samay par kitni requests simultaneously execute ho sakti hain, use limit karta hai.

- Distributed Rate Limiting using Redis: Multiple server instances ke beech Redis mein rate-limiting state share karke centralized rate limiting implement karta hai.

1. Fixed Window Counter
   Ye wahi algorithm hai jo tumne abhi Express mein Map() use karke implement kiya hai.

- Ek fixed time window create hoti hai.
- Har request par counter increment hota hai.
- Limit exceed hone par request block hoti hai.
- Window expire hone par counter reset hota hai.

2. Sliding Window Log
   Is algorithm mein har request ka timestamp store kiya jata hai.

Jab bhi new request aati hai, previous 10 seconds ki requests count ki jaati hain.

- Advantage: Accurate rate limiting, fixed-window boundary problem nahi hoti.

- Disadvantage: Har request ka timestamp store karne ki wajah se memory consumption jyada hota hai.

Storage: Array, Queue, Redis Sorted Set.

3. Sliding Window Counter
   Ye Fixed Window Counter aur Sliding Window Log ka combination hai.

Ismein previous window aur current window ke counters ke basis par estimated request count calculate hota hai.

- Advantage: Kam memory aur relatively accurate rate limiting.

- Disadvantage: Request count approximate hota hai, exact nahi. 4. Token Bucket.

4. Token Bucket

Is algorithm mein ek bucket hoti hai jisme limited tokens store hote hain.

- Har request ek token consume karti hai.
- Tokens fixed rate par refill hote hain.
- Token available hai toh request allow hogi.
- Token available nahi hai toh request reject hogi.

Advantage: Sudden traffic bursts handle kar sakta hai.

Disadvantage: Refill rate aur bucket capacity manage karni padti hai.

5.  Leaky Bucket
    Is algorithm mein incoming requests ko queue mein store kiya ja sakta hai aur fixed rate par process kiya jata hai. Queue full hone par new requests reject ho jaati hain.

Advantage: Traffic ko smooth karta hai aur sudden server overload kam karta hai.

Disadvantage: Queue ki wajah se request processing mein delay ho sakta hai.
