import React, { useState } from "react";
import AdminNavbar from "../../components/Admin_Navbar";
import SideMenu from "../../components/SideMenu";
import { AiOutlineFile } from "react-icons/ai";
import PayoutFieldHelp from "../../components/PayoutFieldHelp/PayoutFieldHelp";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import EmailConfiguration from "../../components/EmailConfiguration/EmailConfiguration";

// Extracted complex upload logic to a helper function
const uploadDocumentsToS3 = async (attachedFiles, userToken) => {
  const uploadedDocuments = [];

  if (attachedFiles.length > 0) {
    toast.loading("Uploading documents...");

    for (const file of attachedFiles) {
      try {
        const timestamp = Date.now();
        const fileName = `${timestamp}_${file.name}`;

        const presignedUrlResponse = await axios.get(
          `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/s3/get-presigned-url`,
          {
            params: {
              fileName: fileName,
              fileType: file.type,
            },
            headers: { Authorization: userToken },
          },
        );

        if (presignedUrlResponse?.data?.url) {
          const presignedUrl = presignedUrlResponse.data.url;

          await axios.put(presignedUrl, file, {
            headers: {
              "Content-Type": file.type,
            },
            transformRequest: [
              (data, headers) => {
                delete headers.Authorization;
                return data;
              },
            ],
          });

          const s3Url = presignedUrl.split("?")[0];
          uploadedDocuments.push({
            fileName: file.name,
            fileUrl: s3Url,
            fileType: file.type,
            uploadedAt: new Date().toISOString(),
          });
        }
      } catch (uploadError) {
        console.error("File upload error:", uploadError);
        toast.error(`Failed to upload ${file.name}`);
      }
    }
    toast.dismiss();
  }
  return uploadedDocuments;
};

const createCompany = async ({ token, canConfigurePayout, formData }) => {
  const uploadedDocuments = await uploadDocumentsToS3(
    formData.attachedFiles,
    token,
  );

  const payload = {
    name: formData.companyName,
    contactNumber: formData.contactNumber,
    address: formData.address,
    gstNumber: formData.gstNumber.toUpperCase(),
    panNumber: formData.panNumber.toUpperCase(),
    remarks: formData.remarks,
    showPrice: formData.showPrice,
    maskInfo: formData.maskInfo,
    aadharVerificationRequired: formData.aadharVerificationRequired,
    emailConfiguration: formData.emailConfiguration,
    attachedDocuments: uploadedDocuments,
  };

  if (canConfigurePayout) {
    payload.buybackPayoutSettings = {
      ...formData.buybackPayoutSettings,
      deviceCooldownDays: Number(
        formData.buybackPayoutSettings.deviceCooldownDays || 0
      ),
      customerSellLimitCount: Number(
        formData.buybackPayoutSettings.customerSellLimitCount || 0
      ),
      customerSellLimitWindowDays: Number(
        formData.buybackPayoutSettings.customerSellLimitWindowDays || 0
      ),
    };
    payload.storePaymentSettings = formData.storePaymentSettings;
  }

  const response = await axios.post(
    `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/company/create`,
    payload,
    {
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
    },
  );

  const companyId = response.data.result._id;

  await axios.post(
    `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/dynamic-pricing/config`,
    {
      companyId,
      isEnabled: formData.dynamicPricingEnabled,
      slabs: formData.slabs.map(s => ({
        minValue: Number(s.minValue),
        maxValue: Number(s.maxValue),
        bonusAmount: Number(s.bonusAmount)
      })),
      effectiveFrom: formData.effectiveFrom || new Date().toISOString().split('T')[0],
      notes: formData.pricingNotes
    },
    { headers: { Authorization: token } }
  );

  return response.data.result?.companyCode;
};

const FormInput = ({ label, value, onChange, required = false }) => (
   <div className="flex flex-col w-full sm:w-[70%] gap-2">
    <span className="font-medium text-base sm:text-xl">
      {label}
      {required && "*"}
    </span>
    <input
      className="border-2 px-2 py-2 rounded-lg outline-none"
      type="text"
      value={value}
      required={required}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);
  const sectionTitle = (text) => (
    <span className='font-semibold text-base text-gray-800'>{text}</span>
  )

const validateSlab = (slab, index, allSlabs) => {
  if (Number(slab.maxValue) <= Number(slab.minValue)) {
    toast.error('Max Value must be greater than Min Value in every slab row.');
    return false;
  }
  if (Number(slab.bonusAmount) > Number(slab.maxValue)) {
    toast.error('Bonus Amount cannot exceed the Exact Value for this slab range.');
    return false;
  }
  if (index > 0 && Number(slab.minValue) <= Number(allSlabs[index - 1].maxValue)) {
    toast.error('Slab ranges overlap. Please ensure slabs are contiguous with no gaps.');
    return false;
  }
  return true;
};

const validatePricing = (dynamicPricingEnabled, slabs, effectiveFrom) => {
  if (!dynamicPricingEnabled) {
    return true;
  }
  if (slabs.length === 0) {
    toast.error('Please add at least one pricing slab before saving.');
    return false;
  }
  for (let i = 0; i < slabs.length; i++) {
    if (!validateSlab(slabs[i], i, slabs)) {
      return false;
    }
  }
  if (!effectiveFrom) {
    toast.error('Effective From Date is required');
    return false;
  }
  const selectedDate = new Date(effectiveFrom);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (selectedDate < today) {
    toast.error('Effective From Date cannot be set in the past.');
    return false;
  }
  return true;
};

const SuccessNotification = ({ show, companyCode }) => {
  if (!show || !companyCode) {
    return null;
  }
  return (
    <div className="mx-4 md:mx-10 mb-6 p-4 bg-green-100 border-2 border-green-500 rounded-lg">
      <p className="text-green-800 font-semibold">
        ✓ Company Created Successfully!
      </p>
      <p className="text-green-700 mt-2">
        Generated Company Code:{" "}
        <span className="font-bold">{companyCode}</span>
      </p>
      <p className="text-green-600 text-sm mt-1">
        Redirecting to company details...
      </p>
    </div>
  );
};

const CompanyListing = () => {
  const profile = JSON.parse(sessionStorage.getItem("profile") || "{}");
  const canConfigurePayout = profile?.role === "Super Admin";
  const [sideMenu, setsideMenu] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [companyName, setCompanyName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [address, setAddress] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [panNumber, setPanNumber] = useState("");
  const [remarks, setRemarks] = useState("");

  const [showPrice, setShowPrice] = useState(false);
  const [maskInfo, setMaskInfo] = useState(false);
  const [aadharVerificationRequired, setAadharVerificationRequired] = useState(true);
  const [emailConfiguration, setEmailConfiguration] = useState({
    enabled: false,
    recipients: [],
    notificationTypes: ["paymentReceipt"],
  });
  const [buybackPayoutSettings, setBuybackPayoutSettings] = useState({
    enabled: false,
    deviceCooldownDays: 0,
    customerSellLimitCount: 0,
    customerSellLimitWindowDays: 0,
  });
  const [storePaymentSettings, setStorePaymentSettings] = useState({
    mode: "COMPANY_ACCOUNTS",
  });

  const [dynamicPricingEnabled, setDynamicPricingEnabled] = useState(false);
  const [slabs, setSlabs] = useState([
    { minValue: 0, maxValue: 2999, bonusAmount: 0 },
    { minValue: 3000, maxValue: 9999, bonusAmount: 3000 },
    { minValue: 10000, maxValue: 14999, bonusAmount: 4000 },
    { minValue: 15000, maxValue: 19999, bonusAmount: 6000 },
    { minValue: 20000, maxValue: 34999, bonusAmount: 8000 },
    { minValue: 35000, maxValue: 999999, bonusAmount: 10000 },
  ]);
  const [effectiveFrom, setEffectiveFrom] = useState('');
  const [pricingNotes, setPricingNotes] = useState('');

  const [showSuccess, setShowSuccess] = useState(false);
  const [generatedCompanyCode, setGeneratedCompanyCode] = useState("");
  const navigate = useNavigate();
  const handleFileUpload = (e) => {
    const files = e.target.files;
    setAttachedFiles((prevFiles) => [...prevFiles, ...Array.from(files)]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validatePricing(dynamicPricingEnabled, slabs, effectiveFrom)) {
      return;
    }
    const userToken = sessionStorage.getItem("authToken");

    try {
      const companyCode = await createCompany({
        token: userToken,
        canConfigurePayout,
        formData,
      });

      toast.success("Company added successfully!");

      if (companyCode) {
        setGeneratedCompanyCode(companyCode);
        setShowSuccess(true);
      }

      setTimeout(() => {
        navigate("/companylistingdetails");
      }, 3000);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.errors) {
        err.response.data.errors.forEach((error) => toast.error(error));
      } else {
        toast.error(err.response?.data?.message || "Failed to create company");
      }
    }
  };

  const formData = {
    companyName,
    contactNumber,
    address,
    gstNumber,
    panNumber,
    remarks,
    showPrice,
    maskInfo,
    aadharVerificationRequired,
    emailConfiguration,
    attachedFiles,
    dynamicPricingEnabled,
    slabs,
    effectiveFrom,
    pricingNotes,
    buybackPayoutSettings,
    storePaymentSettings,
    canConfigurePayout,
  };

  const setters = {
    setCompanyName,
    setContactNumber,
    setAddress,
    setGstNumber,
    setPanNumber,
    setRemarks,
    setShowPrice,
    setMaskInfo,
    setAadharVerificationRequired,
    setEmailConfiguration,
    setDynamicPricingEnabled,
    setSlabs,
    setEffectiveFrom,
    setPricingNotes,
    setBuybackPayoutSettings,
    setStorePaymentSettings,
  };

  return (
    <div>
      <div className="navbar">
        <AdminNavbar setsideMenu={setsideMenu} sideMenu={sideMenu} />
        <SideMenu setsideMenu={setsideMenu} sideMenu={sideMenu} />
      </div>

      <div
        style={{
          boxShadow:
            "rgba(0, 0, 0, 0.3) 0px 0px 10px, rgba(0, 0, 0, 0.1) 0px 5px 12px",
        }}
        className="w-full items-center bg-white max-w-[900px] flex py-8 mx-auto mt-4 justify-center flex-col"
      >
        <div className="flex flex-col w-full max-w-[900px]">
          <div className="mb-6 flex flex-col gap-2 border-b-2 mx-4 pb-2 md:mx-10">
            <p className="text-2xl font-bold sm:text-4xl">Company Listing</p>
            <p className="text-lg">All fields marked with * are required</p>
          </div>
          <div className="flex flex-wrap gap-2 ml-4 mb-10 md:ml-10">
            <Link
              to="/companylistingdetails"
              className="font-medium text-sm text-white p-3 rounded bg-primary"
            >
              View Detail
            </Link>
          </div>

          <SuccessNotification show={showSuccess} companyCode={generatedCompanyCode} />

          <CompanyListingForm
            formData={formData}
            setters={setters}
            handleSubmit={handleSubmit}
            handleFileUpload={handleFileUpload}
          />
        </div>
      </div>
    </div>
  );
};

export default CompanyListing;

// [FIX 2: BRAIN OVERLOAD]
// Extracted the UI Form into a sub-component to reduce line count of main component
const AddSlabRow = ({ slab, index, onChange, onRemove }) => (
  <div className="flex flex-col gap-1">
    <div className="flex flex-wrap gap-2 items-center">
      <input
        type="number"
        placeholder="Min"
        className="border border-gray-300 px-2 py-1.5 rounded-lg outline-none w-full sm:w-[100px] text-sm transition"
        value={slab.minValue}
        onChange={(e) => onChange(index, 'minValue', e.target.value)}
      />
      <span className="text-gray-400">-</span>
      <input
        type="number"
        placeholder="Max"
        className="border border-gray-300 px-2 py-1.5 rounded-lg outline-none w-full sm:w-[100px] text-sm transition"
        value={slab.maxValue}
        onChange={(e) => onChange(index, 'maxValue', e.target.value)}
      />
      <input
        type="number"
        placeholder="Bonus"
        className="border border-gray-300 px-2 py-1.5 rounded-lg outline-none w-full sm:w-[100px] text-sm  transition"
        value={slab.bonusAmount}
        onChange={(e) => onChange(index, 'bonusAmount', e.target.value)}
      />
      <button
        type="button"
        onClick={() => onRemove(index)}
        className="text-red-500 hover:text-red-700 font-bold px-2 text-lg transition"
        title="Remove slab"
      >
        &times;
      </button>
    </div>
    <div className="text-xs text-gray-400 ml-1">Quoted Price = Exact Value - ₹{slab.bonusAmount || 0}</div>
  </div>
);

const DynamicPricingConfig = ({
  dynamicPricingEnabled,
  setDynamicPricingEnabled,
  slabs,
  handleSlabChange,
  removeSlab,
  addSlab,
  effectiveFrom,
  setEffectiveFrom,
  pricingNotes,
  setPricingNotes,
}) => (
  <div className="w-full sm:w-[70%] mt-2 p-4 border border-gray-200 rounded-lg">
    <div className='flex items-center justify-between mb-3'>
      {sectionTitle('Dynamic Pricing & Bonus Settings')}
    </div>

    <p className="text-xs text-gray-500 mb-4 leading-relaxed">
      Configure bonus amount slabs and pricing rules for this company. When enabled,
      the system automatically deducts a fixed Bonus Amount from the device Exact Value
      to calculate the final Quoted Price shown to the customer.
    </p>

    <div className="flex flex-col gap-1.5 mb-4">
      <span className="font-medium text-sm text-gray-700">Enable Dynamic Pricing</span>
      <select
        className="border border-gray-300 px-3 py-2 rounded-lg outline-none bg-white transition text-sm w-[120px]"
        value={dynamicPricingEnabled.toString()}
        onChange={(e) => setDynamicPricingEnabled(e.target.value === "true")}
      >
        <option value="true">ON</option>
        <option value="false">OFF</option>
      </select>
    </div>

    {dynamicPricingEnabled && (
      <div className="flex flex-col gap-4 border-t border-gray-100 pt-4">
        <div>
          <span className="font-semibold text-sm text-gray-800">Bonus Amount Slab Table</span>
        </div>
        <div className="hidden sm:flex gap-2 text-xs font-medium text-gray-500">
          <span className="w-[100px]">Min Value (Rs.)</span>
          <span className="w-[30px]"></span>
          <span className="w-[100px]">Max Value (Rs.)</span>
          <span className="w-[100px]">Bonus Amount (Rs.)</span>
        </div>
        <div className="flex flex-col gap-3">
          {slabs.map((slab, index) => (
            <AddSlabRow
              key={index}
              slab={slab}
              index={index}
              onChange={handleSlabChange}
              onRemove={removeSlab}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={addSlab}
          className="self-start bg-gray-50 border-2 border-dashed border-gray-300 px-4 py-1.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100 hover:border-gray-400 transition"
        >
          + Add Slab
        </button>

        <div className="grid grid-row-1 md:grid-row-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="font-medium text-sm text-gray-700">Effective From Date</span>
            <p className="text-xs text-gray-400">Set when pricing rules take effect. Must be today or future.</p>
            <input
              type="date"
              className="border border-gray-300 px-3 py-2 rounded-lg outline-none transition text-sm"
              value={effectiveFrom}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setEffectiveFrom(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="font-medium text-sm text-gray-700">Notes / Remarks</span>
            <textarea
              className="border border-gray-300 px-3 py-2 rounded-lg outline-none transition text-sm resize-none"
              rows={2}
              value={pricingNotes}
              onChange={(e) => setPricingNotes(e.target.value)}
              placeholder="Internal notes for this pricing configuration..."
            />
          </div>
        </div>
      </div>
    )}
  </div>
)

const BooleanSelectField = ({ label, value, onChange }) => (
  <div className="flex flex-col w-full sm:w-[70%] gap-2">
    <span className="font-medium text-base sm:text-xl">{label}</span>
    <select
      className="border-2 px-2 py-2 rounded-lg outline-none bg-white"
      value={value.toString()}
      onChange={(e) => onChange(e.target.value === "true")}
    >
      <option value="true">True</option>
      <option value="false">False</option>
    </select>
  </div>
);

const PayoutSettingsSection = ({ settings, onChange, canConfigurePayout }) => (
  <div className="w-full sm:w-[70%] mt-2 p-4 border border-gray-200 rounded-lg space-y-4">
    <div>
      <span className="font-semibold text-base text-gray-800">HSBC UPI Customer Payout</span>
      <p className="text-xs text-gray-500 mt-1">
        Company master control and fraud limits. Store-level payout mode
        and ceiling are configured from Store Listing.
      </p>
    </div>
    <label className="flex items-center gap-3">
      <input
        type="checkbox"
        checked={settings.enabled}
        disabled={!canConfigurePayout}
        onChange={(event) =>
          onChange({
            ...settings,
            enabled: event.target.checked,
          })
        }
      />
      Enable HSBC UPI payout for this company
    </label>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[
        ["Device cooldown (days)", "deviceCooldownDays"],
        ["Customer device limit", "customerSellLimitCount"],
        ["Customer limit window (days)", "customerSellLimitWindowDays"],
      ].map(([label, field]) => (
        <div key={field} className="flex flex-col gap-1.5">
          <span className="font-medium text-sm text-gray-700 min-h-10 flex items-end">
            <PayoutFieldHelp label={label} field={field} />
          </span>
          <input
            type="number"
            min="0"
            className="border border-gray-300 px-3 py-2 rounded-lg outline-none focus:border-[var(--primary-color)] transition text-sm"
            value={settings[field]}
            disabled={!canConfigurePayout}
            onChange={(event) =>
              onChange({
                ...settings,
                [field]: event.target.value,
              })
            }
          />
        </div>
      ))}
    </div>
    <p className="text-xs text-gray-500">
      Set a limit to 0 to disable that validation. Only Super Admin can
      change these settings.
    </p>
  </div>
);

const StorePaymentSection = ({ settings, onChange, canConfigurePayout }) => (
  <div className="w-full sm:w-[70%] mt-2 p-4 border border-gray-200 rounded-lg space-y-3">
    <div>
      <span className="font-semibold text-base text-gray-800">Store Payment Permission</span>
      <p className="text-xs text-gray-500 mt-1">
        Controls who records the store payout after a payment request.
        Only Super Admin can change this setting.
      </p>
    </div>
    <div className="flex flex-col gap-1.5">
      <span className="font-medium text-sm text-gray-700">Payment mode</span>
      <select
        className="border border-gray-300 px-3 py-2 rounded-lg outline-none bg-white focus:border-[var(--primary-color)] transition text-sm"
        value={settings.mode}
        disabled={!canConfigurePayout}
        onChange={(event) =>
          onChange({
            ...settings,
            mode: event.target.value,
          })
        }
      >
        <option value="COMPANY_ACCOUNTS">Mode 1 - Company Accounts pays store</option>
        <option value="MANAGER_FUNDS">Mode 2 - Manager pays from personal funds</option>
        <option value="PREPAID_DEFERRED">Mode 3 - Pre-paid / deferred (no pickup payout)</option>
      </select>
    </div>
    {!canConfigurePayout && (
      <p className="text-xs text-amber-700">
        Read only: ask a Super Admin to change the payment permission.
      </p>
    )}
  </div>
);

const CompanyListingForm = ({
  formData,
  setters,
  handleSubmit,
  handleFileUpload,
}) => {
  const {
    companyName,
    address,
    contactNumber,
    gstNumber,
    panNumber,
    remarks,
    showPrice,
    maskInfo,
    aadharVerificationRequired,
    emailConfiguration,
    attachedFiles,
    dynamicPricingEnabled,
    slabs,
    effectiveFrom,
    pricingNotes,
    buybackPayoutSettings,
    storePaymentSettings,
    canConfigurePayout,
  } = formData;

  const {
    setCompanyName,
    setAddress,
    setContactNumber,
    setGstNumber,
    setPanNumber,
    setRemarks,
    setShowPrice,
    setMaskInfo,
    setAadharVerificationRequired,
    setEmailConfiguration,
    setDynamicPricingEnabled,
    setSlabs,
    setEffectiveFrom,
    setPricingNotes,
    setBuybackPayoutSettings,
    setStorePaymentSettings,
  } = setters;

  const handleSlabChange = (index, field, value) => {
    const updated = [...slabs];
    updated[index] = { ...updated[index], [field]: Number(value) };
    setSlabs(updated);
  };

  const addSlab = () => {
    setSlabs([...slabs, { minValue: 0, maxValue: 0, bonusAmount: 0 }]);
  };

  const removeSlab = (index) => {
    if (slabs.length <= 1) {
      return;
    }
    setSlabs(slabs.filter((_, i) => i !== index));
  };

  return (
    <form onSubmit={handleSubmit} className="ml-4 mr-4 flex flex-col gap-4 md:ml-10 md:mr-0">
      <FormInput
        label="Name"
        value={companyName}
        onChange={setCompanyName}
        required
      />
      <FormInput label="Address" value={address} onChange={setAddress} />
      <FormInput
        label="Contact Number"
        value={contactNumber}
        onChange={setContactNumber}
      />
      <FormInput label="GST Number" value={gstNumber} onChange={setGstNumber} />
      <FormInput label="PAN Number" value={panNumber} onChange={setPanNumber} />
      <FormInput label="Remarks" value={remarks} onChange={setRemarks} />

      <BooleanSelectField
        label="Show Price"
        value={showPrice}
        onChange={setShowPrice}
      />

      <BooleanSelectField
        label="Mask Info"
        value={maskInfo}
        onChange={setMaskInfo}
      />

      <BooleanSelectField
        label="Aadhaar Verification"
        value={aadharVerificationRequired}
        onChange={setAadharVerificationRequired}
      />

     <div className="w-full sm:w-[70%]">
        <EmailConfiguration
          value={emailConfiguration}
          onChange={setEmailConfiguration}
        />
      </div>

      <PayoutSettingsSection
        settings={buybackPayoutSettings}
        onChange={setBuybackPayoutSettings}
        canConfigurePayout={canConfigurePayout}
      />

      <StorePaymentSection
        settings={storePaymentSettings}
        onChange={setStorePaymentSettings}
        canConfigurePayout={canConfigurePayout}
      />

      <div className="flex flex-col w-full sm:w-[70%] gap-1.5">
        <span className="font-medium text-sm text-gray-700">Attach Documents</span>
        <input
          className="py-2 rounded-lg outline-none text-sm"
          onChange={handleFileUpload}
          type="file"
          multiple
        />
      </div>

      <div className="flex flex-wrap w-[90%] gap-2">
        {attachedFiles.length > 0 &&
          attachedFiles.map((file, index) => (
            <div key={index} className="flex flex-col items-center">
              <AiOutlineFile size={80} />
              <p>{file.name}</p>
            </div>
          ))}
      </div>

      <DynamicPricingConfig
        dynamicPricingEnabled={dynamicPricingEnabled}
        setDynamicPricingEnabled={setDynamicPricingEnabled}
        slabs={slabs}
        handleSlabChange={handleSlabChange}
        removeSlab={removeSlab}
        addSlab={addSlab}
        effectiveFrom={effectiveFrom}
        setEffectiveFrom={setEffectiveFrom}
        pricingNotes={pricingNotes}
        setPricingNotes={setPricingNotes}
      />

        <div className="mt-8">
        <button className="font-medium text-sm text-white p-3 rounded bg-primary">
          Submit Form
        </button>
      </div>
    </form>
  );
};
