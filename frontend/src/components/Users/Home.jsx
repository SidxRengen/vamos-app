import { message, Spin } from "antd";
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import img from "../../assets/loc.png";
import img1 from "../../assets/loc1.svg";
import img2 from "../../assets/loc3.svg";
import img3 from "../../assets/loc2.svg";
import { FaSearch, FaStar } from "react-icons/fa";
import { IoPerson } from "react-icons/io5";
import drive from "../../assets/drive.svg";
import { BsPersonCircle } from "react-icons/bs";
import cancel from "../../assets/cancel.svg";
import call from "../../assets/call.svg";
import message_img from "../../assets/message.svg";
import axios from "axios";
import io from "socket.io-client";
import logo from "../../assets/logo.svg";
import Map from "./Map";
import MapData from "../MapData";
import HamburgerMenu from "../Hamburger";
import { RiCustomerService2Fill } from "react-icons/ri";

// const dummyData = [
//   {
//     id: 1,
//     loc: 74,
//     name: "Cautley mess/Student club",
//     distance: "1.2km",
//     lat: 29.871713700618,
//     long: 77.89487572,
//   },
// ];

function Home() {
  const [loader, setLoader] = useState(false);
  const [driver, setDriver] = useState(false);
  const [ride_details, setRide_details] = useState({
    id: "",
    driver_details: {},
    otp: "",
    charges: "",
    dis: "",
    arrival: "",
  });
  const [Charges, setCharges] = useState(9);
  const [full, setFull] = useState(false);
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [filteredData, setFilteredData] = useState([]);
  const [searchType, setSearchType] = useState("");
  const navigate = useNavigate();

  const socket = useRef(null);
  const handleLogOut = () => {
    localStorage.removeItem("token");
    message.success("Log Out Successfully!");
    navigate("/");
  };
  const [ride_complete, setRide_complete] = useState(false);
  // useEffect(() => {
  //   localStorage.setItem("pickup", pickup);
  //   localStorage.setItem("dropoff", dropoff);
  //   localStorage.setItem("filteredData", JSON.stringify(filteredData));
  //   localStorage.setItem("rideDetails", JSON.stringify(ride_details));
  //   localStorage.setItem("driver", driver);
  //   localStorage.setItem("full", full);
  // }, [pickup, dropoff, filteredData, ride_details, driver])
  const [taxi_location, setTaxi_location] = useState(null);
  const [hisRide, setHisRide] = useState({});
  useEffect(() => {
    socket.current = io(`${import.meta.env.VITE_API_URL}`, {
      path: "/driver/socket.io",
      transports: ["websocket", "polling"],
      withCredentials: true,
    });
    socket.current.on("history", async (rides) => {
      // setHistory(rides);
      //console.log(rides);
      const ride = await rides?.filter((item) => {
        return item?.pend_id === ride_details?.id;
      });
      setHisRide(ride[0]);
      //console.log(ride);
      if (ride.length !== 0 && !ride_complete) {
        setRide_complete(true);
      }
    });
    // In your socket.io taxi_location handler:
    socket.current.on("taxi_location", async (rides) => {
      if (driver) {
        const ride = await rides?.find((item) => {
          return item?.ERickId === ride_details?.driver_details._id;
        });

        // Validate and format the location
        if (ride?.lat && ride?.long) {
          console.log("YES", ride);
          setTaxi_location([Number(ride.lat), Number(ride.long)]);
        } else {
          setTaxi_location(null);
        }
      }
    });
    // const storedPickup = localStorage.getItem("pickup")
    // const storedDropoff = localStorage.getItem("dropoff");
    // const storedFilteredData = localStorage.getItem("filteredData")
    // const storedRideDetails = localStorage.getItem("rideDetails");
    // const storedDriver = localStorage.getItem("driver");
    // const storedFull = localStorage.getItem("full");

    // if (storedPickup) setPickup(storedPickup);
    // if (storedDropoff) setDropoff(storedDropoff);
    // if (storedFilteredData) setFilteredData(JSON.parse(storedFilteredData));
    // if (storedRideDetails) setRide_details(JSON.parse(storedRideDetails));
    // if (storedDriver) setDriver(storedDriver);
    // if (storedFull) setFull(storedFull);
    return () => {
      socket.current.off("history"); // Detach the listener
      socket.current.off("taxi_location"); // Detach the listener
      socket.current.disconnect(); // Disconnect the socket
    };
  }, [ride_details]);

  const handleSearch = (e, type) => {
    const value = e.target.value;
    setSearchType(type);
    if (type === "pickup") {
      setPickup(value);
    } else {
      setDropoff(value);
    }

    if (value.length > 0) {
      const results = MapData.filter((item) =>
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

  const handleBookRide = async () => {
    if (dropoff === pickup) {
      message.warning("Drop-Off and Pick-Up can't be same");
      return;
    }
    setLoader(true);
    const selectedPickup = MapData.find((item) => item.name === pickup);
    const selectedDropoff = MapData.find((item) => item.name === dropoff);

    if (!selectedPickup || !selectedDropoff) {
      message.error("Please select valid pickup and dropoff locations");
      setLoader(false);
      return;
    }
    const data = {
      from: selectedPickup.loc,
      to: selectedDropoff.loc,
      userId: localStorage.getItem("id"),
    };

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/path/pending`,
        data
      );
      if (response.status === 300) {
        message.success(response.data);
        return;
      }
      if (response) {
        setRide_details({
          id: response?.data?._id,
          driver_details: response?.data?.driver_details,
          otp: response?.data?.otp,
          charges: response?.data?.charge,
          dis: response?.data?.distance,
          arrival: response?.data?.arrival,
        });
        message.success("Ride booked successfully!");
        setDriver(true);
      } else {
        message.error("Failed to book ride");
      }
    } catch (error) {
      setDriver(false);
      setLoader(false);
      console.error("Error:", error);
      message.info("no taxi available now");
    }
    //  finally {
    //   setLoader(false)
    // }
  };
  const [locLoading, setLocLoading] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [closestNode, setClosestNode] = useState(null);
  const haversineDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in kilometers
  };
  const getClosestNode = (currentLocation, nodes) => {
    let closestNode = null;
    let minDistance = Infinity;

    nodes.forEach((node) => {
      const distance = haversineDistance(
        currentLocation.lat,
        currentLocation.long,
        node.lat,
        node.long
      );

      if (distance < minDistance) {
        minDistance = distance;
        closestNode = node;
      }
    });

    return closestNode;
  };
  const fetchLocation = () => {
    setPickup("fetching...");
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const location = { lat: latitude, long: longitude };
          setCurrentLocation(location);
          const closest = getClosestNode(location, MapData);
          setClosestNode(closest);
          setPickup(closest?.name);
        },
        (error) => {
          console.error("Error getting location", error);
        }
      );
    } else {
      console.error("Geolocation is not supported by this browser.");
    }
  };
  const handlePayment = () => {
    fetch(`${import.meta.env.VITE_API_URL}/payment/createOrder`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: { history_id: hisRide?._id },
    })
      .then((response) => response.json())
      .then((data) => {
        const options = {
          key: "YOUR_RAZORPAY_KEY_ID",
          amount: data.amount,
          currency: data.currency,
          name: "Vamos",
          order_id: data.id,
          handler: function (response) {
            fetch(`${import.meta.env.VITE_API_URL}/payment/verifyPayment`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                orderId: data.id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              }),
            });
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      });
  };

  return (
    <div className="flex flex-col items-center h-lvh w-full pb-4">
      <HamburgerMenu handleLogOut={handleLogOut} />
      {ride_complete ? (
        <div className="flex flex-col w-full h-full items-center pt-40 gap-10">
          <img src={logo} alt="" className="m-5 mt-10 w-[150px] " />
          <div className="w-5/6 flex flex-col  bg-blue-600 p-3 rounded-lg">
            <div>
              <span className="text-white text-lg">Ride Complete</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-200 ">Driver :</span>
              <span className="text-white">
                {ride_details?.driver_details?.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-200 ">Fare :</span>
              <span className="text-white">Rs. {ride_details?.charges}</span>
            </div>
          </div>
          <div className="flex flex-col gap-5">
            <div
              onClick={() => {
                setRide_complete(false);
                setLoader(false);
                setRide_details({
                  id: "",
                  driver_details: {},
                  otp: "",
                  charges: "",
                  dis: "",
                  arrival: "",
                });
                setDropoff("");
                setPickup("");
                setDriver(false);
              }}
              className="bg-purple-500 text-white text-center p-4 rounded-md"
            >
              Home
            </div>
            {/* <div
              onClick={handlePayment}
              className=" border-purple-500 text-purple-500 border-2 text-center p-2 rounded-md"
            >
              Pay Now
            </div> */}
          </div>
        </div>
      ) : (
        <>
          {/* <button onClick={handleLogOut} className="bg-black text-white p-2">
            LogOut
          </button> */}
          {!full && (
            <div className="h-3/5 flex flex-col items-center w-full">
              <Map
                dropoff={dropoff}
                pickup={pickup}
                driver={driver}
                taxi_location={taxi_location}
              />
            </div>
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
                    {locLoading ? (
                      <>
                        <Spin className=" absolute right-8 mt-8" />
                      </>
                    ) : (
                      <>
                        <img
                          src={img3}
                          alt=""
                          onClick={fetchLocation}
                          className=" absolute right-8 mt-8"
                        />
                      </>
                    )}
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
                        setFull(!full);
                      }}
                      alt=""
                      size={20}
                      className=" absolute right-8 mt-24"
                    />
                  </div>
                </div>
                {full && (
                  <div className="flex flex-col w-full p-2 items-start gap-2">
                    {locLoading ? (
                      <>
                        <Spin className="flex w-full p-2 items-start gap-2" />
                      </>
                    ) : (
                      <>
                        <div className="flex w-full p-2 items-start gap-2">
                          <img
                            onClick={fetchLocation}
                            src={img3}
                            className="mt-1"
                            alt=""
                          />
                          <div className="flex flex-col justify-start">
                            <span>Use Current Location</span>
                            {closestNode ? (
                              <>
                                <span className="text-sm font-thin">
                                  {closestNode?.name}
                                </span>
                              </>
                            ) : (
                              <></>
                            )}
                          </div>
                        </div>
                      </>
                    )}
                    {filteredData.map((item) => (
                      <div
                        key={item.id}
                        className="flex w-full p-2 items-start gap-2 cursor-pointer"
                        onClick={() => handleSelectAddress(item)}
                      >
                        <img src={img3} className="mt-1" alt="" />
                        <div className="flex flex-col justify-start">
                          <span>{item.name}</span>
                          {/* <span className="text-sm font-thin">{item.name}</span> */}
                          <span className="text-sm font-thin">
                            {item.distance}
                          </span>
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
                      onClick={handleBookRide}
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
                        <span>
                          {ride_details?.dis
                            ? parseFloat(ride_details.dis).toFixed(2)
                            : "N/A"}{" "}
                          km
                        </span>
                      </div>
                      <div className="flex flex-col items-center">
                        {" "}
                        <span className="text-gray-500">Total Charge</span>
                        <span>{ride_details?.charges} Rs/-</span>
                      </div>
                      <div className="flex flex-col items-center">
                        {" "}
                        <span className="text-gray-500">Arrival</span>
                        <span>
                          {" "}
                          {ride_details?.arrival
                            ? parseFloat(ride_details?.arrival).toFixed(2)
                            : "N/A"}{" "}
                          minutes
                        </span>
                      </div>
                    </div>
                    <div className="h-1/3 flex items-center justify-between mb-2  border-t-2 ">
                      <div className="flex items-center gap-2">
                        <BsPersonCircle size={60} />
                        <div className="flex flex-col gap-1">
                          <span className="text-lg">
                            Driver: {ride_details?.driver_details?.name}
                          </span>
                          <span className="text-xs text-gray-500">
                            Uk-
                            {
                              ride_details?.driver_details
                                ?.vehicleRegistrationNumber
                            }
                          </span>
                          {/* <span className="text-xs text-white bg-black p-1 text-center rounded-md">
                            OTP : {ride_details?.otp}
                          </span> */}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <FaStar color="gold" />
                        <span className="text-xs">
                          {ride_details?.driver_details?.rating}
                        </span>
                      </div>
                    </div>
                    <div className="h-1/3 flex items-center justify-around px-5">
                      {/* <div className="flex flex-col items-center">
                        <img src={cancel} alt="" />
                        <span>Cancel ride</span>
                      </div> */}
                      <div className="flex flex-col items-center">
                        <a
                          href={`tel:${ride_details?.driver_details?.phoneNumber}`}
                        >
                          <img src={call} alt="" />
                        </a>
                        <span>Call</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <a href={`tel:+91 78490 74804`}>
                          <RiCustomerService2Fill
                            size={35}
                            className="bg-red-300 h-16 w-16 p-3 rounded-full"
                          />
                        </a>
                        <span>Help</span>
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
        </>
      )}
    </div>
  );
}

export default Home;
