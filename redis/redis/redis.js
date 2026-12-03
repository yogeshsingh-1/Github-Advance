import { createClient } from "redis";
const client = await createClient().connect();
console.log(`Client connected succesfully`);
console.log("Db Size", await client.dbSize());

client.getJson = async function (key) {
  const result = await this.get(key);
  return JSON.parse(result);
};

client.setJson = async function (key, value) {
  return this.set(key, JSON.stringify(value));
};
await client.flushAll();

export default client;
