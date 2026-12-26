import * as client from "openid-client";

async function protectedResourceMiddleware(req, res, next) {
  let protectedResourceResponse = await client.fetchProtectedResource(
    config,
    tokens.access_token,
    new URL("https://rs.example.com/api"),
    "GET",
  );

  console.log(
    "Protected Resource Response",
    await protectedResourceResponse.json(),
  );

  return next();
}
export default protectedResourceMiddleware;
