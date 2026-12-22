import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useGoogleLogin } from "@react-oauth/google";
function App() {
  const [count, setCount] = useState(0);
  const handleGoogleLogin = async ({ credential }) => {
    // debugger;
    try {
      if (!credential) {
        throw new Error("Google credential not found");
      }

      const response = await fetch("http://localhost:4000/auth/google", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ credential }),
      });

      if (!response.ok) {
        throw new Error("Authentication failed");
      }

      const data = await response.json();
      console.log("Login Successful", data);
    } catch (error) {
      console.error(error.message);
    }
  };
  const login = useGoogleLogin({
    onSuccess: (response) => {
      console.log(response);
    },
    onError: (error) => {
      console.log(error);
    },
    prompt: "consent",
    flow: "auth-code",
  });
  return (
    <>
      <div>Login with Google</div>
      <GoogleLogin
        onSuccess={handleGoogleLogin}
        onError={() => {
          console.log("Login Failed");
        }}
        useOneTap
        prompt="consent"
        size="large"
        flow="auth-code"
        // logo_alignment="center"
      />
      <button onClick={() => login()}>Login with Google</button>
    </>
  );
}

export default App;
