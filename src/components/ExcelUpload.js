import React, { useState } from "react";
import { Upload, Button } from "antd";
import { ArrowUpFromLine } from "lucide-react";
import { Severty, ShowToast } from "../helper/toast";
import { validEmail } from "../helper/functions";
import * as XLSX from "xlsx";

const ExcelFileType = [
  "application/vnd.ms-excel", // .xls
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
  "text/csv", // .csv
];

const ExcelUpload = ({ onMembersParsed, fileList, setFileList }) => {
  const beforeUploadExcel = (file) => {
    console.log(file, "excel file here");
    if (!file) {
      ShowToast("Please select an Excel file", Severty.ERROR);
      return false;
    }
    if (ExcelFileType.includes(file.type)) {
    } else {
      ShowToast(
        "Only Excel files (.xls, .xlsx, .csv) are allowed",
        Severty.ERROR
      );
      return false;
    }
    const isLt10M = file.size / 1024 / 1024 < 10;
    if (!isLt10M) {
      ShowToast("Excel file must be smaller than 10 MB!", Severty.ERROR);
      return false;
    }
    return true;
  };

  const handleFileChange = async (event) => {
    console.log(event, "event file");
    const { file } = event;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        if (jsonData.length < 2) {
          ShowToast(
            "Excel file must have at least a header row and one data row",
            Severty.ERROR
          );
          return;
        }

        const headers = jsonData[0].map((h) =>
          h ? h.toString().toLowerCase().trim() : ""
        );
        const nameIndex = headers.findIndex((h) => h.includes("name"));
        const emailIndex = headers.findIndex((h) => h.includes("email"));

        if (nameIndex === -1 || emailIndex === -1) {
          ShowToast(
            "Excel file must have 'Name' and 'Email' columns",
            Severty.ERROR
          );
          return;
        }

        const rows = jsonData.slice(1);

        const members = rows
          .filter((row) => row[nameIndex] && row[emailIndex])
          .map((row) => ({
            name: row[nameIndex].toString().trim(),
            email: row[emailIndex].toString().trim(),
          }))
          .filter((member) => member.name && validEmail(member.email));

        if (members.length === 0) {
          ShowToast("No valid members found in the Excel file", Severty.ERROR);
          return;
        }

        // Call the callback with parsed members
        if (onMembersParsed) {
          onMembersParsed(members);
        }

        const fileData = {
          uid: file.uid,
          name: file.name,
          status: "done",
          url: "",
        };
        setFileList([fileData]);
      } catch (error) {
        console.error("Error parsing Excel file:", error);
        ShowToast(
          "Error parsing Excel file. Please check the format.",
          Severty.ERROR
        );
      }
    };

    reader.onerror = () => {
      ShowToast("Error reading file", Severty.ERROR);
    };

    reader.readAsArrayBuffer(file);
  };

  const handleRemove = () => {
    setFileList([]);
    if (onMembersParsed) {
      onMembersParsed([]);
    }
  };


  return (
    <Upload
      listType="file"
      maxCount={1}
      beforeUpload={beforeUploadExcel}
      customRequest={handleFileChange}
      onRemove={handleRemove}
      fileList={fileList}
      action=""
      accept=".xls,.xlsx,.csv"
      style={{ marginTop: '8px' }}
    >
      {fileList.length === 0 && (
        <Button
          icon={<ArrowUpFromLine />}
          style={{
            cursor: "pointer",
          }}
        >
          Upload Excel
        </Button>
      )}
    </Upload>
  );
};

export default ExcelUpload;