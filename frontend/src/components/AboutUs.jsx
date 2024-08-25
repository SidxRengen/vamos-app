import React from "react";

function AboutUs() {
  return (
    <div className="flex flex-col w-lvw items-center gap-2">
      <h1 style={{ textDecoration: "underline" }} className="text-2xl">About Us</h1>
      <div className="text-sm flex flex-col gap-5">
        {" "}
        <span>
          Welcome to VAMOS – Your Trusted Ride-Sharing Partner at IIT Roorkee!
        </span>
        <span>
          At VAMOS, we’re dedicated to connecting the vibrant community of IIT
          Roorkee with reliable and eco-friendly e-rickshaw services. Our
          platform bridges the gap between convenience and sustainability,
          making transportation across campus smooth and hassle-free. With a
          focus on timely, safe, and cost-effective rides, we ensure that our
          users reach their destinations with ease.
        </span>
        <span>
          We understand the importance of punctuality and safety, which is why
          we carefully select our driver partners to meet our high standards.
          Whether you’re heading to class, the library, or a social event, VAMOS
          is here to get you there—comfortably and on time.
        </span>
        <span>
          Join us on our journey to revolutionize campus transportation!
        </span>
      </div>
    </div>
  );
}

export default AboutUs;
