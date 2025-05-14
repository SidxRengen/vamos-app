import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import MapData from "../MapData";
import { renderToStaticMarkup } from "react-dom/server";
import { FaLocationDot } from "react-icons/fa6";
import { FaCarSide } from "react-icons/fa";
import { MdElectricRickshaw } from "react-icons/md";

function Map({ dropoff, pickup, taxi_location, driver }) {
  const centerPosition = [29.8647, 77.8964];

  const [driverPosition, setDriverPosition] = useState(null);
  const [userPosition, setUserPosition] = useState(null);
  const [taxi, setTaxi] = useState(null);

  useEffect(() => {
    const findLocation = (locationName) => {
      if (!locationName) return null;
      const location = MapData.find((item) => item.name === locationName);
      return location ? [location.lat, location.long] : null;
    };

    const newDriverPosition = findLocation(pickup);
    setDriverPosition(newDriverPosition);

    const newUserPosition = findLocation(dropoff);
    setUserPosition(newUserPosition);

    console.log(taxi);
    if (
      taxi_location &&
      Array.isArray(taxi_location) &&
      taxi_location.length === 2
    ) {
      setTaxi(taxi_location);
    } else {
      setTaxi(null);
    }
  }, [pickup, dropoff, taxi_location]);

  if (!centerPosition || centerPosition.some((coord) => coord === undefined)) {
    return <div>Loading map...</div>;
  }

  const createCustomIcon = (icon, color) => {
    const iconMarkup = renderToStaticMarkup(
      <div style={{ color, fontSize: "24px" }}>{icon}</div>
    );
    return L.divIcon({
      html: iconMarkup,
      className: "custom-icon",
      iconSize: [24, 24],
      iconAnchor: [12, 24],
    });
  };

  // Custom icons for driver (blue) and user (red)
  const driverIcon = createCustomIcon(<FaLocationDot />, "blue");
  const userIcon = createCustomIcon(<FaLocationDot />, "red");
  const taxiIcon = createCustomIcon(<MdElectricRickshaw />, "green");

  return (
    <MapContainer
      center={centerPosition}
      zoom={16}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
      />
      {driver && driverPosition && (
        <Marker position={driverPosition} icon={driverIcon}>
          <Popup>From</Popup>
        </Marker>
      )}
      {driver && userPosition && (
        <Marker position={userPosition} icon={userIcon}>
          <Popup>To</Popup>
        </Marker>
      )}
      {driver && taxi && (
        <Marker position={taxi} icon={taxiIcon}>
          <Popup>Driver</Popup>
        </Marker>
      )}
    </MapContainer>
  );
}

export default Map;
