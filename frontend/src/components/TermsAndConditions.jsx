import React from "react";

function TermsAndConditions() {
  return (
    <div className="flex flex-col w-lvw items-center gap-2">
      <h1 style={{ textDecoration: "underline" }} className="text-2xl">
        Terms & Conditions
      </h1>
      <div className="text-sm flex flex-col gap-5">
        {" "}
        <span>Welcome to VAMOS!</span>
        <span>
          These Terms & Conditions ("Terms") govern your use of the VAMOS
          platform. By accessing or using our services, you agree to comply with
          these Terms.
        </span>
        <span>
          1.⁠ ⁠Use of Service: VAMOS provides a platform to connect users with
          e-rickshaw drivers for transportation within IIT Roorkee. By using our
          service, you agree to provide accurate information and to comply with
          all applicable laws.
        </span>
        <span>
          2.⁠ ⁠Payment: Payments for rides are collected at the end of each
          week. Rides booked from <b>00:00 Sunday (Day 1)</b> through the week
          until <b>23:59 Saturday (Day 7)</b> will be due the following week on{" "}
          <b>Sunday (Day 8)</b>. Payments must be made in full within{" "}
          <b>24 hours </b>
          of this due date. If payment is not received by{" "}
          <b>23:59 Sunday (Day 8)</b>, rides booked from{" "}
          <b> 00:00 Monday (Day 9) </b>
          onwards will be blocked until the outstanding payment is settled. You
          are responsible for ensuring that your payment details are up to date.
          Failure to make timely payments may result in suspension of your
          account.
        </span>
        <span>
          3.⁠ ⁠Driver Partner Payments: Driver partners are paid daily for the
          rides completed. VAMOS reserves the right to adjust payment schedules
          in special circumstances.
        </span>
        <span>
          4.⁠ ⁠Cancellations and Refunds: Please refer to our
          Cancellation/Refund Policy for details on how cancellations and
          refunds are handled.
        </span>
        <span>
          5.⁠ ⁠Limitation of Liability: VAMOS is not liable for any indirect,
          incidental, or consequential damages arising from your use of the
          service. Our liability is limited to the amount you paid for the
          service.
        </span>
        <span>
          6.⁠ ⁠Changes to Terms: We may update these Terms from time to time.
          Continued use of the service after changes have been made constitutes
          your acceptance of the new Terms.
        </span>
        <span>
          7.⁠ ⁠Governing Law: These Terms are governed by and construed in
          accordance with the laws of India. Any disputes arising from these
          Terms will be subject to the exclusive jurisdiction of the courts in
          Roorkee, Uttarakhand.
        </span>
      </div>
    </div>
  );
}

export default TermsAndConditions;
