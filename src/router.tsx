import { createBrowserRouter } from "react-router-dom";
import { RootLayout } from "./RootLayout";
import { LandingPage } from "./pages/LandingPage";
import { RoomPage } from "./pages/RoomPage";

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: "/", element: <LandingPage /> },
      { path: "/room/:roomId", element: <RoomPage /> },
    ],
  },
]);
