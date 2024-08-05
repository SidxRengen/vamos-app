import React, { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import { useNavigate } from "react-router-dom";
import { message, Spin } from "antd";
import { Switch } from "antd";
import axios from "axios";
import { IoPerson } from "react-icons/io5";
import { MdDone } from "react-icons/md";

function DriverHome() {
  const [current_rides, setCurrent_rides] = useState([]);
  const [pending_rides, setPending_rides] = useState([]);
  const [loc, setLoc] = useState(false);
  const [otpMap, setOtpMap] = useState({}); // Object to store OTPs per ride
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState(false);
  const navigate = useNavigate();
  const socket = useRef(null); // Use a ref to ensure socket is stable
  useEffect(() => {
    setLoading(true);
    socket.current = io("http://localhost:5001", {
      path: "/driver/socket.io",
      transports: ["websocket", "polling"],
      withCredentials: true,
    });

    socket.current.on("current_rides", (rides) => {
      setCurrent_rides(rides);
      // console.log("Current rides received:", rides);
    });

    socket.current.on("pending_rides", (rides) => {
      setPending_rides(rides);
      // console.log("Pending rides received:", rides);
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
          "http://localhost:5001/drivers/is_running",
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
      const intervalId = setInterval(sendLocation, 5000); // Send location every 5 seconds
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
          // console.log("Location sent:", data);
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
      await axios.post("http://localhost:5001/drivers/running", {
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
    await axios.post("http://localhost:5001/drivers/running", {
      ERickId: localStorage.getItem("id"),
      run: false,
    });
    localStorage.removeItem("token");
    localStorage.removeItem("id");
    message.success("Log Out Successfully!");
    navigate("/driver");
  };

  const handleCurrent = async (e) => {
    if (otpMap[e]?.length !== 6) {
      message.warning("Enter OTP of 6 Characters");
    } else {
      try {
        const res = await axios.post("http://localhost:5001/path/current", {
          pendingId: e,
          otp: otpMap[e], // Use the OTP for the specific ride
        });
        if (res.status === 200) {
          message.success("Ride Booked!");
        } else {
          message.warning("Wrong OTP!");
        }
      } catch (error) {
        message.warning(error.response.data.response)
        console.log(error.response.data.response);
      }
    }
  };
  // console.log(loc);
  const handleSubmit = async (e) => {
    try {
      const res = await axios.post("http://localhost:5001/path/complete", {
        currentId: e,
      });
      if (res.status === 200) {
        message.success("Ride Completed!");
      }
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <div className="flex flex-col w-full items-center ">
      {" "}
      <div className="h-1/6 flex flex-col w-full">
        <div className="flex items-center justify-around">
          <div>
            <Switch value={loc} onChange={onChange} />
          </div>
          <button
            onClick={handleLogOut}
            className="bg-black text-white p-2 rounded-lg "
          >
            LogOut
          </button>
        </div>
        <div className="h-10 w-full border-2 flex ">
          <div
            onClick={() => setCurrent(!current)}
            className={
              current
                ? "h-full w-1/2 flex items-center justify-center border-r-2 text-lg text-gray-500"
                : "h-full w-1/2 flex items-center justify-center bg-black text-white border-r-2 text-lg"
            }
          >
            Pending Rides
          </div>
          <div
            onClick={() => setCurrent(!current)}
            className={
              current
                ? "h-full w-1/2 flex items-center justify-center bg-black text-white text-lg"
                : "h-full w-1/2 flex items-center justify-center text-lg text-gray-500"
            }
          >
            Current Rides
          </div>
        </div>
      </div>
      <div className="h-5/6 overflow-auto flex-col w-full">
        {loading ? (
          <div className="flex pt-10 w-full h-full justify-center items-center">
            {" "}
            <Spin size="large" />
          </div>
        ) : (
          <>
            {current ? (
              <>
                {current_rides?.length == 0 || !loc ? (
                  <>
                    <h1 className="text-2xl text-center text-gray-500 pt-5">
                      No Rides Available!
                    </h1>
                  </>
                ) : (
                  <>
                    {current_rides
                      ?.filter((item) => {
                        return (
                          item?.driver_details?._id ===
                          localStorage.getItem("id")
                        );
                      })
                      ?.map((item) => {
                        return (
                          <div className=" border-2 w-full flex flex-col p-2 gap-2">
                            <div>
                              <span className="text-xl text-gray-500">
                                User1
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <div className="flex items-center gap-2">
                                <span className="text-lg  text-gray-500">
                                  From:
                                </span>
                                <span className="border-b-2 text-lg">loc1</span>
                              </div>
                              <span className="flex items-center bg border-2 px-2 py-1 rounded-xl gap-1">
                                <span className="text-md">2</span> <IoPerson />
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <div className="flex items-center gap-2">
                                <span className="text-lg  text-gray-500">
                                  To:
                                </span>
                                <span className="border-b-2  text-lg">
                                  loc2
                                </span>
                              </div>
                            </div>
                            <div className="flex justify-end px-2">
                              <div
                                onClick={() => {
                                  handleSubmit(item._id);
                                }}
                                className=" p-2 bg-blue-500 text-white rounded-lg border-2 flex items-center gap-2 shadow-lg "
                              >
                                <MdDone size="20" /> Dropped
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </>
                )}
              </>
            ) : (
              <>
                {pending_rides.length == 0 || !loc? (
                  <>
                    <h1 className="text-2xl text-center text-gray-500 pt-5">
                      No Rides Available!
                    </h1>
                  </>
                ) : (
                  <>
                    {pending_rides
                      ?.filter((item) => {
                        return (
                          item?.driver_details?._id ===
                          localStorage.getItem("id")
                        );
                      })
                      ?.map((item) => {
                        // console.log(item.driver_details);
                        return (
                          <div className=" border-2 w-full flex flex-col p-2 gap-2">
                            <div>
                              <span className="text-xl text-gray-500">
                                User1
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <div className="flex items-center gap-2">
                                <span className="text-lg  text-gray-500">
                                  From:
                                </span>
                                <span className="border-b-2 text-lg">loc1</span>
                              </div>
                              <span className="flex items-center bg border-2 px-2 py-1 rounded-xl gap-1">
                                <span className="text-md">2</span> <IoPerson />
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <div className="flex items-center gap-2">
                                <span className="text-lg  text-gray-500">
                                  To:
                                </span>
                                <span className="border-b-2  text-lg">
                                  loc2
                                </span>
                              </div>
                            </div>
                            <div className="flex justify-between px-2">
                            <input
                          value={otpMap[item._id] || ""}
                          onChange={(e) => {
                            setOtpMap((prev) => ({
                              ...prev,
                              [item._id]: e.target.value,
                            }));
                          }}
                          placeholder="Enter The Code"
                          className="flex border-4 p-2 rounded-lg"
                        />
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
                  </>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default DriverHome;
