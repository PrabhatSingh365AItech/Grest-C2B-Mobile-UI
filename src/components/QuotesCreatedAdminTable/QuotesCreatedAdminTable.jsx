import React, { useState } from "react";
import CustomerFormDetails from "../CustomerFormDetails";
import SecureField from "../SecureField";
import DataCard, { CardField } from "../DataCard/DataCard";

const QuotesCreatedAdminTable = ({ currentPage, tableData }) => {
  const [showModal, setShowModal] = useState(false);
  const [QNAData, setQNAData] = useState([]);

  const handleDetailsClick = (value) => {
    setQNAData(value.lead.QNA);
    setShowModal(true);
  };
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

  const handleCloseModal = () => {
    setShowModal(false);
  };
  const rows = tableData !== undefined ? tableData : [];
  return (
    <div>
      {/* Phones and tablets: cards */}
      <div className="m-2 grid grid-cols-1 gap-3 md:m-5 md:grid-cols-2 lg:hidden">
        {rows.length > 0 ? (
          rows.map((data, index) => (
            <DataCard
              key={index}
              title={data.lead?.model?.name || "Device"}
              subtitle={new Date(data?.createdAt).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })}
              amount={
                data.lead?.price !== undefined && data.lead?.price !== null
                  ? `₹${data.lead.price}`
                  : "-"
              }
              badges={
                <span className="inline-block rounded px-2 py-0.5 text-xs font-semibold bg-gray-100 text-gray-800">
                  Mobile
                </span>
              }
              actions={
                <p
                  onClick={() => handleDetailsClick(data)}
                  className="cursor-pointer text-sm font-semibold text-primary"
                >
                  Details
                </p>
              }
            >
              <CardField label="Username">
                {getUserFullName(data?.user)}
              </CardField>
              <CardField label="Variant">
                {data?.lead?.ram
                  ? `${data?.lead?.ram}/${data?.lead?.storage}`
                  : data?.lead?.storage}
              </CardField>
              <CardField label="Unique Id">{data.lead?.uniqueCode}</CardField>
              <CardField label="Customer Name">{data.lead?.name}</CardField>
              <CardField label="Customer Mobile">
                <SecureField value={data.lead?.phoneNumber} type="phone" />
              </CardField>
              <CardField label="Customer Email">
                <SecureField value={data.lead?.emailId} type="email" />
              </CardField>
            </DataCard>
          ))
        ) : (
          <p className="col-span-full rounded-md border border-gray-300 p-8 text-center text-gray-500">
            No records found.
          </p>
        )}
      </div>

      {/* Laptops and desktops: table */}
      <div className="m-2 hidden md:m-5 lg:block overflow-x-auto">
        <table className="w-[220vh]  border border-primary">
          <thead className="bg-primary text-white">
            <tr className="align-top">
              <th className="p-2 text-sm md:p-3 md:text-base align-top">
                Date
              </th>
              <th className="p-2 text-sm md:p-3 md:text-base">Username</th>
              <th className="p-2 text-sm md:p-3 md:text-base">Category</th>
              <th className="p-2 text-sm md:p-3 md:text-base">Product Name</th>
              <th className="p-2 text-sm md:p-3 md:text-base">Variant</th>
              <th className="p-2 text-sm md:p-3 md:text-base min-w-[160px] ">
                Final Price Offered to Customer
              </th>
              <th className="p-2 text-sm md:p-3 md:text-base">Unique Id</th>
              <th className="p-2 text-sm md:p-3 md:text-base">Customer Name</th>
              <th className="p-2 text-sm md:p-3 md:text-base">
                Customer Mobile
              </th>
              <th className="p-2 text-sm md:p-3 md:text-base">
                Customer Email
              </th>
              <th className="p-2 text-sm md:p-3 md:text-base">More Details</th>
            </tr>
          </thead>
          <tbody>
            {tableData !== undefined &&
              tableData.map((data, index) => (
                <tr
                  key={index}
                  className={index % 2 === 0 ? "bg-gray-200" : ""}
                >
                  <td className="p-2 text-sm text-center md:p-3 md:text-base">
                    {new Date(data?.createdAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </td>
                  <td className="p-2 text-sm text-center md:p-3 md:text-base">
                    {getUserFullName(data?.user)}
                  </td>
                  <td className="p-2 text-sm text-center md:p-3 md:text-base">
                    Mobile
                  </td>
                  <td className="p-2 text-sm text-center md:p-3 md:text-base min-w-[200px]">
                    {data.lead?.model?.name}
                  </td>
                  <td className="p-2 text-sm text-center md:p-3 min-w-[150px] md:text-base">
                    {data?.lead?.ram
                      ? `${data?.lead?.ram}/${data?.lead?.storage}`
                      : data?.lead?.storage}
                  </td>
                  <td className="p-2 text-sm min-w-[100px] text-center md:p-3 md:text-base">
                    { data.lead?.price}
                  </td>
                  <td className="p-2 text-sm text-center md:p-3 md:text-base">
                    {data.lead?.uniqueCode}
                  </td>
                  <td className="p-2 text-sm min-w-[200px] text-center md:p-3 md:text-base">
                    {data.lead?.name}
                  </td>
                  <td className="p-2 text-sm text-center md:p-3 md:text-base">
                    <SecureField value={data.lead?.phoneNumber} type="phone" />
                  </td>
                  <td className="p-2 text-sm text-center md:p-3 md:text-base">
                    <SecureField value={data.lead?.emailId} type="email" />
                  </td>

                  <td className="cursor-pointer p-2 text-sm text-center md:p-3 md:text-base">
                    <p
                      onClick={() => handleDetailsClick(data)}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="relative p-4 mx-auto bg-white rounded shadow-lg modal-container w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="modal-content ">
              <CustomerFormDetails
                QNAData={QNAData}
                closeModal={handleCloseModal}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuotesCreatedAdminTable;
