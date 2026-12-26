import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Dashboard from "./componnents/Dashboard";
import Login from "./componnents/Login";
import CibaLogin from "./componnents/CIBALogin";
const router = createBrowserRouter([
  {
    path: "/",
    element: <Dashboard />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/ciba",
    element: <CibaLogin />,
  },
]);
const App = () => {
  return <RouterProvider router={router} />;
};
export default App;
