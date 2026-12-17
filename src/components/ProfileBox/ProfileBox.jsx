import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { MdOutlineAccountBalanceWallet } from "react-icons/md";
import User_Logo from "../../assets/User_Logo.jpg";
import { IoClose } from "react-icons/io5";
import styles from "./ProfileBox.module.css";
import { GiHamburgerMenu } from "react-icons/gi";
import axiosInstance from "../../utils/axiosInterceptor";
import SecureField from "../SecureField";
import NotificationBell from "../NotificationBell/NotificationBell";
import { USER_ROLES } from "../../constants/roleConstants";

function setName(firstName, lastName) {
  if (!firstName && !lastName) {
      return "Sale User";
  }

  const fullName = lastName ? `${firstName} ${lastName}` : firstName;

  if (fullName.length > 20) {
      if (firstName.length > 20) {
          return lastName ? `${firstName.charAt(0)}. ${lastName}` : `${firstName.charAt(0)}.`;
      } else {
          return lastName ? `${firstName} ${lastName.charAt(0)}.` : firstName;
      }
  } else {
      return fullName;
  }
}

const ProfileBox = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [userName, setUserName] = useState();
  const [userEmail, setUserEmail] = useState();
  const [userRole, setUserRole] = useState();
  const [profileOpen, setProfileOpen] = useState(false);
  const [isLoggenIn, setIsLoggedIn] = useState(false);
  const currentDomain = window.location.origin;
  const isTechnician = userRole === USER_ROLES.TECHNICIAN;
  // Sale Users get Payout Limit as a tab in the header; other roles keep it
  // in the profile menu.
  const isSaleUser = userRole === USER_ROLES.SALE_USER;
  const onPayoutLimit = pathname === "/payout-limits";


  useEffect(() => {
    const LoggedInUser = JSON.parse(sessionStorage.getItem("profile"));
    setUserName(setName(LoggedInUser?.firstName, LoggedInUser?.lastName));
    setUserEmail(LoggedInUser?.email);
    setUserRole(LoggedInUser?.role);
    if (LoggedInUser?.name) {
      setIsLoggedIn(true);
    } else {
      setIsLoggedIn(false);
    }
  }, [isLoggenIn]);

  const profileHandler = () => {
    setProfileOpen(!profileOpen);
  };

  const logoutHandler = async () => {
    setProfileOpen(false);

    try {
      // Call backend logout endpoint to invalidate session
      await axiosInstance.post('/api/userregistry/logout');
    } catch (error) {
      console.error('Logout API error:', error);
      // Continue with logout even if API call fails
    } finally {
      // Clear all client-side data
      localStorage.clear();
      sessionStorage.clear();
      setIsLoggedIn(false);
      navigate("/");
    }
  };

  const handlePwdChange = () => {
    navigate("/changepassword");
  };
  const handlePayoutLimit = () => {
    setProfileOpen(false);
    navigate("/payout-limits");
  };
  if (currentDomain === import.meta.env.VITE_BUYBACK_URL) {
    return     <div className="select-none flex ml-4 z-40 gap-2  flex-row-reverse items-center">
          </div>
  }

  return (
    // Phones: tighter spacing, smaller menu icon area and a shortened name so
    // everything fits on one line; full size from tablets up.
    <div className="select-none flex min-w-0 ml-1 min-[360px]:ml-2 sm:ml-4 z-40 gap-1 min-[360px]:gap-1.5 sm:gap-2 flex-row-reverse items-center">
      <GiHamburgerMenu size={24} className="w-9 shrink-0 cursor-pointer sm:w-[60px]" onClick={profileHandler}/>
      <p className="min-w-0 max-w-[80px] truncate text-sm min-[400px]:max-w-[120px] sm:max-w-[200px] sm:text-base md:max-w-none md:text-xl" title={userName}>{userName}</p>
      <img
        className="w-[26px] shrink-0 sm:w-[30px]"
        src={User_Logo}
        alt=""
      />
      {/* Seller header: unread count loads when the page opens or is
          refreshed, not on a timer. Technicians have no payout alerts. */}
      {isLoggenIn && !isTechnician && (
        <div className="shrink-0 sm:mr-2">
          <NotificationBell pollIntervalMs={0} />
        </div>
      )}
      {isLoggenIn && isSaleUser && (
        <button
          type="button"
          onClick={handlePayoutLimit}
          title="Payout Limit"
          aria-label="Payout Limit"
          aria-current={onPayoutLimit ? "page" : undefined}
          className={`flex shrink-0 items-center gap-1.5 h-9 sm:h-10 rounded-full border px-2 sm:px-2.5 md:px-4 text-sm font-medium whitespace-nowrap transition-colors ${
            onPayoutLimit
              ? "border-primary bg-rose-50 text-primary"
              : "border-gray-300 text-gray-700 hover:border-primary hover:text-primary"
          }`}
        >
          <MdOutlineAccountBalanceWallet size={20} />
          <span className="hidden md:inline">Payout Limit</span>
        </button>
      )}
      {isLoggenIn && (
        <div
          className={`${styles.prof_box_wrap} ${
            !profileOpen && styles.prof_box_hide
          }`}
        >
          <div className={`${styles.prof_box}  w-full`}>
            <div className={`${styles.prof_head}`}>
              <img className="w-[30px]" src={User_Logo} />
              <p className="text-lg ml-3 font-medium opacity-70">
                {`${userName}, ${userRole}`}
              </p>
              <IoClose
                onClick={profileHandler}
                size={30}
                className="absolute right-0 text-primary"
              />
            </div>
            <p className="font-medium underline text-primary">
              <SecureField value={userEmail} type="email" />
            </p>
            {!isTechnician && !isSaleUser && (
              <div className={`${styles.button_wrap}`}>
                <button onClick={handlePayoutLimit}>Payout Limit</button>
              </div>
            )}
            <div className={`${styles.button_wrap}`}>
              <button onClick={handlePwdChange}>Change Password</button>
            </div>
            <div className={`${styles.button_wrap}`}>
              <button onClick={logoutHandler}>Logout</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileBox;
