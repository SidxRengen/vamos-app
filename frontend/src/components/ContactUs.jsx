import React from "react";

function ContactUs() {
  return (
    <div className="flex flex-col w-lvw items-center gap-2">
      <h1 style={{ textDecoration: "underline" }} className="text-2xl">
        Contact Us
      </h1>
      <div className="text-sm flex flex-col gap-5">
        <span>We’re Here to Help!</span>
        <span>
          If you have any questions, concerns, or feedback, feel free to reach
          out to us:
        </span>
        <span>
          Email:{" "}
          <a
            className="text-blue-800"
            href="mailto:vamosofficial2022@gmail.com"
          >
            vamosofficial2022@gmail.com
          </a>{" "}
        </span>
        <span>
          Phone:{" "}
          <a className="text-blue-800" href="tel:+917017649585">
            +91-7017649585
          </a>
        </span>
        <span>
          Address: Rajiv Bhawan, IIT Roorkee Campus, Roorkee, Uttarakhand, India
          - 247667
        </span>
        <span>
          Our customer support team is available Monday to Friday, 7:00 AM to
          6:00 PM IST. We strive to respond to all inquiries within 24 hours.
        </span>
      </div>
    </div>
  );
}

export default ContactUs;
