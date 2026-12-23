import React, { useEffect, useState } from "react";
import axios from "axios";
const Dashboard = () => {
  const url = import.meta.env.VITE_URL;
  const [user, setUser] = useState(null);
  async function userSession() {
    try {
      const { data } = await axios.get(`${url}/home`, {
        withCredentials: true,
      });
      console.log(data);
      setUser(data);
    } catch (error) {
      setUser(null);
    }
  }
  useEffect(() => {
    userSession();
  }, []);
  async function handleLoginToKeycloak() {
    window.location.href = `${url}/keycloak`;
  }
  async function handleLogoutToKeycloak() {
    window.location.href = `${url}/logout`;
  }
  return (
    <div className="flex w-full h-14 bg-zinc-400 items-center pl-20 pr-15 justify-between ">
      <div className="font-semibold text-2xl">Dashboard</div>
      <div className="flex gap-4 items-center">
        <div className="font-semibold">{user?.name.toUpperCase()}</div>
        {user ? (
          <button
            onClick={handleLogoutToKeycloak}
            className="rounded-sm px-4 py-1 bg-red-700 text-white cursor-pointer text-sm font-semibold"
          >
            Logout
          </button>
        ) : (
          <button
            onClick={handleLoginToKeycloak}
            className="rounded-sm px-5 py-1 bg-gray-700 text-white cursor-pointer text-sm font-semibold"
          >
            Login
          </button>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
