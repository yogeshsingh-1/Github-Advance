# html file mai script inject ko multiple tarike se prevent kar skte hai first hum script attribute ke through

<script> tag ke andar nonce aur integrity attributes security ke liye use hote hain. Dono ka purpose alag hai.

attribute -> integrity
attribute -> nonce

1. nonce (Number Used Once)
nonce ka use CSP ke through specific JavaScript ko execute karne ki permission dene ke liye hota hai.
CSP Header
Content-Security-Policy: script-src 'self' 'nonce-abc123';

2. integrity (Subresource Integrity)
integrity attribute ka use verify karne ke liye hota hai ki downloaded JavaScript file modify ya tamper toh nahi hui hai.

Is security mechanism ko Subresource Integrity (SRI) kehte hain.