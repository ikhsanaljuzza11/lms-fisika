import React from "react";
import ReactDOM from "react-dom/client";
import ProtectedApp from "./components/ProtectedApp";
import { AuthProvider } from "./context/AuthProvider";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <ProtectedApp />
    </AuthProvider>
  </React.StrictMode>
);