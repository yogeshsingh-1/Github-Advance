import React from "react";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  const url = import.meta.env.VITE_URL;
  async function handleLoginToKeycloak() {
    // let result = await fetch(`${url}/keycloak`, {
    //   method: "GET",
    //   credentials: "include",
    // });
    // result = await result.json();
    // console.log(result.redirect_uri);
    // if (result?.redirect_uri) {
    //   window.location.href = result.redirect_uri;
    // }
    window.location.href = `${url}/keycloak`;
  }
  return (
    <div className="flex w-full h-14 bg-zinc-400 items-center px-20 justify-between">
      <div className="">HomePage</div>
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

export default Login;
