import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import MapData from "../MapData";

function Map({ dropoff, pickup, taxi_location }) {
  const centerPosition = [29.8647, 77.8964];

  const [driverPosition, setDriverPosition] = useState(null);
  const [userPosition, setUserPosition] = useState(null);
  const [taxi, setTaxi] = useState(null);
  useEffect(() => {
    const findLocation = (locationName) => {
      const location = MapData.find((item) => item.name === locationName);
      return location ? [location.lat, location.long] : null;
    };

    const newDriverPosition = findLocation(pickup);
    if (newDriverPosition) {
      setDriverPosition(newDriverPosition);
    }

    const newUserPosition = findLocation(dropoff);
    if (newUserPosition) {
      setUserPosition(newUserPosition);
    }
    if (taxi_location) {
      setTaxi(taxi_location);
    }
  }, [pickup, dropoff, taxi_location]);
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
      {driverPosition && (
        <Marker position={driverPosition ? driverPosition : [29.866, 77.8968]}>
          <Popup>From</Popup>
        </Marker>
      )}
      {userPosition && (
        <Marker position={userPosition ? userPosition : [29.866, 77.8968]}>
          <Popup>To</Popup>
        </Marker>
      )}
      {taxi && (
        <Marker position={taxi ? taxi : [29.866, 77.8968]}>
          <Popup>Driver</Popup>
        </Marker>
      )}
    </MapContainer>
  );
}

export default Map;
