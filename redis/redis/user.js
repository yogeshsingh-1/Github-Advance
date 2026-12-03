import client from "./redis.js";

const user = {
  name: "Yogesh Singh",
  age: 27,
  email: "yogeshs368@gmail.com",
};
// const result = await client.setJson("user", user);

// if (result == "OK") console.log("Key created Succesfully.");
// else console.log("Something is Problem.");
const result = await client.getJson("user");
console.log("JSON rsponse : ", result);
client.incrBy("user", 2);
await client.quit();
