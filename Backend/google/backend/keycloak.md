<!-- http://localhost:8080/realms/myrealm/.well-known/openid-configuration -->

#

# access_token

Protected resource access karne ka token

# expires_in

Access Token ki remaining validity, seconds mein

# refresh_token

Naya Access Token obtain karne ke liye

# refresh_expires_in

Refresh Token ki reported remaining validity

# id_token

User authentication aur identity claims

# session_state

Keycloak session identifier

# scope

Granted scopes

{
"access_token": "eyJ...",
"expires_in": 300,
"refresh_expires_in": 1800,
"refresh_token": "eyJ...",
"token_type": "Bearer",
"id_token": "eyJ...",
"session_state": "bb15c337-25ba-471b-b023-145cfd4b8ee3",
"scope": "openid email profile"
}

# Session ID kaise obtain karein?

openid-client se validated ID Token ke claims access karo:

# tokens.claims() method given following data

{
exp: 1797859886,
iat: 1797859586,
auth_time: 1797859586,
jti: 'a828b1e2-8344-6533-077e-a4c9a8da9b45',
iss: 'http://localhost:8080/realms/myrealm',
aud: 'yogesh',
sub: 'e24a6145-7ed9-4159-b7df-c7155b7f0772',
typ: 'ID',
azp: 'yogesh',
nonce: '685fe929-1139-4561-a39d-0ca8e29dfb59',
sid: '7ujY3jSbCvVNJDHI58RN4Teb',
at_hash: 'xs4tpA5vudJh-H2_MhGVBw',
acr: '1',
email_verified: false,
name: 'demo demo',
preferred_username: 'demo',
given_name: 'demo',
family_name: 'demo',
email: 'demo@gmail.com'
}
