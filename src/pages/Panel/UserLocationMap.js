import { useContext, useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import moment from "moment";
import { Card, Row, Col, Button, Spin, Typography, DatePicker, Table } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import "leaflet/dist/leaflet.css";
import { AppStateContext } from "../../context/AppContext";
import useRequest from "../../hooks/useRequest";
import apiPath from "../../constants/apiPath";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const defaultCenter = [28.6139, 77.209];
const MAP_HEIGHT = 520;
const MAP_ZOOM = 14;          

function MapFitBounds({ locations }) {
  const map = useMap();
  useEffect(() => {
    if (!locations || locations.length === 0) return;
    const points = locations
      .filter((loc) => loc.latitude != null && loc.longitude != null)
      .map((loc) => [Number(loc.latitude), Number(loc.longitude)]);
    if (points.length === 0) return;
    if (points.length === 1) {
      map.flyTo(points[0], MAP_ZOOM);
    } else {
      const bounds = L.latLngBounds(points);
      map.flyToBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [locations, map]);
  return null;
}

function UserLocationMapPage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { setPageHeading } = useContext(AppStateContext);
  const { request } = useRequest();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(() => moment());

  setPageHeading("User Location");

  useEffect(() => {
    if (!userId) {
      setError("Invalid user");
      setLoading(false);
      return;
    }
    request({
      url: `${apiPath.getUserLocation}/${userId}`,
      method: "GET",
      onSuccess: (response) => {
        setData(response && response.data ? response.data : null);
        setError(null);
        setLoading(false);
      },
      onError: (err) => {
        setError(err?.message || "Failed to load location");
        setLoading(false);
      },
    });
  }, [userId]);

  const user = data?.user;
  const allLocations = Array.isArray(data?.locations) ? data.locations : [];

  const locations = useMemo(() => {
    if (!selectedDate) return allLocations;
    const selectedDay = moment(selectedDate).format("YYYY-MM-DD");
    return allLocations.filter((loc) => {
      if (!loc.mailReceivedAt) return true;
      const locDay = moment.utc(loc.mailReceivedAt).local().format("YYYY-MM-DD");
      return locDay === selectedDay;
    });
  }, [allLocations, selectedDate]);

  const hasLocations = locations.length > 0;
  const mapCenter = hasLocations
    ? [Number(locations[0].latitude), Number(locations[0].longitude)]
    : defaultCenter;

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: 320 }}>
        <Spin size="large" tip="Loading location…" />
      </div>
    );
  }

  if (error || !user) {
    return (
      <Card>
        <Typography.Text type="danger">{error || "User not found"}</Typography.Text>
        <div style={{ marginTop: 12 }}>
          <Button type="primary" icon={<ArrowLeftOutlined />} onClick={() => navigate("/user-management")}>
            Back to User Management
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div>
      <Row gutter={[16, 16]} align="middle">
        <Col flex="none">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate("/user-management")}
          >
            Back to User Management
          </Button>
        </Col>
        <Col flex="auto" style={{ minWidth: 0 }}>
          <Card size="small" bodyStyle={{ padding: "8px 16px" }} style={{ display: "inline-block" }}>
            <span style={{ marginRight: 20 }}><strong>Name:</strong> {user.name || "—"}</span>
            <span><strong>Mobile:</strong> {user.mobileNumber || "—"}</span>
          </Card>
        </Col>
      </Row>
      <Row style={{ marginTop: 12 }}>
        <Col xs={24}>
          <Card
            title="Map"
            size="small"
            extra={
              <DatePicker
                allowClear
                value={selectedDate}
                onChange={(date) => setSelectedDate(date || moment())}
                style={{ marginBottom: 0 }}
              />
            }
          >
            <div style={{ height: MAP_HEIGHT, borderRadius: 8, overflow: "hidden", marginTop: 8 }}>
              <MapContainer
                center={mapCenter}
                zoom={hasLocations ? MAP_ZOOM : 5}
                style={{ height: "100%", width: "100%" }}
                scrollWheelZoom
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapFitBounds locations={locations} />
                {locations.map((loc, index) => {
                  if (loc.latitude == null || loc.longitude == null) return null;
                  const pos = [Number(loc.latitude), Number(loc.longitude)];
                  const timeOnly = loc.mailReceivedAt
                    ? new Date(loc.mailReceivedAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
                    : "";
                  return (
                    <Marker key={index} position={pos}>
                      <Tooltip permanent direction="top" offset={[0, -24]}>
                        #{index + 1} {timeOnly ? `— ${timeOnly}` : ""}
                      </Tooltip>
                      <Popup>
                        <div style={{ minWidth: 180 }}>
                          <strong>#{index + 1}</strong> {timeOnly}
                          {loc.location && <div style={{ fontSize: 11, marginTop: 4 }}>{loc.location}</div>}
                          {loc.imageUrl && (
                            <div style={{ marginTop: 8 }}>
                              <img
                                src={loc.imageUrl}
                                alt=""
                                style={{
                                  maxWidth: "100%",
                                  width: 200,
                                  height: "auto",
                                  borderRadius: 8,
                                  display: "block",
                                }}
                              />
                            </div>
                          )}
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>
            </div>
          </Card>
          <Card title="Location history" size="small" style={{ marginTop: 16 }}>
            <Table
              dataSource={locations.map((loc, i) => ({ ...loc, key: i }))}
              columns={[
                { title: "#", dataIndex: "key", width: 48, render: (_, __, i) => i + 1 },
                {
                  title: "Date & Time",
                  dataIndex: "mailReceivedAt",
                  key: "mailReceivedAt",
                  render: (val) => val ? moment(val).format("DD MMM YYYY, hh:mm A") : "—",
                },
                { title: "Location", dataIndex: "location", key: "location", ellipsis: true, render: (v) => v || "—" },
                {
                  title: "Latitude",
                  dataIndex: "latitude",
                  key: "latitude",
                  width: 110,
                  render: (v) => (v != null ? Number(v).toFixed(5) : "—"),
                },
                {
                  title: "Longitude",
                  dataIndex: "longitude",
                  key: "longitude",
                  width: 110,
                  render: (v) => (v != null ? Number(v).toFixed(5) : "—"),
                },
                {
                  title: "Image",
                  dataIndex: "imageUrl",
                  key: "imageUrl",
                  width: 80,
                  render: (url) =>
                    url ? (
                      <a href={url} target="_blank" rel="noopener noreferrer">
                        View
                      </a>
                    ) : (
                      "—"
                    ),
                },
              ]}
              pagination={{ pageSize: 10, showSizeChanger: true, pageSizeOptions: ["10", "20", "50"] }}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default UserLocationMapPage;
