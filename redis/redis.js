import { createClient } from "redis";
const client = await createClient({
    url: 'redis://127.0.0.1:6379'
})
    .on("error", (err) => console.log("Redis Client Error", err))
    .connect();

console.log("Redis connected successfully");

const user = {
    name: 'Yoasol', email: 'Yoasol@microsoft.in',
    martialStatus: 'Unmarried'
}
await client.set('name', JSON.stringify(user), {
    expiration: 4000
})
await client.quit();