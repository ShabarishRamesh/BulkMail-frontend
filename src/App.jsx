import { useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";

function App() {
  const [msg, setMsg] = useState("");
  const [subject, setSubject] = useState("");
  const [status, setStatus] = useState(false);
  const [emailList, setemailList] = useState([]);

  // Send Email - Promise
  const sendEmailPromise = (message, emailList, subject) => {
    return new Promise((resolve, reject) => {
      axios
        .post("https://bulkmail-backend-pdot.onrender.com/send-email", { message, emailList, subject })
        .then((res) => {
          if (res.data === true) {
            resolve("Emails sent successfully ✅");
          } else {
            reject("Error sending emails ❌");
          }
        })
        .catch(() => reject("Error sending emails ❌"));
    });
  };

  // Read Excel File - Promise
  const readExcelFile = (file) => {
    return new Promise((resolve, reject) => {
      if (!file) {
        reject("No file selected");
        return;
      }

      const reader = new FileReader();

      reader.onload = (event) => {
        const data = event.target.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(sheet, { header: "A" });
        const emails = jsonData
          .map((item) => item.A)
          .filter((email) => email && email.includes("@"));

        if (emails.length === 0) {
          reject("No valid emails found in file ❌");
        } else {
          resolve(emails);
        }
      };

      reader.onerror = () => reject("Failed to read file ❌");

      reader.readAsBinaryString(file);
    });
  };

  const handleSend = () => {
    setStatus(true);

    sendEmailPromise(msg, emailList, subject)
      .then((successMsg) => {
        alert(successMsg);
      })
      .catch((errMsg) => {
        alert(errMsg);
      })
      .finally(() => {
        setMsg("");
        setSubject("");
        setStatus(false);
      });
  };

  const handleFile = (e) => {
    const file = e.target.files[0];

    readExcelFile(file)
      .then((emails) => {
        setemailList(emails);
      })
      .catch((err) => {
        alert(err);
        setemailList([]);
      });
  };

  return (
    <div>
      <div className="p-2 bg-blue-900 text-white text-center">
        <h1 className="text-4xl font-bold">Bulk Mail</h1>
      </div>

      <div className="p-2 bg-blue-600 text-white text-center">
        <h1 className="font-medium">
          We can help your business sending multiple emails efficiently
        </h1>
      </div>

      <div className="p-4 bg-blue-400 flex flex-col items-center gap-3 text-center">
        <textarea
          placeholder="Enter your Message..."
          onChange={(e) => setMsg(e.target.value)}
          value={msg}
          className="mt-3 mb-3 m-10 w-full h-40 p-2 bg-white border border-blue-500 rounded-md"
        />

        <textarea
          placeholder="Enter your Subject..."
          onChange={(e) => setSubject(e.target.value)}
          value={subject}
          className="mt-0 mb-3 m-10 w-full h-10 p-2 bg-white border border-blue-500 rounded-md"
        />

        <div>
          <input
            onChange={handleFile}
            type="file"
            accept=".xlsx,.xls"
            className="border border-dashed border-white p-5 py-4 px-4"
          />
        </div>

        <p>Total Emails in the file: {emailList.length}</p>

        <button
          disabled={status}
          onClick={handleSend}
          className={`font-bold py-2 px-4 rounded ${
            status ? "bg-gray-500" : "bg-blue-500 hover:bg-blue-700"
          } text-white`}
        >
          {status ? "Sending Emails..." : "Send Emails"}
        </button>
      </div>

      <div className="p-5 bg-blue-900 text-white text-center">
         <p>Make sure you use valid email address and all placed below the header "A" in the Excel file</p>
        <h1 className="font-bold">Copyright © 2026</h1>
      </div>
    </div>
  );
}

export default App;