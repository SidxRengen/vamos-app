import { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import { useNavigate } from "react-router-dom";
import { message, Spin } from "antd";
import { Switch } from "antd";
import axios from "axios";
import { IoPerson } from "react-icons/io5";
import { MdDone } from "react-icons/md";
import DriverHamburgerMenu from "./DriverHamburger";
import MapData from "../MapData";
import { FaPhoneAlt } from "react-icons/fa";

function DriverHome() {
  const [current_rides, setCurrent_rides] = useState([]);
  const [pending_rides, setPending_rides] = useState([]);
  const [loc, setLoc] = useState(false);
  const [otpMap] = useState({}); // Object to store OTPs per ride
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const socket = useRef(null); // Use a ref to ensure socket is stable
  const getLocationNameById = (locationValue) => {
    const locId = Number(locationValue);
    if (!Number.isFinite(locId)) {
      return locationValue || "Unknown Location";
    }

    const location = MapData.find((loc) => loc.loc === locId);
    return location ? location.name : locationValue || "Unknown Location";
  };
  useEffect(() => {
    setLoading(true);
    socket.current = io(`${import.meta.env.VITE_API_URL}`, {
      path: "/driver/socket.io",
      transports: ["websocket", "polling"],
      withCredentials: true,
    });

    socket.current.on("current_rides", async (rides) => {
      const newRides = await rides?.map((ride) => ({
        ...ride,
        from: ride.pickupLocation?.address || getLocationNameById(ride.from),
        to: ride.dropoffLocation?.address || getLocationNameById(ride.to),
      }));
      setCurrent_rides(newRides);
      console.log("Current rides received:", rides);
    });

    socket.current.on("pending_rides", async (rides) => {
      const newRides = await rides?.map((ride) => ({
        ...ride,
        from: ride.pickupLocation?.address || getLocationNameById(ride.from),
        to: ride.dropoffLocation?.address || getLocationNameById(ride.to),
      }));
      setPending_rides(newRides);
      console.log("Pending rides received:", rides);
    });

    socket.current.on("connect_error", (error) => {
      console.error("Connection Error:", error);
    });

    socket.current.on("error", (error) => {
      console.error("Socket Error:", error);
    });
    const fetchData = async () => {
      try {
        const res = await axios.post(
          `${import.meta.env.VITE_API_URL}/drivers/is_running`,
          {
            ERickId: localStorage.getItem("id"),
          }
        );
        setLoc(res.data.response.running);
      } catch (error) {
        console.log(error);
      }
    };

    // Call the async function
    fetchData();
    setLoading(false);
    return () => {
      socket.current.disconnect();
    };
  }, []);

  useEffect(() => {
    if (loc) {
      const intervalId = setInterval(sendLocation, 5000);
      return () => clearInterval(intervalId);
    }
  }, [loc]);

  const sendLocation = () => {
    if (navigator.geolocation) {
      const id = localStorage.getItem("id");
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const data = {
            ERickId: id,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          socket.current.emit("data", data);
          console.log("Location sent:", data);
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    } else {
      console.log("Geolocation is not supported by this browser.");
    }
  };

  const onChange = async (checked) => {
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/drivers/running`, {
        ERickId: localStorage.getItem("id"),
        run: checked,
      });
      if (checked) {
        message.success("Ride is turned ON!");
      } else {
        message.success("Ride is turned OFF!");
      }
      setLoc(checked);
    } catch (error) {
      console.log(error);
    }
  };

  const handleLogOut = async () => {
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/drivers/running`, {
        ERickId: localStorage.getItem("id"),
        run: false,
      });
    } catch (error) {
      console.log(error);
    }
    localStorage.removeItem("token");
    localStorage.removeItem("id");
    message.success("Log Out Successfully!");
    navigate("/driver");
  };

  const handleCurrent = async (e) => {
    // if (otpMap[e]?.length !== 6) {
    //   message.warning("Enter OTP of 6 Characters");
    // } else {
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/path/current`,
        {
          pendingId: e,
          otp: otpMap[e],
        }
      );
      if (res.status === 200) {
        message.success("Ride Booked!");
      } else {
        message.warning("Wrong OTP!");
      }
    } catch (error) {
      message.warning(error.response.data.response);
      console.log(error.response.data.response);
    }
    // }
  };
  // console.log(loc);
  const handleSubmit = async (e) => {
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/path/complete`,
        {
          currentId: e,
        }
      );
      if (res.status === 200) {
        message.success("Ride Completed!");
      }
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <div className="flex flex-col h-lvh w-full items-center ">
      <DriverHamburgerMenu handleLogOut={handleLogOut} />{" "}
      <div className="py-2 flex flex-col w-full">
        <div className="flex items-center justify-around">
          <div>
            <Switch value={loc} onChange={onChange} />
          </div>
        </div>
      </div>
      <div className="h-full flex-col w-full">
        {loading ? (
          <div className="flex pt-10 w-full h-full justify-center items-center">
            {" "}
            <Spin size="large" />
          </div>
        ) : (
          <>
            <div className="h-1/2 flex flex-col overflow-auto border-2">
              <h1 className="text-center text-2xl font-bold p-2">
                Current Rides
              </h1>
              {current_rides?.length == 0 || !loc ? (
                <>
                  <h1 className="text-2xl text-center text-gray-500 pt-5">
                    No Rides Available!
                  </h1>
                </>
              ) : (
                <div>
                  {current_rides
                    ?.filter((item) => {
                      return (
                        item?.driver_details?._id === localStorage.getItem("id")
                      );
                    })
                    ?.map((item) => {
                      return (
                        <div
                          key={item._id}
                          className=" border-2 w-full flex flex-col p-2 gap-2"
                        >
                          <div>
                            <span className="text-xl ">
                              {item?.userId?.username}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-lg  text-gray-500">
                                From:
                              </span>
                              <span className="border-b-2 text-lg">
                                {item?.from}
                              </span>
                            </div>
                            <span className="flex items-center bg border-2 px-2 py-1 rounded-xl gap-1">
                              <span className="text-md">1</span> <IoPerson />
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-lg  text-gray-500">
                                To:
                              </span>
                              <span className="border-b-2  text-lg">
                                {item?.to}
                              </span>
                            </div>
                          </div>
                          <div className="flex justify-between pr-2 ">
                            <div className="flex items-center gap-2">
                              {/* <span className="  text-gray-500">Phone :</span>
                              <span> {item?.userId?.phone}</span> */}
                            </div>
                            <div
                              onClick={() => {
                                handleSubmit(item._id);
                              }}
                              className=" p-2 bg-blue-500 text-white rounded-lg border-2 flex items-center gap-2 shadow-lg "
                            >
                              <MdDone size="20" /> Drop
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            <div className="h-1/2 flex flex-col overflow-auto border-2 ">
              <h1 className="text-center text-2xl font-bold p-2">
                Pending Rides
              </h1>

              {pending_rides.length == 0 || !loc ? (
                <>
                  <h1 className="text-2xl text-center text-gray-500 pt-5">
                    No Rides Available!
                  </h1>
                </>
              ) : (
                <div>
                  {pending_rides
                    ?.filter((item) => {
                      return (
                        item?.driver_details?._id === localStorage.getItem("id")
                      );
                    })
                    ?.map((item) => {
                      // console.log(item.driver_details);
                      return (
                        <div
                          key={item._id}
                          className=" border-2 w-full flex flex-col p-2 gap-2"
                        >
                          <div>
                            <span className="text-xl ">
                              {" "}
                              {item?.userId?.username}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-lg  text-gray-500">
                                From:
                              </span>
                              <span className="border-b-2 text-lg">
                                {item?.from}
                              </span>
                            </div>
                            <span className="flex items-center bg border-2 px-2 py-1 rounded-xl gap-1">
                              <span className="text-md">1</span> <IoPerson />
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-lg  text-gray-500">
                                To:
                              </span>
                              <span className="border-b-2  text-lg">
                                {item?.to}
                              </span>
                            </div>
                          </div>
                          <div className="flex justify-end pr-2 items-center">
                            {/* <input
                              value={otpMap[item._id] || ""}
                              onChange={(e) => {
                                setOtpMap((prev) => ({
                                  ...prev,
                                  [item._id]: e.target.value,
                                }));
                              }}
                              placeholder="Enter The Code"
                              className="flex border-4 p-2 rounded-lg"
                            /> */}
                            <a
                              className=" p-2 bg-blue-500 text-white rounded-lg border-4 flex items-center gap-2 shadow-xl "
                              href={`tel:${item?.userId?.phone}`}
                            >
                              <FaPhoneAlt size="20" />
                              Phone
                              {/* <span> {item?.userId?.phone}</span> */}
                            </a>
                            <div
                              onClick={() => {
                                handleCurrent(item._id);
                              }}
                              className=" p-2 bg-green-500 text-white rounded-lg border-4 flex items-center gap-2 shadow-xl "
                            >
                              <MdDone size="20" /> Pick-Up
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default DriverHome;
