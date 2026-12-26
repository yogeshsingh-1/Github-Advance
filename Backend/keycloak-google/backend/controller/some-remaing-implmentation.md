# CIBA (Client-Initiated Backchannel Authentication)

ek authentication flow hai, jisme application user ko login page par redirect kiye bina authentication initiate karti hai.

User kisi separate device ya authentication channel par apni identity verify karta hai.

# Situation 1: Normal Login

User laptop par ERP365 open karta hai, Login button dabata hai, Keycloak par redirect hota hai aur password enter karta hai.

Authorization Code Flow + PKCE sufficient hai.

# Situation 2: CIBA Login

User laptop par sirf username enter karta hai. Uske registered mobile par authentication request aati hai. Mobile par identity verify karte hi laptop par login complete ho jata hai.

CIBA is situation mein useful ho sakta hai.

- CIBA ki zarurat kyu padi?
Normal authentication mein application user ko authentication server par redirect karti hai.

CIBA mein application authentication server se directly kehti hai ki is particular user ko authenticate karo. User authentication kisi separate channel par complete karta hai.

Isse Decoupled Authentication kehte hain.
