import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Dashboard from "./componnents/Dashboard";
import Login from "./componnents/Login";
const router = createBrowserRouter([
  {
    path: "/",
    element: <Dashboard />,
  },
  {
    path: "/login",
    element: <Login />,
  },
]);
const App = () => {
  return <RouterProvider router={router} />;
};
export default App;
