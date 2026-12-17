import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import NavigateTable from "../../components/NavigateTable/NavigateTable";
import { useSelector } from "react-redux";
import DPFilter from "./DPFilter";
import ExtComps from "./components/ExtComps";
import PDTable from "./components/PDTable";
import { useDevicePickupData, useStoreData } from "./hooks/useDevicePickupData";
import axios from "axios";

const DevicePickupDashboard = () => {
  const LoggedInUser = JSON.parse(sessionStorage.getItem("profile"));

  const token = sessionStorage.getItem("authToken");
  const location = useLocation();
  const userProfile = useSelector((state) => state.user);
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectedData, setSelectedData] = useState([]);
  const [dateValue, setDateValue] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [statusValue, setStatusValue] = useState(() =>
    new URLSearchParams(location.search).get("status") === "Cancelled"
      ? "Cancelled"
      : "",
  );
  const [selectedStatus, setSelectedStatus] = useState("");
  const [errorMsg, setErrorMsg] = useState("successfully updated status");
  const [errorMsg1, setErrorMsg1] = useState(null);
  const [errorMsg2, setErrorMsg2] = useState(null);
  const [successMod, setSuccessMod] = useState(false);
  const [failMod, setFailMode] = useState(false);
  const [confMod, setConfMod] = useState(false);
  const [storeName, setStoreName] = useState(userProfile.selStore);
  const [region, setRegion] = useState(userProfile.selRegion);
  const [currentPage, setCurrentPage] = useState(0);
  const firsttime = useRef(true);
  // Sub Admin: same filters, limited by the backend to the assigned companies.
  const isSuperAdmin = ["Super Admin", "Sub Admin"].includes(LoggedInUser?.role);

  // Extract role for passing down
  const userRole = LoggedInUser?.role;

  const {
    pendingTableData,
    isTableLoaded,
    devicesCount,
    devicesPrice,
    getData,
    setPendingTableData,
    setDevicesCount,
    setDevicesPrice,
    setIsTableLoaded,
  } = useDevicePickupData(token, region, storeName);
  const { storeData, regionData, allStore, getStore, setStoreData } =
    useStoreData(token);

  const getDataBySearch = (page = 0) => {
    setIsTableLoaded(true);
    const config = {
      method: "get",
      url: `${
        import.meta.env.VITE_REACT_APP_ENDPOINT
      }/api/pendingDevices/search?rid=${searchValue}&date=${dateValue}&status=${statusValue}&region=${region}&storeName=${storeName}&page=${page}&limit=10`,
      headers: { Authorization: token },
    };
    axios
      .request(config)
      .then((response) => {
        setPendingTableData([]);
        if (response?.data?.data?.length === 0) {
          setDevicesPrice("0");
          setDevicesCount(0);
        } else {
          setPendingTableData(response.data.data[0]?.documents || []);
          setDevicesPrice(
            response.data.data[0]?.totalPrices?.toString() || "0",
          );
          setDevicesCount(response.data.data[0]?.count || 0);
        }
        setIsTableLoaded(false);
      })
      .catch((error) => {
        setErrorMsg(`Failed to load data`);
        setFailMode(true);
        setIsTableLoaded(false);
      });
  };

  // Refresh the current view (tab + filters) after a status change instead of
  // falling back to the unfiltered pending list.
  const refreshData = () => {
    const isFiltered =
      statusValue || dateValue || searchValue || region || storeName;
    if (currentPage === 0 && !isFiltered) {
      getData(0);
      return;
    }
    getDataBySearch(currentPage);
  };

  useEffect(() => {
    if (firsttime.current) {
      if (statusValue === "Cancelled") {
        getDataBySearch(0);
      } else {
        getData(0);
      }
      getStore();
      firsttime.current = false;
    } else {
      setSelectedIds([]);
      setSelectedRows([]);
      setSelectedData([]);
      setCurrentPage(0);
      getDataBySearch(0);
    }
  }, [statusValue, dateValue, storeName, region, searchValue]);

  // Fetch new page when currentPage changes (skip on first mount — handled above)
  const isFirstPageChange = useRef(true);
  useEffect(() => {
    if (isFirstPageChange.current) {
      isFirstPageChange.current = false;
      return;
    }
    getDataBySearch(currentPage);
  }, [currentPage]);

  return (
    <div className="min-h-screen bg-white pb-8">
      <ExtComps
        successMod={successMod}
        errorMsg={errorMsg}
        errorMsg1={errorMsg1}
        errorMsg2={errorMsg2}
        setSuccessMod={setSuccessMod}
        isTableLoaded={isTableLoaded}
        setIsTableLoaded={setIsTableLoaded}
        failMod={failMod}
        setFailMode={setFailMode}
        confMod={confMod}
        setConfMod={setConfMod}
        setErrorMsg={setErrorMsg}
        setErrorMsg1={setErrorMsg1}
        setErrorMsg2={setErrorMsg2}
        getData={refreshData}
        selectedIds={selectedIds}
        pendingTableData={pendingTableData}
        allStore={allStore}
        storeName={storeName}
        setSelectedIds={setSelectedIds}
        setSelectedData={setSelectedData}
        setSelectedRows={setSelectedRows}
      />
      <NavigateTable
        showCancelled
        cancelledActive={statusValue === "Cancelled"}
        onCancelledClick={() => setStatusValue("Cancelled")}
        onPendingClick={() => setStatusValue("")}
      />
      <div className="flex flex-row justify-end items-center py-1 px-2 font-medium text-sm text-primary">
        Total Device : {devicesCount} | Total Amount :{" "}
        {new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
        }).format(devicesPrice)}
      </div>
      <DPFilter
        setSearchValue={setSearchValue}
        searchValue={searchValue}
        getDataBySearch={getDataBySearch}
        dateValue={dateValue}
        statusValue={statusValue}
        selectedStatus={selectedStatus}
        setStatusValue={setStatusValue}
        setDateValue={setDateValue}
        setRegion={setRegion}
        region={region}
        regionData={regionData}
        storeName={storeName}
        setStoreName={setStoreName}
        allStore={allStore}
        setStoreData={setStoreData}
        storeData={storeData}
        pendingTableData={pendingTableData}
        setSelectedStatus={setSelectedStatus}
        getData={getData}
        isSuperAdmin={isSuperAdmin}
      />
      <PDTable
        pendingTableData={pendingTableData}
        setSelectedData={setSelectedData}
        setSelectedIds={setSelectedIds}
        setSelectedRows={setSelectedRows}
        selectedData={selectedData}
        selectedRows={selectedRows}
        selectedStatus={selectedStatus}
        selectedIds={selectedIds}
        setConfMod={setConfMod}
        setErrorMsg={setErrorMsg}
        setErrorMsg1={setErrorMsg1}
        setErrorMsg2={setErrorMsg2}
        setFailMode={setFailMode}
        setSelectedStatus={setSelectedStatus}
        setIsTableLoaded={setIsTableLoaded}
        setSuccessMod={setSuccessMod}
        getData={refreshData}
        userRole={userRole}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalCount={devicesCount}
      />
    </div>
  );
};

export default DevicePickupDashboard;
