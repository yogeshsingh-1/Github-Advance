# Browser mein mainly do tarah se HTTP requests initiate kar sakte ho:

# Document request kya hoti hai?

Jab browser ka purpose kisi webpage ko open karna hota hai, toh use document request kehte hain.

Yahan browser ne request isliye bheji thi kyunki use webpage open karna tha. Redirect milne par bhi woh wahi kaam continue karta hai.

# Fetch request kya hoti hai?

Jab tum JavaScript se background mein data mangwate ho, toh use Fetch/XHR request kehte hain.

Yahan JavaScript ka purpose webpage open karna nahi tha. Uska purpose response retrieve karna tha.

Isliye redirect follow hone ke baad bhi response JavaScript ko milta hai, browser ka current page change nahi hota.

Assuming CORS aur baaki request conditions valid hain.

- Document Request: Browser kisi webpage ko load karne ke liye request karta hai.
- Fetch/XHR Request: JavaScript background mein data retrieve karne ke liye request karti hai.


Golden Rule:
- Document request → Redirect → Document navigation continue hogi.
- Fetch request → Redirect → Background fetch continue hoga.
