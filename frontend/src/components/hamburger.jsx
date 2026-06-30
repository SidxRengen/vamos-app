/* eslint-disable react/prop-types */
import { useState } from "react";
import { ImCross } from "react-icons/im";
import { FiLogOut } from "react-icons/fi";
import { TbHistory } from "react-icons/tb";
import logo from "../assets/logo.svg";
import { Link } from "react-router-dom";
import { RiCustomerService2Fill } from "react-icons/ri";

const HamburgerMenu = (props) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="absolute left-4 top-4 z-[10000] lg:left-8 lg:top-8">
      {/* Hamburger Icon */}
      <button
        className="flex h-12 w-12 flex-col justify-center rounded-2xl bg-white shadow-lg ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
        onClick={toggleMenu}
        aria-label="Open menu"
      >
        <div className="mb-1 ml-3 h-0.5 w-4 rounded bg-slate-950"></div>
        <div className="mb-1 ml-3 h-0.5 w-6 rounded bg-slate-950"></div>
        <div className="ml-5 h-0.5 w-4 rounded bg-slate-950"></div>
      </button>

      {/* Sliding Menu */}
      <div
        className={`fixed left-0 top-0 h-full w-[82vw] max-w-80 transform rounded-r-3xl bg-white text-slate-950 shadow-2xl ring-1 ring-slate-200 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } transition-transform duration-300 ease-in-out`}
      >
        <button
          className="absolute right-4 top-6 flex h-10 w-10 items-center justify-center rounded-full text-slate-900 hover:bg-slate-100"
          onClick={toggleMenu}
          aria-label="Close menu"
        >
          <ImCross />
        </button>
        <img className="mx-6 mt-8 w-36" src={logo} alt="Vamos" />
        <div className="mt-10 flex flex-col gap-3 px-5">
          <Link
            to="/history"
            className="flex h-12 items-center rounded-2xl px-4 text-slate-800 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
          >
            <TbHistory className="mr-3 text-lg" />
            History
          </Link>

          <button
            onClick={props.handleLogOut}
            className="flex h-12 items-center rounded-2xl px-4 text-left text-slate-800 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
          >
            <FiLogOut className="mr-3 text-lg" />
            LogOut
          </button>
          <a
            href={`tel:+91 78490 74804`}
            className="flex h-12 items-center rounded-2xl px-4 text-slate-800 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
          >
            <RiCustomerService2Fill className="mr-3 text-lg" />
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

export default HamburgerMenu;
