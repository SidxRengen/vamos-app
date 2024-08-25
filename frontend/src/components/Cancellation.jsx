import React from "react";

function Cancellation() {
  return (
    <div className="flex flex-col w-lvw items-center gap-2">
      <h1 style={{ textDecoration: "underline" }} className="text-2xl">
        Cancellation/Refund Policies
      </h1>
      <div className="text-sm flex flex-col gap-5">
        {" "}
        <span>We Value Your Time and Money</span>
        <span>
          1.⁠ ⁠Ride Cancellations by Users: Given that neither the customer nor
          the driver has the option to turn down a ride request, cancellations
          by users are generally not permitted. However, in the rare event of an
          emergency or system error, please contact our support team immediately
          at +91-7017649585 or{" "}
          <a
            className="text-blue-800"
            href="mailto:vamosofficial2022@gmail.com"
          >
            vamosofficial2022@gmail.com
          </a>
          to address the issue. We will review the situation on a case-by-case
          basis and determine if a cancellation and refund are warranted.
        </span>
        <span>
          2.⁠ ⁠Ride Cancellations by Driver Partners: Since drivers are not
          allowed to turn down a ride request, cancellations from the driver’s
          side should not occur. If an unexpected situation arises that leads to
          a cancellation (e.g., vehicle breakdown), VAMOS will automatically
          arrange an alternative ride for you at no additional cost. If an
          alternative ride cannot be arranged in a timely manner, you will not
          be charged for the canceled ride.
        </span>
        <span>
          3.⁠ ⁠Refund Policy: If you are charged for a ride that was canceled,
          or if there are discrepancies in your ride fare, please contact us
          within 7 days of the ride. Refunds will be processed within 5-7
          business days after verifying the issue.
        </span>
        <span>
          4.⁠ ⁠Payment Disputes: For any disputes regarding payments, please
          contact our support team at{" "}
          <a
            className="text-blue-800"
            href="mailto:vamosofficial2022@gmail.com"
          >
            vamosofficial2022@gmail.com
          </a>
          . We will review your case and work towards a fair resolution.
        </span>
        <span>
          5.⁠ ⁠Changes to Policies: VAMOS reserves the right to update these
          policies at any time. Any changes will be communicated to users
          through the app or website.
        </span>
        <span>Effective Date: 25-Aug-2024</span>
      </div>
    </div>
  );
}

export default Cancellation;
