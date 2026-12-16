import React, { useEffect, useState } from "react";
import User_Logo from "../../assets/User_Logo.jpg";
import AdminNavbar from "../../components/Admin_Navbar";
import SideMenu from "../../components/SideMenu";
import { MdModeEditOutline } from "react-icons/md";
import axios from "axios";
import styles from "./Profile.module.css";
import { BeatLoader } from "react-spinners";

const Profile = () => {
  const storedProfile = JSON.parse(sessionStorage.getItem("profile")) || {};
  const authToken = sessionStorage.getItem("authToken");
  const [sideMenu, setsideMenu] = useState(false);
  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    website: "",
    companyName: "",
    address: "",
    managerName: "",
    pincode: "",
    email: "",
    phoneNumber: "",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState("");
  const [isTableLoaded, setIsTableLoaded] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setProfile({
      firstName: storedProfile?.firstName || "",
      lastName: storedProfile?.lastName || "",
      website: storedProfile?.website || "",
      companyName: storedProfile?.companyName || "",
      address: storedProfile?.address || "",
      managerName: storedProfile?.managerName || "",
      pincode: storedProfile?.pincode || "",
      email: storedProfile?.email || "",
      phoneNumber: storedProfile?.phoneNumber || "",
    });
    console.log(storedProfile?.profileImage);
    setProfileImage(storedProfile?.profileImage || "");
  }, []);

  useEffect(() => {
    if (errorMsg !== "") {
      const timeoutId = setTimeout(() => {
        setErrorMsg("");
      }, 5000);
      return () => clearTimeout(timeoutId);
    } else {
      return () => {};
    }
  }, [errorMsg]);

  const handleUploadButtonClick = (e) => {
    e.preventDefault();
    document.getElementById("fileInput").click();
  };

  //upload image
  const handleFileInputChange = async (e) => {
    setIsTableLoaded(true);
    const file = e.target.files[0];
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg("File size must be less than 2MB");
      setIsTableLoaded(false);
      return;
    }
    const formData = new FormData();
    formData.append("Profileimage", file);
    try {
      const response = await axios.post(
        `${
          import.meta.env.VITE_REACT_APP_ENDPOINT
        }/api/profile/user/upload/Profile_image`,
        formData,
        {
          headers: {
            authorization: `${authToken}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      if (response.status === 200) {
        storedProfile.profileImage = response.data.profileImageLink;
        sessionStorage.setItem("profile", JSON.stringify(storedProfile));
        setProfileImage(response.data.profileImageLink);
        setIsTableLoaded(false);
        setErrorMsg("Successfully uploaded profile image");
        handleEditClick();
      }
    } catch (error) {
      console.error(
        "An error occurred while uploading the profile image:",
        error
      );
      setIsTableLoaded(false);
      setErrorMsg("Failed to upload profile image");
    }
  };

  // delte image
  const Deleteimage = async (e) => {
    e.preventDefault();
    setIsTableLoaded(true);
    try {
      const response = await axios.delete(
        `${
          import.meta.env.VITE_REACT_APP_ENDPOINT
        }/api/profile/user/delete/Profile_image`,
        {
          headers: {
            authorization: `${authToken}`,
          },
        }
      );
      if (response.status === 200) {
        storedProfile.profileImage = null;
        sessionStorage.setItem("profile", JSON.stringify(storedProfile));

        setProfileImage(null);
        setIsTableLoaded(false);
        setErrorMsg("Successfully deleted profile image");
        handleEditClick();
      } else {
        console.log("Failed to upload profile image");
        setIsTableLoaded(false);
        setErrorMsg("Failed to delete profile image");
      }
    } catch (error) {
      console.error(
        "An error occurred while uploading the profile image:",
        error
      );
      setIsTableLoaded(false);
      setErrorMsg("Failed to delete profile image");
    }
  };

  const handleEditClick = () => {
    setIsEditing(!isEditing);
  };

  const handleInputChange = (event) => {
    setProfile({
      ...profile,
      [event.target.name]: event.target.value,
    });
  };

  const handleSaveClick = async (event) => {
    setIsTableLoaded(true);
    event.preventDefault();
    for (const key in profile) {
      if (profile[key].trim().length === 0) {
        setIsTableLoaded(false);
        setErrorMsg("Please fill all the fields.");
        return;
      }
    }
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/profile/user/edit`,
        profile,
        {
          headers: {
            authorization: `${authToken}`,
          },
        }
      );
      if (response.status === 200) {
        console.log("Profile updated successfully");
        sessionStorage.setItem("profile", JSON.stringify(response.data.user));
        setIsEditing(false);
        setIsTableLoaded(false);
        setErrorMsg("Profile updated successfully");
      }
    } catch (error) {
      console.error("An error occurred while updating the profile:", error);
      setIsTableLoaded(false);
      setErrorMsg("Failed to update profile");
    }
  };

  return (
    <div className="min-h-screen  pb-8 bg-[#F5F4F9] ">
      {isTableLoaded && (
        <div className="fixed top-0 left-0 z-50 flex items-center justify-center w-full h-full bg-black bg-opacity-50">
          <BeatLoader color="var(--primary-color)" loading={isTableLoaded} size={15} />
        </div>
      )}
      <div className="navbar">
        <AdminNavbar setsideMenu={setsideMenu} sideMenu={sideMenu} />
        <SideMenu setsideMenu={setsideMenu} sideMenu={sideMenu} />
      </div>
      <ProfileDetail
        errorMsg={errorMsg}
        profileImage={profileImage}
        isEditing={isEditing}
        handleUploadButtonClick={handleUploadButtonClick}
        handleFileInputChange={handleFileInputChange}
        Deleteimage={Deleteimage}
        handleEditClick={handleEditClick}
        profile={profile}
        handleInputChange={handleInputChange}
        handleSaveClick={handleSaveClick}
      />
    </div>
  );
};

const ProfileDetail = ({
  errorMsg,
  profileImage,
  isEditing,
  handleUploadButtonClick,
  handleFileInputChange,
  Deleteimage,
  handleEditClick,
  profile,
  handleInputChange,
  handleSaveClick,
}) => {
  return (
    <div
      style={{
        boxShadow:
          "rgba(0, 0, 0, 0.3) 0px 0px 10px, rgba(0, 0, 0, 0.1) 0px 5px 12px",
      }}
      className="mx-3 mt-4 flex w-auto max-w-[900px] flex-col items-center justify-center bg-white px-4 py-4 sm:mx-auto sm:px-6"
    >
      <div className="w-full">
        <div className="flex flex-col justify-center items-center">
          <p className="text-2xl font-bold sm:text-4xl">Profile</p>
          <p className="font-medium text-primary">{errorMsg}</p>
        </div>
        <form className="flex w-full max-w-[800px] mx-auto flex-col gap-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="right flex flex-col items-center gap-2 sm:flex-row sm:items-end">
              <div className="flex h-[100px] w-[100px] shrink-0 items-center justify-center">
                <img
                  className="h-[90%] w-[90%] rounded-full"
                  src={profileImage ? profileImage : User_Logo}
                  alt="img"
                />
              </div>
              {isEditing && (
                <div className="flex flex-col items-center justify-end gap-2 pb-2 sm:items-start">
                  <button
                    onClick={handleUploadButtonClick}
                    className={styles.prof_button}
                  >
                    Upload New Picture
                  </button>
                  <input
                    id="fileInput"
                    type="file"
                    style={{ display: "none" }}
                    accept=".jpg, .jpeg, .png"
                    onChange={handleFileInputChange}
                  />
                  {profileImage && (
                    <button
                      onClick={Deleteimage}
                      className={styles.prof_button2}
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
            <div className="left flex justify-center sm:justify-end">
              {!isEditing && (
                <button
                  onClick={handleEditClick}
                  className={styles.prof_button}
                >
                  <MdModeEditOutline />
                  Edit
                </button>
              )}
            </div>
          </div>
          <div className="flex w-full flex-col gap-4 sm:flex-row">
            <ProfileDetailLabel
              spanText={"First Name"}
              profileValue={profile.firstName}
              inputName={"firstName"}
              handleInputChange={handleInputChange}
              isEditing={isEditing}
            />
            <ProfileDetailLabel
              spanText={"Last Name"}
              profileValue={profile.lastName}
              inputName={"lastName"}
              handleInputChange={handleInputChange}
              isEditing={isEditing}
            />
          </div>
          <div className="flex w-full flex-col gap-4 sm:flex-row">
            <ProfileDetailLabel
              spanText={"Email"}
              profileValue={profile.email}
              inputName={"email"}
              handleInputChange={handleInputChange}
              isEditing={isEditing}
            />
            <ProfileDetailLabel
              spanText={"Website"}
              profileValue={profile.website}
              inputName={"website"}
              handleInputChange={handleInputChange}
              isEditing={isEditing}
            />
          </div>
          <div className="flex w-full flex-col gap-4 sm:flex-row">
            <ProfileDetailLabel
              spanText={"Contact Number"}
              profileValue={profile.phoneNumber}
              inputName={"phoneNumber"}
              handleInputChange={handleInputChange}
              isEditing={isEditing}
            />
            <ProfileDetailLabel
              spanText={"Company Name"}
              profileValue={profile.companyName}
              inputName={"companyName"}
              handleInputChange={handleInputChange}
              isEditing={isEditing}
            />
          </div>
          <div className="flex w-full flex-col gap-4 sm:flex-row">
            <ProfileDetailLabel
              spanText={"Address"}
              profileValue={profile.address}
              inputName={"address"}
              handleInputChange={handleInputChange}
              isEditing={isEditing}
            />
            <ProfileDetailLabel
              spanText={"Manager Name"}
              profileValue={profile.managerName}
              inputName={"managerName"}
              handleInputChange={handleInputChange}
              isEditing={isEditing}
            />
          </div>
          <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-end">
            <ProfileDetailLabel
              spanText={"Pin Code"}
              profileValue={profile.pincode}
              inputName={"pincode"}
              handleInputChange={handleInputChange}
              isEditing={isEditing}
            />
            {isEditing && (
              <div className="mt-2 flex w-full flex-col-reverse gap-2 sm:mt-8 sm:w-1/2 sm:flex-row">
                <button
                  className={styles.prof_button}
                  onClick={handleSaveClick}
                >
                  Save Changes
                </button>
                <button
                  className={styles.prof_button2}
                  onClick={handleEditClick}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

const ProfileDetailLabel = ({
  spanText,
  profileValue,
  inputName,
  handleInputChange,
  isEditing,
}) => {
  return (
    <label className="flex w-full flex-col gap-2 sm:w-1/2">
      <span className="text-base font-medium sm:text-xl">{spanText}</span>
      <input
        className="rounded-lg border-2 px-2 py-2 outline-none"
        type="text"
        name={inputName}
        value={profileValue}
        onChange={handleInputChange}
        disabled={!isEditing}
        required
      />
    </label>
  );
};

export default Profile;
