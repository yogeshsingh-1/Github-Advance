import React from "react";
import axios from "axios";
const Dashboard = () => {
  const url = import.meta.env.VITE_URL;
  async function handleLoginToKeycloak() {
    // let result = await fetch(`${url}/keycloak`, {
    //   method: "GET",
    //   credentials: "include",
    // });
    // result = await result.json();
    const { data } = await axios.get(`${url}/keycloak`, {
      withCredentials: true,
    });
    console.log(data);
    console.log(data.redirect_uri);
    if (data?.redirect_uri) {
      window.location.href = data.redirect_uri;
    }
  }
  return (
    <div className="flex w-full h-14 bg-zinc-400 items-center px-20 justify-between">
      <div className="">Dashboard</div>
      <div>
        <button
          onClick={handleLoginToKeycloak}
          className="rounded-sm px-5 py-1 bg-gray-700 text-white cursor-pointer"
        >
          Login
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
