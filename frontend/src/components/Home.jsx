import { message, Spin } from "antd";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import img from "../assets/loc.png";
import img1 from "../assets/loc1.svg";
import img2 from "../assets/loc3.svg";
import img3 from "../assets/loc2.svg";
import { FaSearch, FaStar } from "react-icons/fa";
import { IoPerson } from "react-icons/io5";
import drive from "../assets/drive.svg";
import { BsPersonCircle } from "react-icons/bs";
import cancel from "../assets/cancel.svg";
import call from "../assets/call.svg";
import message_img from "../assets/message.svg";
const dummyData = [
  {
    id: 1,
    name: "LHC GB",
    distance: "1.2km",
    address: "2972 Westheimer Rd. Santa Ana, Illinois 85486",
  },
  {
    id: 2,
    name: "SAC",
    distance: "1.1km",
    address: "2972 Westheimer Rd. Santa Ana, Illinois 85486",
  },
];

function Home() {
  const navigate = useNavigate();
  const handleLogOut = () => {
    localStorage.removeItem("token");
    message.success("Log Out Successfully!");
    navigate("/");
  };

  const [Charges, setCharges] = useState(10);
  const [full, setFull] = useState(false);
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [filteredData, setFilteredData] = useState([]);
  const [searchType, setSearchType] = useState("");

  const handleSearch = (e, type) => {
    const value = e.target.value;
    setSearchType(type);
    if (type === "pickup") {
      setPickup(value);
    } else {
      setDropoff(value);
    }

    if (value.length > 0) {
      const results = dummyData.filter((item) =>
        item.name.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredData(results);
    } else {
      setFilteredData([]);
    }
  };

  const handleSelectAddress = (item) => {
    if (searchType === "pickup") {
      setPickup(item.name);
    } else {
      setDropoff(item.name);
    }
    setFilteredData([]);
  };
  const [loader, setLoader] = useState(false);
  const [driver, setDriver] = useState(true);
  return (
    <div className="flex flex-col items-center h-lvh w-full">
      <button onClick={handleLogOut} className="bg-black text-white p-2">
        LogOut
      </button>
      {!full && (
        <div className="h-3/5 flex flex-col items-center w-full">Map</div>
      )}
      {!loader ? (
        <>
          <div
            className={
              full
                ? "h-full border-4 w-full rounded-t-lg flex flex-col p-3"
                : "h-2/5 border-4 w-full rounded-t-lg flex flex-col p-3"
            }
          >
            <div
              className={
                full ? "flex w-full h-1/6 mt-5" : "flex w-full h-1/2 mt-5"
              }
            >
              <div className="w-1/6 flex flex-col items-center">
                <img src={img} alt="" />
                <img src={img2} className="h-20" alt="" />
                <img src={img1} alt="" />
              </div>
              <div className="flex flex-col w-5/6 gap-1">
                <label className="font-thin text-sm"> PICK-UP</label>
                <input
                  type="text"
                  name="loc"
                  onClick={() => {
                    setFull(true);
                  }}
                  value={pickup}
                  onChange={(e) => handleSearch(e, "pickup")}
                  placeholder="My Current Location"
                  className="border-b-2 h-10 text-lg w-5/6"
                />
                <img
                  src={img3}
                  alt=""
                  onClick={() => setPickup("Current Location")}
                  className=" absolute right-8 mt-8"
                />
                <label className="font-thin text-sm"> Drop-OFF</label>
                <input
                  type="text"
                  name="dest"
                  placeholder="Destination"
                  value={dropoff}
                  onClick={() => {
                    setFull(true);
                  }}
                  onChange={(e) => handleSearch(e, "dropoff")}
                  className={"border-b-2 h-10 text-lg w-5/6"}
                />
                <FaSearch
                  src={img3}
                  color="red"
                  onClick={() => {
                    dropoff === pickup
                      ? message.warning("Drop-Off and Pick-Up can't be same")
                      : setFull(false);
                  }}
                  alt=""
                  size={20}
                  className=" absolute right-8 mt-24"
                />
              </div>
            </div>
            {full && (
              <div className="flex flex-col w-full p-2 items-start gap-2">
                <div
                  className="flex w-full p-2 items-start gap-2"
                  onClick={() => setPickup("Current Location")}
                >
                  <img src={img3} className="mt-1" alt="" />
                  <div className="flex flex-col justify-start">
                    <span>Use Current Location</span>
                    <span className="text-sm font-thin">
                      2972 Westheimer Rd. Santa Ana, Illinois 85486
                    </span>
                  </div>
                </div>
                {filteredData.map((item) => (
                  <div
                    key={item.id}
                    className="flex w-full p-2 items-start gap-2 cursor-pointer"
                    onClick={() => handleSelectAddress(item)}
                  >
                    <img src={img3} className="mt-1" alt="" />
                    <div className="flex flex-col justify-start">
                      <span>{item.name}</span>
                      <span className="text-sm font-thin">{item.address}</span>
                      <span className="text-sm font-thin">{item.distance}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {!full && (
              <>
                <div className="flex justify-between">
                  <div className="flex flex-col">
                    {/* <span className="ml-6 font-thin">No. of peoples</span>
                <div className=" flex items-center gap-2 ">
                  <IoPerson color="grey" />
                  <select
                    onChange={(e) => setCharges(e.target.value * 10)}
                    className="w-20 border-2 h-10"
                  >
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                  </select>
                </div> */}
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-xl">Total Charges</span>
                    <span className="text-xl text-gray-500">
                      {Charges} Rs/-
                    </span>
                  </div>
                </div>
                <div
                  className="w-5/6 bg-purple-600 text-white text-center text-xl p-4 m-auto rounded-md"
                  onClick={() => setLoader(true)}
                >
                  Book A Ride
                </div>
              </>
            )}
          </div>
        </>
      ) : (
        <>
          {driver ? (
            <>
              <div
                className={
                  "h-2/5 border-4 w-full rounded-t-lg flex flex-col  p-6 "
                }
              >
                <div className="h-1/3 flex items-center justify-between">
                  <div className="flex flex-col items-center">
                    {" "}
                    <span className="text-gray-500">Distance</span>
                    <span>1.1km</span>
                  </div>
                  <div className="flex flex-col items-center">
                    {" "}
                    <span className="text-gray-500">Total Charge</span>
                    <span>Rs. 10</span>
                  </div>
                  <div className="flex flex-col items-center">
                    {" "}
                    <span className="text-gray-500">Arrival</span>
                    <span>in 2 min</span>
                  </div>
                </div>
                <div className="h-1/3 flex items-center justify-between mb-2  border-t-2 ">
                  <div className="flex items-center gap-2">
                    <BsPersonCircle size={60} />
                    <div className="flex flex-col gap-1">
                      <span className="text-lg">Driver</span>
                      <span className="text-xs text-gray-500">Uk-134678</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaStar color="gold" />
                    <span className="text-xs">4.8</span>
                  </div>
                </div>
                <div className="h-1/3 flex items-center justify-between px-5">
                  <div className="flex flex-col items-center">
                    <img src={cancel} alt="" />
                    <span>Cancel ride</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <img src={message_img} alt="" />
                    <span>Message</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <img src={call} alt="" />
                    <span>Call</span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div
                className={
                  "h-3/5 border-4 w-full rounded-t-lg flex flex-col p-3 pt-6"
                }
              >
                <div className="flex justify-between gap-3">
                  <div className="flex flex-col w-5/6 gap-2">
                    <h1 className="text-2xl font-bold">
                      Searching nearby Driver
                    </h1>
                    <p className="text-sm text-gray-500">
                      Hold on lets search for available driver near your
                      location
                    </p>
                  </div>
                  <div className=" w-1/6 flex items-center">
                    <img src={drive} alt="" />
                  </div>
                </div>
                {loader && <Spin className="m-auto" size="large" />}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default Home;
