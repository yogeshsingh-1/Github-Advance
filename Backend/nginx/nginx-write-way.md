# nginx mai multiple context block hote hai - like events,http.

# aur unke andar likhi configuration instructions ko Directives kehte hain.

# see our worker process

ps aux | grep nginx

# worker_processes auto;

Ye define karta hai ki Nginx kitne worker processes create karega.

auto ka matlab hai ki Nginx available CPU cores ke according automatically worker processes configure karega.

Example: Agar tumhare system mein 4 available CPU cores hain:

Generally auto better hai.

# events { } context

events {
worker_connections 1024;
}

events ek context (block) hai, jiske andar Nginx ke connection handling se related configurations define hoti hain.

Ye HTTP-specific configuration nahi hai. Ye Nginx ke overall connection handling mechanism ko configure karta hai.

worker_connections 1024;
Ek worker process maximum kitne simultaneous connections handle kar sakta hai, ye define karta hai.

# http{} context ke server block mai

Nginx ke server block ke andar **types** directive dena mandatory nahi hai. Lekin static files serve karne ke liye MIME types configure karna recommended hai.

mime type hum server or http block ke andar direct define kar skte hai.
or include mime.types; use karo. Nginx ne pehle se mappings bana rakhi hain, dobara poori dictionary likhne ki zarurat nahi hai.

http{
include /etc/nginx/mime.types;
}

OR
html{
types {
text/html html;
text/css css;
application/javascript js;
application/json json;
image/png png;
image/jpeg jpg jpeg;
}  
}

# sever block ke andar ek **autoindex** directive hota hai

jiski 2 value hoti hai : on/off  
default value is off
ye folder wise files/images ko list kar deta hai.

server{
    autoindex on;
}

# location directive ek block hai.

ye hme server directive ke andar hota hai.

http{
server{
location{

        }
    }

}
