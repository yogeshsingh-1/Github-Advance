import React, { useEffect, useState } from "react";
import axios from "axios";
// import { GoogleLogin } from "@react-oauth/google";
const Dashboard = () => {
  const url = "http://localhost:4000";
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
    // const { data } = await axios.get(`${url}/keycloak`, {
    //   withCredentials: true,
    // });
    // if (data) {
    //   window.location.href = data.redirectTo;
    // }
  }

  async function handleLogoutToKeycloak() {
    // window.location.href = `${url}/logout`;
    try {
      const { data } = await axios.post(
        `${url}/logout`,
        {},
        { withCredentials: true },
      );
      console.log(data);
      if (data) {
        window.location.href = data.redirectTo;
      }
    } catch (error) {
      console.log("status", error.response?.status);
      if (error.response?.status === 401) {
        setUser(null);
      }
      console.log(error.response?.data);
      console.log(error.message);
    }
  }

  async function handleLogoutFromMygstcafe() {
    // window.location.href ="https://postgrestest.mygstcafe.com/Product/Dashboard/Logout";
    const url = "https://avinyadevapi.mygstcafe.com/auth/logout";
    const { data } = await axios.delete(url, { withCredentials: true });
    console.log(data);
  }
  // const handleSuccess = async ({ credential }) => {
  //   console.log(credential);
  //   const { data } = await axios.post(
  //     `${url}/auth/google`,
  //     { credential },
  //     { withCredentials: true },
  //   );

  //   console.log(data);
  // };
  return (
    <>
      <div className="flex w-full h-14 bg-zinc-400 items-center pl-20 pr-15 justify-between ">
        <div className="font-semibold text-2xl">Dashboard</div>
        <div className="flex gap-4 items-center">
          <div className="font-semibold">{user?.name?.toUpperCase()}</div>
          <button
            onClick={handleLogoutFromMygstcafe}
            className="rounded-sm px-4 py-1 bg-red-700 text-white cursor-pointer text-sm font-semibold"
          >
            Logout from mygstcafe
          </button>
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
      <div className="">
        {/* <GoogleLogin
          onSuccess={(credentialResponse) => {
            console.log(credentialResponse);
          }}
          onError={() => {
            console.log("Login Failed");
          }}
        /> */}
        {/* <GoogleLogin
          useOneTap
          use_fedcm_for_prompt={true}
          use_fedcm_for_button={false}
          onSuccess={handleSuccess}
          onError={() => console.log("Login failed")}
        /> */}
      </div>
    </>
  );
};

export default Dashboard;
