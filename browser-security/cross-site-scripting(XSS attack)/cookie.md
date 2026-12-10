# Before learn about samesite  we learn somethin new Top level naviation and some kind of request headers like referer, sec-fetch-site(same-origin,croos-origin)

# What is SameSite?  h     g

default -> lax (chrome and ede)
Firefox -> none
The SameSite attribute is a setting on cookies that tells browsers when to include cookies in cross-site request.
It was introduce to help protect web application from Croos-Site Request Forery(CSRF) attacks.

# Why It matters?

Becuase automatically used to attack cookies to requests -- event those initiate websites(like form submission or image loads).

This behaviours was exploited by SameSite gives developers control over when cookies should or should not be sent.


# SameSite Values

1. SameSite = Strict

- Cookie is only send if the request is same site(Same oriin).
- Completely blocks cookies in all cross-site request- event get link clicks.
- Maximum protection ,  but can break user flow like OAuth redirects or email confirmation links.

2. SameSite = Lax

- Cookie are send:
    - On same-site request.
    - On Top-level cross-site get navigation(like link clicks).

- Cookies are not sent on Cross-Site POST,PUT or DELETE.
- This is default behaviour in modern browser.

3. SameSite = None

- Cookies are sent on all request, includin cross site POST, PUT,etc.
- Requires:
    - SameSite= None
    - Secure = flag  (must be https )
- This is the only value that does not protect against CSRF.



# Note 

SameSite=Lax: Ismein cookies same-site aur cross-site dono requests mein send ki ja sakti hain.

- Same-Site: Sabhi HTTP methods (GET, POST, PUT, PATCH, DELETE) mein cookies send ki ja sakti hain.
- Cross-Site: Cookies sirf tab send ki jaati hain jab request Top-Level Navigation ho aur HTTP method safe ho, jaise GET. Referer header se koi farak nahi padta.
Cross-site mein fetch(), AJAX, <img>, <iframe> aur <script> ke through GET request karne par bhi cookie send nahi hoti, kyunki ye Top-Level Navigation nahi hain.

Note: Cookie send hone ke liye Domain, Path, Secure aur credentials ke rules bhi satisfy hone chahiye. 

Top-Level Navigation kya hai?
Jab browser ka main webpage ek URL se doosre URL par navigate karta hai, toh use Top-Level Navigation kehte hain.