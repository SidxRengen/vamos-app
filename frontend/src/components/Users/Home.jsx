import { message, Spin } from "antd";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import img from "../../assets/loc.png";
import img1 from "../../assets/loc1.svg";
import img2 from "../../assets/loc3.svg";
import img3 from "../../assets/loc2.svg";
import { FaSearch, FaStar } from "react-icons/fa";
import drive from "../../assets/drive.svg";
import { BsPersonCircle } from "react-icons/bs";
import call from "../../assets/call.svg";
import axios from "axios";
import io from "socket.io-client";
import logo from "../../assets/logo.svg";
import Map from "./Map";
import HamburgerMenu from "../hamburger";
import { RiCustomerService2Fill } from "react-icons/ri";

const NOMINATIM_BASE_URL = "https://nominatim.openstreetmap.org";
const SEARCH_COUNTRY_CODE = "in";
const SEARCH_DEBOUNCE_MS = 1000;
const MIN_SEARCH_INTERVAL_MS = 1100;

const normalizePlace = (place) => ({
  id: place.place_id || `${place.lat}-${place.lon}`,
  name: place.display_name,
  distance: place.type || place.class || "Address",
  lat: Number(place.lat),
  lng: Number(place.lon),
});

const formatCoordinateAddress = (lat, lng) => {
  return `Current location (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
};

const getDistanceInKm = (start, end) => {
  const toRadians = (degree) => degree * (Math.PI / 180);
  const earthRadiusKm = 6371;
  const dLat = toRadians(end.lat - start.lat);
  const dLng = toRadians(end.lng - start.lng);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(start.lat)) *
      Math.cos(toRadians(end.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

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
  const Charges = 9;
  const [full, setFull] = useState(false);
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [pickupLocation, setPickupLocation] = useState(null);
  const [dropoffLocation, setDropoffLocation] = useState(null);
  const [filteredData, setFilteredData] = useState([]);
  const [placeLoading, setPlaceLoading] = useState(false);
  const [searchType, setSearchType] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const searchRequestId = useRef(0);
  const searchCache = useRef(new Map());
  const lastSearchAt = useRef(0);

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
  }, [driver, ride_complete, ride_details]);

  const estimatedFare =
    pickupLocation && dropoffLocation
      ? Math.max(
          50,
          Math.ceil(40 + getDistanceInKm(pickupLocation, dropoffLocation) * 1.25 * 14)
        )
      : null;

  const searchPlaces = async (query) => {
    // const normalizedQuery = query.trim().toLowerCase();
    // if (searchCache.current.has(normalizedQuery)) {
    //   return searchCache.current.get(normalizedQuery);
    // }

    // const timeSinceLastSearch = Date.now() - lastSearchAt.current;
    // if (timeSinceLastSearch < MIN_SEARCH_INTERVAL_MS) {
    //   await new Promise((resolve) =>
    //     window.setTimeout(resolve, MIN_SEARCH_INTERVAL_MS - timeSinceLastSearch)
    //   );
    // }

    const params = new URLSearchParams({
      format: "json",
      addressdetails: "1",
      countrycodes: SEARCH_COUNTRY_CODE,
      limit: "8",
      q: query,
    });

    lastSearchAt.current = Date.now();
    const response = await fetch(`${NOMINATIM_BASE_URL}/search?${params}`);
    if (response.status === 429) {
      const error = new Error("Too many location searches. Please wait a few seconds.");
      error.status = 429;
      throw error;
    }

    if (!response.ok) {
      throw new Error("Unable to fetch places");
    }

    const places = await response.json();
    const results = places.map(normalizePlace);
    searchCache.current.set(normalizedQuery, results);
    return results;
  };

  const reverseGeocode = async (lat, lng) => {
    const params = new URLSearchParams({
      format: "json",
      lat: String(lat),
      lon: String(lng),
      zoom: "18",
      addressdetails: "1",
    });

    const response = await fetch(`${NOMINATIM_BASE_URL}/reverse?${params}`);
    if (!response.ok) {
      throw new Error("Unable to fetch current address");
    }

    const place = await response.json();
    return place.display_name || formatCoordinateAddress(lat, lng);
  };

  useEffect(() => {
    const query = searchQuery.trim();

    if (query.length < 3) {
      searchRequestId.current += 1;
      setPlaceLoading(false);
      setFilteredData([]);
      return;
    }

    const requestId = searchRequestId.current + 1;
    searchRequestId.current = requestId;
    setPlaceLoading(true);

    const timeoutId = window.setTimeout(async () => {
      try {
        const results = await searchPlaces(query);
        if (searchRequestId.current === requestId) {
          setFilteredData(results);
        }
      } catch (error) {
        if (searchRequestId.current === requestId) {
          console.error("Place search failed:", error);
          setFilteredData([]);
          message.warning(
            error.status === 429
              ? "Too many searches. Please wait a few seconds and try again."
              : "Unable to search places right now"
          );
        }
      } finally {
        if (searchRequestId.current === requestId) {
          setPlaceLoading(false);
        }
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [searchQuery]);

  const handleSearch = (e, type) => {
    const value = e.target.value;
    setSearchType(type);
    setSearchQuery(value);

    if (type === "pickup") {
      setPickup(value);
      setPickupLocation(null);
    } else {
      setDropoff(value);
      setDropoffLocation(null);
    }
  };

  const handleSelectAddress = (item) => {
    const location = {
      address: item.name,
      lat: item.lat,
      lng: item.lng,
    };

    if (searchType === "pickup") {
      setPickup(item.name);
      setPickupLocation(location);
    } else {
      setDropoff(item.name);
      setDropoffLocation(location);
      setFull(false);
    }
    setFilteredData([]);
    setSearchQuery("");
  };

  const handleBookRide = async () => {
    if (dropoff === pickup) {
      message.warning("Drop-Off and Pick-Up can't be same");
      return;
    }
    setLoader(true);

    if (!pickupLocation || !dropoffLocation) {
      message.error("Please select valid pickup and dropoff locations");
      setLoader(false);
      return;
    }

    const data = {
      pickup: pickupLocation,
      dropoff: dropoffLocation,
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
  const [closestNode, setClosestNode] = useState(null);
  const fetchLocation = () => {
    setLocLoading(true);
    setPickup("fetching...");
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          const location = { lat: latitude, lng: longitude };

          try {
            const address = await reverseGeocode(latitude, longitude);
            const currentPlace = { ...location, address };
            setClosestNode({ name: address });
            setPickup(address);
            setPickupLocation(currentPlace);
          } catch (error) {
            console.error("Reverse geocode failed:", error);
            const fallbackAddress = formatCoordinateAddress(latitude, longitude);
            const currentPlace = { ...location, address: fallbackAddress };
            setClosestNode({ name: fallbackAddress });
            setPickup(fallbackAddress);
            setPickupLocation(currentPlace);
          } finally {
            setLocLoading(false);
          }
        },
        (error) => {
          console.error("Error getting location", error);
          setPickup("");
          setPickupLocation(null);
          setLocLoading(false);
        }
      );
    } else {
      console.error("Geolocation is not supported by this browser.");
      setPickup("");
      setPickupLocation(null);
      setLocLoading(false);
    }
  };
  return (
    <div className="relative min-h-[100svh] w-full overflow-hidden bg-slate-100 text-slate-950">
      <HamburgerMenu handleLogOut={handleLogOut} />
      {ride_complete ? (
        <div className="flex min-h-[100svh] items-center justify-center px-4 py-10">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <img src={logo} alt="Vamos" className="mx-auto mb-8 w-36" />
            <div className="rounded-2xl bg-blue-600 p-5 text-white">
              <p className="text-xl font-semibold">Ride Complete</p>
              <div className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-blue-100">Driver</span>
                  <span className="text-right font-medium">
                    {ride_details?.driver_details?.name || "N/A"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-blue-100">Fare</span>
                  <span className="font-medium">Rs. {ride_details?.charges}</span>
                </div>
              </div>
            </div>
            <button
              type="button"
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
                setDropoffLocation(null);
                setPickupLocation(null);
                setDriver(false);
              }}
              className="mt-6 h-12 w-full rounded-xl bg-purple-600 text-base font-semibold text-white shadow-sm transition hover:bg-purple-700"
            >
              Home
            </button>
            {/* <div
              onClick={handlePayment}
              className=" border-purple-500 text-purple-500 border-2 text-center p-2 rounded-md"
            >
              Pay Now
            </div> */}
          </div>
        </div>
      ) : (
        <div className="flex min-h-[100svh] flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-4 lg:p-4">
          {/* <button onClick={handleLogOut} className="bg-black text-white p-2">
            LogOut
          </button> */}
          <div
            className={
              full
                ? "h-[34svh] min-h-[220px] shrink-0 lg:h-auto lg:min-h-0"
                : "h-[52svh] min-h-[320px] shrink-0 lg:h-auto lg:min-h-0"
            }
          >
            <div className="h-full overflow-hidden bg-white shadow-sm lg:min-h-0 lg:rounded-3xl">
              <Map
                dropoff={dropoff}
                pickup={pickup}
                driver={driver}
                taxi_location={taxi_location}
                pickupLocation={pickupLocation}
                dropoffLocation={dropoffLocation}
              />
            </div>
          </div>
          {!loader ? (
            <aside
              className={
                full
                  ? "z-[900] flex min-h-0 flex-1 flex-col overflow-hidden rounded-t-3xl bg-white px-4 pb-6 pt-5 shadow-xl lg:min-h-0 lg:rounded-3xl lg:p-6 lg:shadow-xl"
                  : "z-[900] -mt-5 flex w-full flex-col rounded-t-3xl bg-white px-4 pb-6 pt-5 shadow-xl lg:mt-0 lg:min-h-0 lg:rounded-3xl lg:p-6"
              }
            >
              <div className="mb-5">
                <p className="text-sm font-medium uppercase tracking-wide text-purple-600">
                  Vamos Mobility
                </p>
                <h1 className="mt-1 text-2xl font-bold text-slate-950">
                  Book your ride
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Search Indian addresses, choose your route, and find a nearby driver.
                </p>
              </div>

              <div
                className={
                  full
                    ? "flex min-h-0 flex-1 flex-col"
                    : "flex flex-col"
                }
              >
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="grid grid-cols-[28px_1fr] gap-3">
                    <div className="flex flex-col items-center pt-6">
                      <img src={img} alt="" className="h-5 w-5" />
                      <img src={img2} className="my-2 h-16" alt="" />
                      <img src={img1} alt="" className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 space-y-4">
                      <div>
                        <div className="mb-1 flex items-center justify-between gap-3">
                          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Pick-up
                          </label>
                          <button
                            type="button"
                            onClick={fetchLocation}
                            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-purple-700 hover:bg-purple-50"
                          >
                            {locLoading ? <Spin size="small" /> : <img src={img3} alt="" className="h-4 w-4" />}
                            Current
                          </button>
                        </div>
                        <input
                          type="text"
                          name="loc"
                          onClick={() => {
                            setFull(true);
                          }}
                          value={pickup}
                          onChange={(e) => handleSearch(e, "pickup")}
                          placeholder="Pickup in India"
                          className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-base outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                        />
                      </div>
                      <div>
                        <div className="mb-1 flex items-center justify-between">
                          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Drop-off
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setFull(!full);
                            }}
                            className="rounded-full p-2 text-red-500 hover:bg-red-50"
                            aria-label="Toggle search"
                          >
                            <FaSearch size={16} />
                          </button>
                        </div>
                        <input
                          type="text"
                          name="dest"
                          placeholder="Destination in India"
                          value={dropoff}
                          onClick={() => {
                            setFull(true);
                          }}
                          onChange={(e) => handleSearch(e, "dropoff")}
                          className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-base outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                {full && (
                  <div className="mt-4 min-h-0 flex-1 overflow-y-auto pr-1">
                    {locLoading ? (
                      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4 text-slate-500">
                        <Spin />
                        Fetching your current address
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={fetchLocation}
                        className="flex w-full items-start gap-3 rounded-2xl border border-slate-200 p-4 text-left transition hover:border-purple-200 hover:bg-purple-50"
                      >
                        <img src={img3} className="mt-1 h-5 w-5" alt="" />
                        <span className="flex min-w-0 flex-col">
                          <span className="font-medium text-slate-900">
                            Use Current Location
                          </span>
                          {closestNode ? (
                            <span className="truncate text-sm text-slate-500">
                              {closestNode?.name}
                            </span>
                          ) : null}
                        </span>
                      </button>
                    )}
                    {placeLoading ? (
                      <div className="mt-3 flex items-center gap-3 rounded-2xl border border-slate-200 p-4 text-slate-500">
                        <Spin />
                        Searching places
                      </div>
                    ) : null}
                    <div className="mt-3 space-y-2">
                      {filteredData.map((item) => (
                        <button
                          type="button"
                          key={item.id}
                          className="flex w-full items-start gap-3 rounded-2xl p-4 text-left transition hover:bg-slate-100"
                          onClick={() => handleSelectAddress(item)}
                        >
                          <img src={img3} className="mt-1 h-5 w-5" alt="" />
                          <span className="flex min-w-0 flex-col">
                            <span className="truncate font-medium text-slate-900">
                              {item.name}
                            </span>
                            {/* <span className="text-sm font-thin">{item.name}</span> */}
                            <span className="text-sm text-slate-500">
                              {item.distance}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {!full && (
                  <>
                    <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-4">
                      <div className="flex min-w-0 flex-col">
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
                        <span className="text-sm text-slate-500">
                          Estimated fare
                        </span>
                        <span className="text-xl font-bold text-slate-950">
                          {estimatedFare ? `Rs. ${estimatedFare}/-` : `From Rs. ${Charges}/-`}
                        </span>
                      </div>
                      <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-700">
                        Available
                      </span>
                    </div>
                    <button
                      type="button"
                      className="mt-5 h-14 w-full rounded-2xl bg-purple-600 text-lg font-semibold text-white shadow-sm transition hover:bg-purple-700 active:scale-[0.99]"
                      onClick={handleBookRide}
                    >
                      Book A Ride
                    </button>
                  </>
                )}
              </div>
            </aside>
          ) : (
            <>
              {driver ? (
                <>
                  <aside className="z-[900] -mt-5 flex w-full flex-col rounded-t-3xl bg-white px-4 pb-6 pt-5 shadow-xl lg:mt-0 lg:min-h-0 lg:rounded-3xl lg:p-6">
                    <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 p-3 text-center">
                      <div className="flex flex-col items-center">
                        <span className="text-xs text-slate-500">Distance</span>
                        <span className="mt-1 text-sm font-semibold">
                          {ride_details?.dis
                            ? parseFloat(ride_details.dis).toFixed(2)
                            : "N/A"}{" "}
                          km
                        </span>
                      </div>
                      <div className="flex flex-col items-center">
                        <span className="text-xs text-slate-500">Fare</span>
                        <span className="mt-1 text-sm font-semibold">
                          Rs. {ride_details?.charges}/-
                        </span>
                      </div>
                      <div className="flex flex-col items-center">
                        <span className="text-xs text-slate-500">Arrival</span>
                        <span className="mt-1 text-sm font-semibold">
                          {ride_details?.arrival
                            ? parseFloat(ride_details?.arrival).toFixed(2)
                            : "N/A"}{" "}
                          min
                        </span>
                      </div>
                    </div>
                    <div className="my-5 flex items-center justify-between gap-4 rounded-2xl bg-slate-50 p-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <BsPersonCircle size={52} className="shrink-0" />
                        <div className="min-w-0">
                          <span className="block truncate text-base font-semibold">
                            {ride_details?.driver_details?.name || "Driver"}
                          </span>
                          <span className="block truncate text-xs text-slate-500">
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
                      <div className="flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1 shadow-sm">
                        <FaStar color="gold" />
                        <span className="text-sm font-medium">
                          {ride_details?.driver_details?.rating || "N/A"}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {/* <div className="flex flex-col items-center">
                        <img src={cancel} alt="" />
                        <span>Cancel ride</span>
                      </div> */}
                      <div className="flex flex-col items-center rounded-2xl border border-slate-200 p-4">
                        <a
                          href={`tel:${ride_details?.driver_details?.phoneNumber}`}
                          className="flex h-14 w-14 items-center justify-center rounded-full bg-green-50"
                        >
                          <img src={call} alt="" />
                        </a>
                        <span className="mt-2 text-sm font-medium">Call</span>
                      </div>
                      <div className="flex flex-col items-center rounded-2xl border border-slate-200 p-4">
                        <a
                          href={`tel:+91 78490 74804`}
                          className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50"
                        >
                          <RiCustomerService2Fill
                            size={35}
                            className="text-red-500"
                          />
                        </a>
                        <span className="mt-2 text-sm font-medium">Help</span>
                      </div>
                    </div>
                  </aside>
                </>
              ) : (
                <>
                  <aside className="z-[900] -mt-5 flex w-full flex-col rounded-t-3xl bg-white px-4 pb-8 pt-6 shadow-xl lg:mt-0 lg:min-h-0 lg:rounded-3xl lg:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h1 className="text-2xl font-bold text-slate-950">
                          Searching nearby driver
                        </h1>
                        <p className="mt-2 text-sm text-slate-500">
                          Hold on lets search for available driver near your
                          location
                        </p>
                      </div>
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-purple-50">
                        <img src={drive} alt="" className="h-10 w-10" />
                      </div>
                    </div>
                    {loader && <Spin className="mx-auto mt-10" size="large" />}
                  </aside>
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default Home;
