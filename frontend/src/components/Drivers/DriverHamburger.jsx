import React, { useState } from "react";
import { ImCross } from "react-icons/im";
import { FiLogOut } from "react-icons/fi";
import { TbHistory } from "react-icons/tb";
import logo from "../../assets/logo.svg";
import { Link } from "react-router-dom";
import { RiCustomerService2Fill } from "react-icons/ri";

const DriverHamburgerMenu = (props) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="absolute left-[2vw] top-[2vh] z-[10000]">
      {/* Hamburger Icon */}
      <button
        className="flex bg-[#FFFFFF] flex-col rounded-[10px] shadow-lg  justify-center w-12 h-12 focus:outline-none"
        onClick={toggleMenu}
      >
        <div className="w-4 h-0.5 bg-black mb-1 ml-2.5 rounded-[5px]"></div>
        <div className="w-6 h-0.5 bg-black mb-1 ml-2.5"></div>
        <div className="w-4 h-0.5 bg-black ml-[18px]"></div>
      </button>

      {/* Sliding Menu */}
      <div
        className={`fixed top-0 left-0 h-full bg-[#FFFFFF] shadow-lg rounded-r-[30px] text-white w-64 transform ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } transition-transform duration-300 ease-in-out`}
      >
        <button
          className="absolute top-10 right-4 text-[#000000] font-extrabold"
          onClick={toggleMenu}
        >
          <ImCross />
        </button>
        <img className="m-5 mt-10 w-[150px] " src={logo}></img>
        <div className="flex flex-col  items-center mt-10">
          <Link
            to="/driver/history"
            className=" text-[#242424] m-2 shadow-lg pl-9  pr-10 pt-2 pb-2 flex justify-center items-center rounded-[5px]"
          >
            <TbHistory className="mr-3" />
            History
          </Link>

          <button
            onClick={props.handleLogOut}
            className=" text-[#242424] shadow-lg pl-9  pr-10 pt-2 pb-2 flex justify-center items-center rounded-[5px]"
          >
            <FiLogOut className="mr-3" />
            LogOut
          </button>
          <a
            href={`tel:+91 78490 74804`}
            className=" text-[#242424] shadow-lg  pl-9  pr-10 pt-3 pb-2 flex justify-center items-center rounded-[5px]"
          >
            <RiCustomerService2Fill className="mr-3" />
            Help
          </a>
        </div>
      </div>

      {/* {isOpen && (
        <div
          className="fixed inset-0"
          onClick={toggleMenu}
        ></div>
      )} */}
    </div>
  );
};

export default DriverHamburgerMenu;
