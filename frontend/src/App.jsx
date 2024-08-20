// import "./App.css";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Login from "./components/Login";
import VerifyOtp from "./components/VerifyOtp";
import Register from "./components/Register";
import Payment from "./components/Payment";
import Home from "./components/Home";
import Driver from "./components/Driver";
import DriverLogin from "./components/DriverLogin";
import DriverHome from "./components/DriverHome";
import HistoryPage from "./components/historypage";
import DriverHistoryPage from "./components/DriverHistory";

function App() {
  return (
    <>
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
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
