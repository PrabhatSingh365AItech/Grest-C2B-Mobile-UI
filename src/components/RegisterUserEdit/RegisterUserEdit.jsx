import React, { useEffect, useState, useRef } from "react";
import { BeatLoader } from "react-spinners";
import axios from "axios";
import { IoClose } from "react-icons/io5";
import { FaAngleDown } from "react-icons/fa6";
import { USER_ROLES } from "../../constants/roleConstants";
import { CompanyChecklist } from "../../pages/RegisterUser/UserForm";
import {
  ChangeReasonFields,
  ConfirmChangesModal,
} from "../ChangeAudit/ChangeAudit";
import {
  apiErrorMessage,
  describeChanges,
  reasonError,
  todayInIndia,
} from "../ChangeAudit/changeAuditHelpers";

// Id text of a value that may be an id string, a populated document
// ({ _id }), an extended-JSON id ({ $oid }) or a serialised ObjectId
// ({ buffer: {0..11} }). Never returns "[object Object]": an object that is
// none of these gives "".
const idOf = (value) => {
  if (!value) {
    return "";
  }
  if (typeof value !== "object") {
    return String(value);
  }
  if (value._id) {
    return idOf(value._id);
  }
  if (value.$oid) {
    return String(value.$oid);
  }
  if (typeof value.toHexString === "function") {
    return value.toHexString();
  }
  const bytes = value.buffer && typeof value.buffer === "object" ? Object.values(value.buffer) : [];
  if (bytes.length === 12) {
    return bytes.map((byte) => Number(byte).toString(16).padStart(2, "0")).join("");
  }
  return "";
};

// Ids as unique, non-empty strings.
const uniqueIds = (values) => [...new Set((values || []).map(idOf).filter(Boolean))];
const MOVE_FIELDS = ["companyId", "storeId", "assignedStores"];

// Form values as first loaded, to compare against when saving.
const initialFormData = (userData) => {
  const initialData = { ...userData };
  // The backend might return assignedStores as [{}] due to aggregation quirks.
  // We should reconstruct the array of IDs using the populated assignedStoresData.
  if (initialData.assignedStoresData && Array.isArray(initialData.assignedStoresData)) {
    initialData.assignedStores = initialData.assignedStoresData.map((store) => store._id);
  } else {
    initialData.assignedStores = initialData.assignedStores || [];
  }
  initialData.assignedStores = initialData.assignedStores.map(idOf).filter(Boolean);
  initialData.storeId = idOf(initialData.storeId);
  initialData.companyId = idOf(initialData.companyId);
  // Sub Admin companies: like assignedStores, read the ids from the looked-up
  // companies when the API sent them (the raw id list can arrive as objects).
  initialData.assignedCompanies = uniqueIds(
    Array.isArray(initialData.assignedCompaniesData) && initialData.assignedCompaniesData.length
      ? initialData.assignedCompaniesData
      : initialData.assignedCompanies
  );
  initialData.grestMember = Boolean(initialData.grestMember);
  // Every user is active unless turned off (older users have no status).
  initialData.status = initialData.status !== false;
  return initialData;
};

const defaultRoles = [
  "Super Admin",
  "Sub Admin",
  "Company Admin",
  "Admin Manager",
  "Technician",
  "Sale User",
  "Manager",
  "Store Admin",
  "Accounts User",
  "Super_Admin_Unicorn",
  "Admin_Manager_Unicorn",
];

const configuredRoles = import.meta.env.VITE_REACT_APP_ROLES
  ? import.meta.env.VITE_REACT_APP_ROLES.split(",").map((item) => item.trim())
  : defaultRoles;
const role = [
  ...new Set([
    ...configuredRoles,
    "Manager",
    "Store Admin",
    "Accounts User",
    "Sub Admin",
  ]),
];

// Roles only Super Admin may give (they reach more than one company).
const SUPER_ADMIN_ONLY_ROLES = [
  USER_ROLES.SUPER_ADMIN,
  USER_ROLES.SUB_ADMIN,
  USER_ROLES.ACCOUNTS_USER,
];

/* -------------------- Helper Functions (Extracted) -------------------- */

// Filter roles based on logged-in user
const getFilteredRoles = (isSuperAdmin, isCompanyAdmin, isAdminManager, isSubAdmin) => {
  if (isSuperAdmin) {
    // Super Admin can see all roles except Technician
    return role.filter((r) => r !== USER_ROLES.TECHNICIAN);
  } else if (isSubAdmin) {
    // Every company role, inside the companies assigned to the Sub Admin.
    return role.filter(
      (r) =>
        !SUPER_ADMIN_ONLY_ROLES.includes(r) &&
        r !== USER_ROLES.SUPER_ADMIN_UNICORN &&
        r !== USER_ROLES.ADMIN_MANAGER_UNICORN
    );
  } else if (isCompanyAdmin) {
    // Accounts User sees every company, so only Super Admin can assign it.
    // Company Admin can only see: Admin Manager, Technician, Sale User
    return role.filter(
      (r) =>
        r === USER_ROLES.ADMIN_MANAGER ||
        r === USER_ROLES.MANAGER ||
        r === USER_ROLES.STORE_ADMIN ||
        r === USER_ROLES.TECHNICIAN ||
        r === USER_ROLES.SALE_USER
    );
  } else if (isAdminManager) {
    // Admin Manager can only see: Technician, Sale User
    return role.filter(
      (r) => r === USER_ROLES.TECHNICIAN || r === USER_ROLES.SALE_USER
    );
  }
  return [];
};

const getSelectedStoresDisplay = (formData, storeData) => {
  const selectedCount = (formData.assignedStores || []).length;
  if (selectedCount === 0) {
    return "Select Stores";
  }
  if (selectedCount === 1) {
    const store = storeData.find((s) => s._id === formData.assignedStores[0]);
    return store ? `${store.storeName} - ${store.region}` : "Select Stores";
  }
  return `${selectedCount} stores selected`;
};

// Active / Inactive switch. An inactive user cannot log in until made
// active again.
const AccountStatusField = ({ active, onChange }) => (
  <div className="flex w-full flex-col gap-2 sm:w-[70%]">
    <span className="font-medium text-base sm:text-xl">Account status</span>
    <div
      role="radiogroup"
      aria-label="Account status"
      className="grid w-full grid-cols-2 gap-1 rounded-lg border-2 p-1 sm:inline-flex sm:w-auto sm:self-start"
    >
      {[
        [true, "Active"],
        [false, "Inactive"],
      ].map(([value, label]) => {
        const selected = active === value;
        const tone = value
          ? "bg-green-600 text-white"
          : "bg-red-600 text-white";
        return (
          <button
            key={label}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(value)}
            className={`rounded-md px-6 py-2 text-sm font-medium transition-colors ${
              selected ? tone : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
    <p className="text-xs text-gray-500 sm:text-sm">
      {active
        ? "The user can log in and use the app."
        : "The user is signed out and cannot log in until made active again."}
    </p>
  </div>
);

// Roles that work across several stores, and roles with no store at all.
const MULTI_STORE_ROLES = [USER_ROLES.ADMIN_MANAGER, USER_ROLES.MANAGER, USER_ROLES.TECHNICIAN];
const NO_STORE_ROLES = [
  USER_ROLES.SUPER_ADMIN,
  USER_ROLES.SUB_ADMIN,
  USER_ROLES.COMPANY_ADMIN,
  USER_ROLES.ACCOUNTS_USER,
];

// Store fields of the update, by role: assigned stores, one store, or none.
const addStoreFields = (payload, formData) => {
  if (MULTI_STORE_ROLES.includes(formData.role)) {
    payload.assignedStores = formData.assignedStores || [];
    payload.storeId = "";
  } else if (!NO_STORE_ROLES.includes(formData.role)) {
    payload.storeId = formData.storeId || "";
    payload.assignedStores = [];
  } else {
    payload.storeId = "";
    payload.assignedStores = [];
  }
};

// The update sent to the server.
const buildUpdatePayload = (formData, companyId, includeCompanies) => {
  const payload = {
    userID: formData._id,
    firstName: formData.firstName,
    lastName: formData.lastName,
    email: formData.email,
    phoneNumber: formData.phoneNumber,
    companyId,
    grestMember: formData.grestMember,
    status: formData.status !== false,
    role: formData.role,
    city: formData.city,
    address: formData.address,
  };
  // Sub Admin: only Super Admin sees this; the backend checks it again.
  if (includeCompanies) {
    payload.assignedCompanies = uniqueIds(formData.assignedCompanies);
  }
  addStoreFields(payload, formData);
  return payload;
};

// Fields shown in the "confirm changes" list, with how each value reads.
const changeFields = (companyName, storeName) => [
  ["firstName", "First name"],
  ["lastName", "Last name"],
  ["email", "Email"],
  ["phoneNumber", "Mobile number"],
  ["companyId", "Company", companyName],
  ["role", "Role"],
  ["storeId", "Store", storeName],
  ["assignedStores", "Assigned stores", (ids) => (ids || []).map(storeName)],
  ["assignedCompanies", "Sub Admin companies", (ids) => (ids || []).map(companyName)],
  ["grestMember", "GREST member"],
  ["status", "Account status", (value) => (value === false ? "Inactive" : "Active")],
  ["city", "City"],
  ["address", "Address"],
];

// Changes that sign the user out: a move, a new role, new Sub Admin
// companies or a new account status.
const SESSION_FIELDS = [...MOVE_FIELDS, "role", "assignedCompanies", "status"];

// Whether the pending changes touch any of these fields.
const changesTouch = (pending, fields) =>
  Boolean(pending && pending.changes.some((change) => fields.includes(change.field)));

// Full-screen spinner while loading or saving.
const LoadingOverlay = () => (
  <div className="fixed top-0 left-0 z-50 flex items-center justify-center w-full h-full bg-black bg-opacity-50">
    <BeatLoader color="var(--primary-color)" loading size={15} />
  </div>
);

const MOVE_WARNING =
  "The user moves to the new company/store: they get only the new access, " +
  "and their old leads stay with the old company/store. ";

// Warning in the confirm popup when the change signs the user out.
const sessionWarning = (endsSession, isMove) => {
  if (!endsSession) {
    return undefined;
  }
  const movePart = isMove ? MOVE_WARNING : "";
  return `${movePart}They will be signed out and must sign in again.`;
};

const RegisterUserEdit = ({ userData, setEditBoxOpen, setEditSuccess }) => {
  const token = sessionStorage.getItem("authToken");
  const LoggedInUser = JSON.parse(sessionStorage.getItem("profile"));
  const isSuperAdmin = LoggedInUser?.role === USER_ROLES.SUPER_ADMIN;
  const isSubAdmin = LoggedInUser?.role === USER_ROLES.SUB_ADMIN;
  const isCompanyAdmin = LoggedInUser?.role === USER_ROLES.COMPANY_ADMIN;
  const isAdminManager = LoggedInUser?.role === USER_ROLES.ADMIN_MANAGER;

  const [isGrest, setIsGrest] = useState(userData.grestMember ? "yes" : "no");
  const [isTableLoaded, setIsTableLoaded] = useState(false);
  const [original] = useState(() => initialFormData(userData));
  const [formData, setFormData] = useState(() => initialFormData(userData));
  const [apiMessage, setApiMessage] = useState("");
  const [storeData, setStoreData] = useState([]);
  const [companyData, setCompanyData] = useState([]);
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(null);
  // Names of every store seen, so a move shows old and new store names.
  const knownStores = useRef(new Map());
  // Company Admin / Admin Manager: store, reporting manager and contact only.
  const isLimitedEditor = !isSuperAdmin && !isSubAdmin;

  const getStore = async () => {
    if (!formData.companyId) {
      return;
    }
    setIsTableLoaded(true);
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/store/findAll`,
        {
          headers: { Authorization: token },
          params: { companyId: formData.companyId },
        }
      );
      const stores = response.data.result || [];
      stores.forEach((store) =>
        knownStores.current.set(String(store._id), `${store.storeName}, ${store.region}`)
      );
      setStoreData(stores);
    } catch (error) {
      console.log(error);
      setStoreData([]);
    } finally {
      setIsTableLoaded(false);
    }
  };

  // Super Admin: every company. Sub Admin: the backend returns only the
  // companies assigned to them.
  const getCompany = async () => {
    if (!isSuperAdmin && !isSubAdmin) {
      return;
    }
    setIsTableLoaded(true);
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/company/findAll`,
        { headers: { Authorization: token }, params: { limit: 1000 } }
      );
      setCompanyData(response.data.result || []);
    } catch (error) {
      console.log(error);
    } finally {
      setIsTableLoaded(false);
    }
  };

  useEffect(() => {
    // Set company ID for Company Admin/Admin Manager automatically
    if ((isCompanyAdmin || isAdminManager) && LoggedInUser?.companyId) {
      setFormData((prev) => ({ ...prev, companyId: LoggedInUser.companyId }));
    }
  }, []);

  useEffect(() => {
    getCompany();
  }, []);

  useEffect(() => {
    getStore();
  }, [formData.companyId]);

  const closeHandler = () => {
    setEditBoxOpen(false);
  };

  useEffect(() => {
    setFormData({
      ...formData,
      grestMember: isGrest === "yes",
    });
  }, [isGrest]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === "checkbox" ? checked : value;

    // A new role or a new company: the old stores do not apply any more.
    if (name === "role" || name === "companyId") {
      setFormData({
        ...formData,
        [name]: newValue,
        assignedStores: [],
        storeId: "",
      });
    } else {
      setFormData({
        ...formData,
        [name]: newValue,
      });
    }
  };

  const storeName = (id) => knownStores.current.get(String(id)) || id;
  // Company name for an id: from the company list, else from the user's own
  // assigned companies (if the list has not loaded), else the id itself.
  const companyName = (id) => {
    const key = idOf(id);
    const company =
      companyData.find((item) => idOf(item._id) === key) ||
      (userData.assignedCompaniesData || []).find((item) => idOf(item._id) === key);
    return company?.name || key || "—";
  };

  const submitHandler = (event) => {
    event.preventDefault();
    const isSubAdminUser = formData.role === USER_ROLES.SUB_ADMIN;
    if (isSubAdminUser && !(formData.assignedCompanies || []).length) {
      setApiMessage("Please tick at least one company for the Sub Admin");
      return;
    }
    const missingReason = reasonError(reason);
    if (missingReason) {
      setApiMessage(missingReason);
      return;
    }

    // For Company Admin/Admin Manager, ensure their company ID is used
    const finalCompanyId =
      isCompanyAdmin || isAdminManager
        ? LoggedInUser.companyId
        : formData.companyId;

    const payload = buildUpdatePayload(formData, finalCompanyId, isSuperAdmin && isSubAdminUser);
    const changes = describeChanges(original, payload, changeFields(companyName, storeName));
    if (!changes.length) {
      setApiMessage("No changes to save");
      return;
    }
    setApiMessage("");
    setPending({ payload, changes });
  };

  const pendingIsMove = changesTouch(pending, MOVE_FIELDS);
  const pendingEndsSession = changesTouch(pending, SESSION_FIELDS);

  const saveConfirmed = () => {
    const { payload } = pending;
    setPending(null);
    setIsTableLoaded(true);
    axios
      .put(
        `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/userregistry/update`,
        {
          ...payload,
          reason: reason.trim(),
          effectiveDate: todayInIndia(),
          confirmed: true,
        },
        { headers: { Authorization: token, "Content-Type": "application/json" } }
      )
      .then((response2) => {
        setIsTableLoaded(false);
        setApiMessage(response2.data.msg);
        setEditSuccess(true);
      })
      .catch((error) => {
        setIsTableLoaded(false);
        setApiMessage(apiErrorMessage(error, "Failed to update user"));
      });
  };

  return (
    <div style={{ height: "100vh", overflowY: "auto" }}>
      <ConfirmChangesModal
        open={Boolean(pending)}
        title={pendingIsMove ? "Confirm moving this user" : "Confirm changes"}
        changes={pending ? pending.changes : []}
        reason={reason.trim()}
        warning={sessionWarning(pendingEndsSession, pendingIsMove)}
        onConfirm={saveConfirmed}
        onCancel={() => setPending(null)}
      />
      {isTableLoaded && <LoadingOverlay />}
      <RegisterUserEditForm
        closeHandler={closeHandler}
        submitHandler={submitHandler}
        formData={formData}
        setFormData={setFormData}
        handleChange={handleChange}
        isGrest={isGrest}
        setIsGrest={setIsGrest}
        companyData={companyData}
        storeData={storeData}
        response={apiMessage}
        isSuperAdmin={isSuperAdmin}
        isSubAdmin={isSubAdmin}
        isCompanyAdmin={isCompanyAdmin}
        isAdminManager={isAdminManager}
        isLimitedEditor={isLimitedEditor}
        reason={reason}
        setReason={setReason}
      />
    </div>
  );
};

const RegisterUserEditForm = ({
  closeHandler,
  submitHandler,
  formData,
  setFormData,
  handleChange,
  isGrest,
  setIsGrest,
  companyData,
  storeData,
  response,
  isSuperAdmin,
  isSubAdmin,
  isCompanyAdmin,
  isAdminManager,
  isLimitedEditor,
  reason,
  setReason,
}) => {
  return (
    <div
      style={{
        boxShadow:
          "rgba(0, 0, 0, 0.3) 0px 0px 10px, rgba(0, 0, 0, 0.1) 0px 5px 12px",
      }}
      className="items-center bg-white w-full max-w-[900px] flex py-6 sm:py-8 px-3 sm:px-4 md:px-0 mx-auto mt-4 justify-center flex-col"
    >
      <RegisterUserEditSub
        closeHandler={closeHandler}
        submitHandler={submitHandler}
        formData={formData}
        setFormData={setFormData}
        handleChange={handleChange}
        storeData={storeData}
        companyData={companyData}
        isGrest={isGrest}
        setIsGrest={setIsGrest}
        response={response}
        isSuperAdmin={isSuperAdmin}
        isSubAdmin={isSubAdmin}
        isCompanyAdmin={isCompanyAdmin}
        isAdminManager={isAdminManager}
        isLimitedEditor={isLimitedEditor}
        reason={reason}
        setReason={setReason}
      />
    </div>
  );
};

const FormFields = ({ formData, handleChange, companyData, isSuperAdmin, isSubAdmin, isLimitedEditor }) => (
  <>
    <label className="flex flex-col gap-2 w-full sm:w-[70%]">
      <span className="font-medium text-base sm:text-xl">First name*</span>
      <input
        id="firstName"
        name="firstName"
        className="border-2 px-2 py-2 rounded-lg outline-none"
        placeholder="Enter first name"
        value={formData.firstName}
        onChange={handleChange}
        type="text"
        required
      />
    </label>
    <label className="flex flex-col gap-2 w-full sm:w-[70%]">
      <span className="font-medium text-base sm:text-xl">Last name</span>
      <input
        name="lastName"
        id="lastName"
        placeholder="Enter last name"
        value={formData.lastName}
        className="border-2 px-2 py-2 rounded-lg outline-none"
        onChange={handleChange}
        type="text"
      />
    </label>
    <label className="flex flex-col gap-2 w-full sm:w-[70%]">
      <span className="text-base sm:text-xl font-medium">Email*</span>
      <input
        name="email"
        id="email"
        minLength={5}
        placeholder="Enter your email address"
        className={`border-2 px-2 py-2 rounded-lg  outline-none ${isLimitedEditor ? "bg-gray-100 cursor-not-allowed" : ""}`}
        value={formData.email}
        onChange={handleChange}
        type="email"
        required
        readOnly={isLimitedEditor}
        title={isLimitedEditor ? "Only Super Admin or Sub Admin can change the email" : undefined}
      />
    </label>
    <label className="flex flex-col w-full sm:w-[70%] gap-2 ">
      <span className="font-medium text-base sm:text-xl">Mobile Number*</span>
      <input
        name="phoneNumber"
        id="phoneNumber"
        minLength={10}
        placeholder="Enter 10-digit mobile number"
        value={formData.phoneNumber}
        onChange={handleChange}
        className="border-2 px-2 py-2 rounded-lg  outline-none"
        type="number"
        required
      />
    </label>
    {(isSuperAdmin || isSubAdmin) && formData.role !== USER_ROLES.SUB_ADMIN && (
      <label className="flex flex-col w-full sm:w-[70%] gap-2">
        <span className="font-medium text-base sm:text-xl">Company*</span>
        <select
          id="companyId"
          name="companyId"
          value={formData.companyId}
          className="outline-none text-base border-2 px-2 py-2 rounded-lg"
          onChange={handleChange}
          required
        >
          <option value="">Select Company</option>
          {companyData.map((company) => (
            <option key={company._id} value={company._id}>
              {company.name} ({company.companyCode})
            </option>
          ))}
        </select>
      </label>
    )}
  </>
);

const StoreFields = ({
  formData,
  handleChange,
  storeData,
  showStoreDropdown,
  setShowStoreDropdown,
  handleStoreToggle,
  dropdownRef,
  isSuperAdmin,
  isSubAdmin,
  isCompanyAdmin,
  isAdminManager,
}) => {
  const canPickStores = isSuperAdmin || isSubAdmin || isCompanyAdmin || isAdminManager;
  const showAssignedStores =
    canPickStores &&
    (formData.role === USER_ROLES.ADMIN_MANAGER ||
      formData.role === USER_ROLES.MANAGER ||
      formData.role === USER_ROLES.TECHNICIAN);

  const showSingleStore =
    canPickStores &&
    formData.role &&
    formData.role !== USER_ROLES.ADMIN_MANAGER &&
    formData.role !== USER_ROLES.MANAGER &&
    formData.role !== USER_ROLES.TECHNICIAN &&
    formData.role !== USER_ROLES.SUPER_ADMIN &&
    formData.role !== USER_ROLES.SUB_ADMIN &&
    formData.role !== USER_ROLES.COMPANY_ADMIN &&
    formData.role !== USER_ROLES.ACCOUNTS_USER;

  if (showAssignedStores) {
    return (
      <div className="flex flex-col w-full sm:w-[70%] gap-2">
        <span className="font-medium text-base sm:text-xl">Assigned Stores*</span>
        <div className="relative" ref={dropdownRef}>
          <div
            onClick={() => setShowStoreDropdown(!showStoreDropdown)}
            className="outline-none text-base border-2 px-2 py-2 rounded-lg cursor-pointer flex justify-between items-center"
          >
            <span>{getSelectedStoresDisplay(formData, storeData)}</span>
            <FaAngleDown
              className={`${showStoreDropdown && "rotate-180"}`}
              size={17}
            />
          </div>
          {showStoreDropdown && (
            <div className="absolute z-10 w-full mt-1 bg-white border-2 rounded-lg shadow-lg max-h-60 overflow-y-auto">
              {storeData.length > 0 ? (
                storeData.map((store) => (
                  <label
                    key={store._id}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={(formData.assignedStores || []).includes(
                        store._id
                      )}
                      onChange={() => handleStoreToggle(store._id)}
                      className="cursor-pointer"
                    />
                    <span>{`${store.storeName} - ${store.region}`}</span>
                  </label>
                ))
              ) : (
                <div className="px-3 py-2 text-gray-500">
                  No stores available
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (showSingleStore) {
    return (
      <label className="flex flex-col w-full sm:w-[70%] gap-2">
        <span className="font-medium text-base sm:text-xl">Store Name*</span>
        <select
          id="storeId"
          name="storeId"
          value={formData.storeId}
          className="outline-none text-base border-2 px-2 py-2 rounded-lg"
          onChange={handleChange}
          required
        >
          <option value="">None</option>
          {storeData.map((item) => (
            <option value={item._id} key={item._id}>
              {`${item.storeName}, ${item.region}`}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return null;
};

const RegisterUserEditSub = ({
  closeHandler,
  submitHandler,
  formData,
  setFormData,
  handleChange,
  storeData,
  companyData,
  isGrest,
  setIsGrest,
  response,
  isSuperAdmin,
  isSubAdmin,
  isCompanyAdmin,
  isAdminManager,
  isLimitedEditor,
  reason,
  setReason,
}) => {
  const [showStoreDropdown, setShowStoreDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowStoreDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleStoreToggle = (storeId) => {
    const currentStores = formData.assignedStores || [];
    const updatedStores = currentStores.includes(storeId)
      ? currentStores.filter((id) => id !== storeId)
      : [...currentStores, storeId];
    setFormData({ ...formData, assignedStores: updatedStores });
  };

  const filteredRoles = getFilteredRoles(
    isSuperAdmin,
    isCompanyAdmin,
    isAdminManager,
    isSubAdmin
  );

  return (
    <div className="flex flex-col w-full min-w-0">
      <div className="mb-6 relative flex flex-col gap-2 border-b-2 mr-4 pb-2 ml-4 sm:mr-6 sm:ml-6 md:mr-10 md:ml-10">
        <IoClose
          size={35}
          onClick={closeHandler}
          className="absolute right-0 text-primary transition ease hover:rotate-[360deg] duration-500"
        />
        <p className="text-2xl sm:text-3xl md:text-4xl font-bold">Update User Details</p>
        <p className="text-base sm:text-lg">All fields marked with * are required</p>
      </div>
      <form className="ml-4 sm:ml-6 md:ml-10 flex flex-col gap-4" onSubmit={submitHandler}>
        <FormFields
          formData={formData}
          handleChange={handleChange}
          companyData={companyData}
          isSuperAdmin={isSuperAdmin}
          isSubAdmin={isSubAdmin}
          isLimitedEditor={isLimitedEditor}
        />
        <StoreFields
          formData={formData}
          handleChange={handleChange}
          storeData={storeData}
          showStoreDropdown={showStoreDropdown}
          setShowStoreDropdown={setShowStoreDropdown}
          handleStoreToggle={handleStoreToggle}
          dropdownRef={dropdownRef}
          isSuperAdmin={isSuperAdmin}
          isSubAdmin={isSubAdmin}
          isCompanyAdmin={isCompanyAdmin}
          isAdminManager={isAdminManager}
        />
        {isLimitedEditor ? (
          <label className="flex w-full sm:w-[70%] flex-col gap-2">
            <span className="font-medium text-base sm:text-xl">Role</span>
            <input
              value={formData.role || ""}
              readOnly
              title="Only Super Admin or Sub Admin can change the role"
              className="border-2 px-2 py-2 rounded-lg outline-none bg-gray-100 cursor-not-allowed"
            />
          </label>
        ) : (
        <label className="flex w-full sm:w-[70%] flex-col gap-2">
          <span className="font-medium text-base sm:text-xl">Role*</span>
          <select
            id="role"
            className="outline-none text-base border-2 px-2 py-2 rounded-lg"
            name="role"
            value={formData.role}
            onChange={handleChange}
            required
          >
            <option value="">None</option>
            {filteredRoles.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        )}
        {isSuperAdmin && formData.role === USER_ROLES.SUB_ADMIN && (
          <CompanyChecklist
            formData={formData}
            companies={companyData}
            setFormData={setFormData}
          />
        )}
        <AccountStatusField
          active={formData.status !== false}
          onChange={(active) => setFormData((prev) => ({ ...prev, status: active }))}
        />
        <label className="flex flex-col w-full sm:w-[70%] gap-2">
          <span className="font-medium text-base sm:text-xl">City</span>
          <input
            name="city"
            id="city"
            value={formData.city}
            placeholder="Enter your city name"
            onChange={handleChange}
            className="border-2 px-2 py-2 rounded-lg  outline-none"
            type="text"
          />
        </label>
        <label className="flex flex-col w-full sm:w-[70%] gap-2">
          <span className="font-medium text-base sm:text-xl">Address</span>
          <input
            name="address"
            id="address"
            placeholder="Enter your full address"
            value={formData.address}
            onChange={handleChange}
            className="border-2 px-2 py-2 rounded-lg  outline-none"
            type="text"
          />
        </label>
        <ChangeReasonFields
          reason={reason}
          onReasonChange={setReason}
          className="w-full sm:w-[70%]"
        />
        <div className="mt-8">
          <button
            type="submit"
            className="font-medium text-sm text-white p-3 rounded bg-primary"
          >
            Update Details
          </button>
          <p className="text-primary">{response}</p>
        </div>
      </form>
    </div>
  );
};

export default RegisterUserEdit;
