import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { BrowserRouter } from "react-router-dom";

createRoot(document.getElementById("root")).render(
  <GoogleOAuthProvider clientId="640249440952-svt79p7s7d6c5oon3aaab5dtsroakfie.apps.googleusercontent.com">
    {/* <BrowserRouter>
      <App />
    </BrowserRouter> */}
    <App />
  </GoogleOAuthProvider>,
);
