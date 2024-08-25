// import "./App.css";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Login from "./components/Users/Login";
import VerifyOtp from "./components/Users/VerifyOtp";
import Register from "./components/Users/Register";
import Payment from "./components/Users/Payment";
import Home from "./components/Users/Home";
import Driver from "./components/Drivers/Driver";
import DriverLogin from "./components/Drivers/DriverLogin";
import DriverHome from "./components/Drivers/DriverHome";
import HistoryPage from "./components/Users/historypage";
import DriverHistoryPage from "./components/Drivers/DriverHistory";
import ErrorBoundary from "antd/es/alert/ErrorBoundary";
import AdminLogin from "./components/Admins/AdminLogin";
import AdminSignup from "./components/Admins/AdminSignup";
import Dashboard from "./components/Admins/Dashboard";

function App() {
  return (
    <>
      <ErrorBoundary>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/verifyOTP" element={<VerifyOtp />} />
            <Route path="/register" element={<Register />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/home" element={<Home />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/driver/history" element={<DriverHistoryPage />} />
            <Route path="/driver/signup" element={<Driver />} />
            <Route path="/driver" element={<DriverLogin />} />
            <Route path="/driver/home" element={<DriverHome />} />
            <Route path="/admin" element={<AdminLogin />} />
            {/* <Route path="/admin/signup" element={<AdminSignup />} /> */}
            <Route path="/admin/dashboard" element={<Dashboard />} />
          </Routes>
        </BrowserRouter>
      </ErrorBoundary>
    </>
  );
}

export default App;
