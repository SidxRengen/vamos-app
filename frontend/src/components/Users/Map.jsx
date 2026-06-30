/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import { FaLocationDot } from "react-icons/fa6";
import { MdElectricRickshaw } from "react-icons/md";

function MapResizeHandler() {
  const map = useMap();

  useEffect(() => {
    const resizeMap = () => {
      map.invalidateSize();
    };

    const timeoutId = window.setTimeout(resizeMap, 150);
    window.addEventListener("resize", resizeMap);

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener("resize", resizeMap);
    };
  }, [map]);

  return null;
}

function Map({
  pickupLocation = null,
  dropoffLocation = null,
  taxi_location = null,
  driver = false,
} = {}) {
  const centerPosition = useMemo(() => {
    if (pickupLocation?.lat && pickupLocation?.lng) {
      return [pickupLocation.lat, pickupLocation.lng];
    }

    if (dropoffLocation?.lat && dropoffLocation?.lng) {
      return [dropoffLocation.lat, dropoffLocation.lng];
    }

    return [28.6139, 77.209];
  }, [pickupLocation, dropoffLocation]);

  const [driverPosition, setDriverPosition] = useState(null);
  const [userPosition, setUserPosition] = useState(null);
  const [taxi, setTaxi] = useState(null);

  useEffect(() => {
    setDriverPosition(
      pickupLocation ? [pickupLocation.lat, pickupLocation.lng] : null
    );
    setUserPosition(
      dropoffLocation ? [dropoffLocation.lat, dropoffLocation.lng] : null
    );

    if (
      taxi_location &&
      Array.isArray(taxi_location) &&
      taxi_location.length === 2
    ) {
      setTaxi(taxi_location);
    } else {
      setTaxi(null);
    }
  }, [pickupLocation, dropoffLocation, taxi_location]);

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
      key={centerPosition.join(",")}
      center={centerPosition}
      zoom={13}
      style={{ height: "100%", width: "100%" }}
    >
      <MapResizeHandler />
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
      />
      {driverPosition && (
        <Marker position={driverPosition} icon={driverIcon}>
          <Popup>From</Popup>
        </Marker>
      )}
      {userPosition && (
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
