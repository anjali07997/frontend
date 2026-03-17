import { useContext, useState } from "react";
import { Row, Col, Card, Button, DatePicker } from "antd";
import { DownloadOutlined, CalendarOutlined } from "@ant-design/icons";
import { AppStateContext } from "../../context/AppContext";
import useRequest from "../../hooks/useRequest";
import apiPath from "../../constants/apiPath";
import { Severty, ShowToast } from "../../helper/toast";

const { RangePicker } = DatePicker;

function DataExportPage() {
  const { setPageHeading } = useContext(AppStateContext);
  setPageHeading("Data Export");

  return (
    <div>
      <div className="page-inner-headding">
        <DataExport />
      </div>
    </div>
  );
}

function DataExport() {
  const { request } = useRequest();
  const [attendanceExportRange, setAttendanceExportRange] = useState(null);
  const [attendanceExportLoading, setAttendanceExportLoading] = useState(false);
  const [emailDataCountExportRange, setEmailDataCountExportRange] = useState(null);
  const [emailDataCountExportLoading, setEmailDataCountExportLoading] = useState(false);

  const getDateRange = (startStr, endStr) => {
    const dates = [];
    const start = new Date(startStr);
    const end = new Date(endStr);
    const d = new Date(start);
    while (d <= end) {
      dates.push(d.toISOString().slice(0, 10));
      d.setDate(d.getDate() + 1);
    }
    return dates;
  };

  const handleExportAttendanceCSV = () => {
    if (!attendanceExportRange || attendanceExportRange.length !== 2) {
      ShowToast("Please select Start date and End date", Severty.WARNING);
      return;
    }
    const [start, end] = attendanceExportRange;
    const start_date = start ? start.format("YYYY-MM-DD") : "";
    const end_date = end ? end.format("YYYY-MM-DD") : "";
    if (!start_date || !end_date) {
      ShowToast("Please select Start date and End date", Severty.WARNING);
      return;
    }
    setAttendanceExportLoading(true);
    const query = new URLSearchParams({ start_date, end_date });
    request({
      url: `${apiPath.attendanceRegisterExport}?${query.toString()}`,
      method: "GET",
      onSuccess: ({ data }) => {
        const list = data?.list || [];
        const dateColumns = getDateRange(start_date, end_date);
        const baseHeaders = ["Name", "Employee ID", "Email", "Mobile"];
        const headers = [...baseHeaders, ...dateColumns];
        const escapeCsv = (val) => {
          if (val == null) return "";
          const s = String(val);
          if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
          return s;
        };
        const attendanceSet = (row) => new Set(row.attendanceDates || []);
        const rows = list.map((row) => {
          const present = attendanceSet(row);
          const dayCells = dateColumns.map((d) => (present.has(d) ? "✓" : ""));
          return [
            escapeCsv(row.name),
            escapeCsv(row.suid),
            escapeCsv(row.email),
            escapeCsv(row.mobileNumber),
            ...dayCells,
          ];
        });
        const csvContent = [
          headers.join(","),
          ...rows.map((r) => r.join(",")),
        ].join("\n");
        const blob = new Blob(["\uFEFF" + csvContent], {
          type: "text/csv;charset=utf-8;",
        });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `attendance-register-${start_date}-to-${end_date}.csv`;
        link.click();
        URL.revokeObjectURL(link.href);
        ShowToast("Attendance CSV saved locally", Severty.SUCCESS);
        setAttendanceExportLoading(false);
      },
      onError: (err) => {
        ShowToast(err?.message || "Export failed", Severty.ERROR);
        setAttendanceExportLoading(false);
      },
    });
  };

  const handleExportEmailDataCountCSV = () => {
    if (!emailDataCountExportRange || emailDataCountExportRange.length !== 2) {
      ShowToast("Please select Start date and End date", Severty.WARNING);
      return;
    }
    const [start, end] = emailDataCountExportRange;
    const start_date = start ? start.format("YYYY-MM-DD") : "";
    const end_date = end ? end.format("YYYY-MM-DD") : "";
    if (!start_date || !end_date) {
      ShowToast("Please select Start date and End date", Severty.WARNING);
      return;
    }
    setEmailDataCountExportLoading(true);
    const query = new URLSearchParams({ start_date, end_date });
    request({
      url: `${apiPath.emailDataCountExport}?${query.toString()}`,
      method: "GET",
      onSuccess: ({ data }) => {
        const list = data?.list || [];
        const dateColumns = getDateRange(start_date, end_date);
        const baseHeaders = ["Name", "Employee ID", "Email", "Mobile"];
        const headers = [...baseHeaders, ...dateColumns];
        const escapeCsv = (val) => {
          if (val == null) return "";
          const s = String(val);
          if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
          return s;
        };
        const countByDate = (row) => {
          const arr = row.emailDataCountByDate || [];
          const map = {};
          arr.forEach((o) => {
            map[o.dateStr] = o.count;
          });
          return map;
        };
        const rows = list.map((row) => {
          const counts = countByDate(row);
          const dayCells = dateColumns.map((d) => counts[d] ?? 0);
          return [
            escapeCsv(row.name),
            escapeCsv(row.suid),
            escapeCsv(row.email),
            escapeCsv(row.mobileNumber),
            ...dayCells,
          ];
        });
        const csvContent = [
          headers.join(","),
          ...rows.map((r) => r.join(",")),
        ].join("\n");
        const blob = new Blob(["\uFEFF" + csvContent], {
          type: "text/csv;charset=utf-8;",
        });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `email-data-count-${start_date}-to-${end_date}.csv`;
        link.click();
        URL.revokeObjectURL(link.href);
        ShowToast("Email data count CSV saved locally", Severty.SUCCESS);
        setEmailDataCountExportLoading(false);
      },
      onError: (err) => {
        ShowToast(err?.message || "Export failed", Severty.ERROR);
        setEmailDataCountExportLoading(false);
      },
    });
  };

  return (
    <Row gutter={[24, 0]}>
      <Col xs={24} xl={24}>
        <Card
          bordered
          className="criclebox tablespace mb-24"
          title={
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <CalendarOutlined />
              Attendance Export
            </span>
          }
          style={{ marginBottom: 24 }}
          bodyStyle={{ padding: "20px 24px" }}
        >
          <p style={{ marginBottom: 16, color: "#595959", fontSize: 13 }}>
            Pick start and end date. CSV with day-wise attendance (from EmailData) will download to your device.
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 12,
              padding: "12px 16px",
              background: "#fafafa",
              borderRadius: 8,
              border: "1px solid #f0f0f0",
            }}
          >
            <RangePicker
              value={attendanceExportRange}
              onChange={(dates) => setAttendanceExportRange(dates)}
              allowClear
              size="large"
              style={{ minWidth: 260 }}
              placeholder={["Start date", "End date"]}
              format="DD MMM YYYY"
            />
            <Button
              type="primary"
              size="large"
              icon={<DownloadOutlined />}
              onClick={handleExportAttendanceCSV}
              loading={attendanceExportLoading}
              style={{ minWidth: 160 }}
            >
              {attendanceExportLoading ? "Exporting…" : "Export CSV"}
            </Button>
          </div>
        </Card>
        <Card
          bordered
          className="criclebox tablespace mb-24"
          title={
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <DownloadOutlined />
              Email Data Count Export
            </span>
          }
          style={{ marginBottom: 24 }}
          bodyStyle={{ padding: "20px 24px" }}
        >
          <p style={{ marginBottom: 16, color: "#595959", fontSize: 13 }}>
            Pick start and end date. CSV with each user's total number of EmailData records per day will download.
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 12,
              padding: "12px 16px",
              background: "#fafafa",
              borderRadius: 8,
              border: "1px solid #f0f0f0",
            }}
          >
            <RangePicker
              value={emailDataCountExportRange}
              onChange={(dates) => setEmailDataCountExportRange(dates)}
              allowClear
              size="large"
              style={{ minWidth: 260 }}
              placeholder={["Start date", "End date"]}
              format="DD MMM YYYY"
            />
            <Button
              type="primary"
              size="large"
              icon={<DownloadOutlined />}
              onClick={handleExportEmailDataCountCSV}
              loading={emailDataCountExportLoading}
              style={{ minWidth: 160 }}
            >
              {emailDataCountExportLoading ? "Exporting…" : "Export CSV"}
            </Button>
          </div>
        </Card>
      </Col>
    </Row>
  );
}

export default DataExportPage;
