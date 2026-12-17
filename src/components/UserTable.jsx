import React, { useState } from "react";
import CustomerFormDetails from "./CustomerFormDetails";
import CustomerImageDetails from "./CustomerImageDetails";
import SecureField from "./SecureField";
import DataCard, { CardField } from "./DataCard/DataCard";

const finalPrice = (val) =>
  Number(val?.lead?.price || 0) +
  Number(val?.lead?.negotiatedAmount || 0) +
  Number(val?.lead?.couponDiscount || 0);

const UserTable = ({ data, showReason = false }) => {
  const [showModal, setShowModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [QNAData, setQNAData] = useState([]);
  const dataIndex = null;
  function getUserFullName(user) {
    if (!user) {
      return "";
    }

    if (user.firstName) {
      return user.lastName
        ? `${user.firstName} ${user.lastName}`
        : user.firstName;
    }

    return user.name || "";
  }

  function getDeviceDetails(val) {
    if (!val || !val.lead || !val.lead.model) {
      return "-";
    }

    if (val.lead.model.type === "CTG1") {
      if (val.lead.ram) {
        return `${val.lead.ram}/${val.lead.storage}`;
      }
      return val.lead.storage;
    }

    return "-";
  }

  const handleDetailsClick = (value) => {
    setQNAData(value?.lead?.QNA);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setShowImageModal(false);
  };

  return (
    <>
      {/* Phones and tablets: cards */}
      <div className='m-2 grid grid-cols-1 gap-3 md:m-5 md:grid-cols-2 lg:hidden'>
        {data.map((val, index) => (
          <DataCard
            key={index}
            title={val?.lead?.model?.name || '-'}
            subtitle={new Date(val?.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" })}
            amount={`Rs. ${finalPrice(val)}`}
            actions={
              <div className='flex flex-wrap gap-2 [&>button]:min-h-[36px] [&>button]:flex-1'>
                <button type='button' onClick={() => handleDetailsClick(val)} className='bg-primary text-white px-3 py-1.5 rounded text-sm'>Details</button>
              </div>
            }
          >
            <CardField label='Unique ID'>{val?.lead?.uniqueCode}</CardField>
            <CardField label='Username'>{getUserFullName(val?.user)}</CardField>
            <CardField label='Category'>{val?.categoryInfo?.categoryName}</CardField>
            <CardField label='Variant'>{getDeviceDetails(val)}</CardField>
            <CardField label='Price'>{val?.lead?.slabApplied ? Number(val?.lead?.price || 0) - Number(val?.lead?.slabBonusAmount || 0) : val?.lead?.price}</CardField>
            <CardField label='Negotiation'>{val?.lead?.negotiatedAmount ?? 0}</CardField>
            <CardField label='Coupon'>{val?.lead?.couponDiscount ?? 0}</CardField>
            <CardField label='Bonus'>{val?.lead?.slabApplied ? val?.lead?.slabBonusAmount : 0}</CardField>
            <CardField label='Customer'>{val?.lead?.name}</CardField>
            <CardField label='Mobile'><SecureField value={val?.lead?.phoneNumber} type="phone" /></CardField>
            <CardField label='Email' wide><SecureField value={val?.lead?.emailId} type="email" /></CardField>
          </DataCard>
        ))}
        {data.length === 0 && <p className='col-span-full rounded-md border border-gray-300 p-8 text-center text-gray-500'>No records found.</p>}
      </div>

      {/* Laptops and desktops: table */}
      <div className='m-2 hidden overflow-x-auto md:m-5 lg:block'>
        <table className='w-full border border-primary'>
        <thead className="bg-primary text-white">
          <tr className="align-top">
            <th className="p-2 text-sm md:p-3 md:text-base">Date</th>
            <th className="p-2 text-sm md:p-3 md:text-base">Username</th>
            <th className="p-2 text-sm md:p-3 md:text-base">Category</th>
            <th className="p-2 text-sm md:p-3 md:text-base">Product name</th>
            <th className="p-2 text-sm md:p-3 md:text-base">Variant</th>
            <th className="p-2 text-sm md:p-3 md:text-base">Price</th>
            <th className="p-2 text-sm md:p-3 md:text-base">Negotiation Amt</th>
            <th className="p-2 text-sm md:p-3 md:text-base">Coupon Amt</th>
            <th className="p-2 text-sm md:p-3 md:text-base">Bonus Amt</th>
            <th className="p-2 text-sm md:p-3 md:text-base min-w-[160px]">
              Final Price Offered to Customer
            </th>
            <th className="p-2 text-sm md:p-3 md:text-base">Unique id</th>
            <th className="p-2 text-sm md:p-3 md:text-base">Customer Name</th>
            <th className="p-2 text-sm md:p-3 md:text-base">Customer Mobile</th>
            <th className="p-2 text-sm md:p-3 md:text-base">
              Customer email id
            </th>
            {showReason && (
              <th className="p-2 text-sm md:p-3 md:text-base">Reason</th>
            )}

            <th className="p-2 text-sm md:p-3 md:text-base">More Details</th>
          </tr>
        </thead>
        <tbody>
          {data.map((val, index) => (
            <tr key={index} className={index % 2 === 0 ? "bg-gray-200" : ""}>
              <td className="p-2 text-sm text-center md:p-3 md:text-base">
                {new Date(val?.createdAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
              </td>
              <td className="p-2 text-sm text-center md:p-3 md:text-base">
                {getUserFullName(val?.user)}
              </td>
              <td className="p-2 text-sm text-center md:p-3 md:text-base">
                {val?.categoryInfo?.categoryName}
              </td>
              <td className="p-2 text-sm text-center md:p-3 md:text-base min-w-[200px]">
                {val?.lead?.model?.name}
              </td>
              <td className="p-2 text-sm text-center md:p-3 md:text-base min-w-[170px]">
                {getDeviceDetails(val)}
              </td>
              <td className="p-2 text-sm text-center md:p-3 md:text-base">
                  {val?.lead?.slabApplied ? Number(val?.lead?.price || 0) - Number(val?.lead?.slabBonusAmount || 0) : val?.lead?.price}
              </td>
              <td className="p-2 text-sm text-center md:p-3 md:text-base">
                {val?.lead?.negotiatedAmount ?? 0}
              </td>
              <td className="p-2 text-sm text-center md:p-3 md:text-base">
                {val?.lead?.couponDiscount ?? 0}
              </td>
              <td className="p-2 text-sm text-center md:p-3 md:text-base">
                {val?.lead?.slabApplied ? val?.lead?.slabBonusAmount : 0}
              </td>
              <td className="p-2 text-sm text-center md:p-3 md:text-base">
                {Number(val?.lead?.price || 0) + Number(val?.lead?.negotiatedAmount || 0) + Number(val?.lead?.couponDiscount || 0)}
              </td>
              <td className="p-2 text-sm text-center md:p-3 md:text-base">
                {val?.lead?.uniqueCode}
              </td>
              <td className="p-2  min-w-[200px] text-sm text-center md:p-3 md:text-base">
                {val?.lead?.name}
              </td>
              <td className="p-2  min-w-[200px] text-sm text-center md:p-3 md:text-base">
                <SecureField value={val?.lead?.phoneNumber} type="phone" />
              </td>
              <td className="p-2 text-sm text-center md:p-3 md:text-base">
                <SecureField value={val?.lead?.emailId} type="email" />
              </td>
              {showReason && (
                <td className="p-2 text-sm text-center md:p-3 md:text-base min-w-[160px]">
                  {val?.lead?.reason || '-'}
                </td>
              )}

              <td className="p-2 text-sm text-center md:p-3 md:text-base">
                <p
                  onClick={() => handleDetailsClick(val)}
                  className="cursor-pointer "
                >
                  Details
                </p>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center ">
          <div className="relative p-4 mx-auto bg-white rounded shadow-lg modal-container w-96">
            <div className="modal-content ">
              <CustomerFormDetails
                QNAData={QNAData}
                closeModal={handleCloseModal}
              />
            </div>
          </div>
        </div>
      )}
      {showImageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center ">
          <div className="relative p-4 mx-auto bg-white rounded shadow-lg modal-container w-96">
            <div className="modal-content ">
              <CustomerImageDetails
                imageData={data[dataIndex]}
                closeModal={handleCloseModal}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UserTable;
