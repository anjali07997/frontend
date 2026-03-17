import React, { useEffect, useState } from "react";
import {
  Button,
  Input,
  Card,
  Row,
  Col,
  Avatar,
  Upload,
  Form,
  Divider,
} from "antd";
import { CameraOutlined } from "@ant-design/icons";
import { Severty, ShowToast } from "../../helper/toast";
import useRequest from "../../hooks/useRequest";
import DefaultAvatar from "../../assets/images/user.png";
import EmailVerificationModal from "../../components/EmailVerificationModal";
import { uploadFileToS3 } from "../../helper/uploadImage";

const FileType = ["image/png", "image/jpg", "image/jpeg"];

const ProfileSettings = () => {
  const [form] = Form.useForm();
  const { request } = useRequest();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refresh, setRefresh] = useState(false);

  const [profileFile, setProfileFile] = useState([]);
  const [profileImage, setProfileImage] = useState("");

  const [fssaiFile, setFssaiFile] = useState(null);
  const [otherDocsFiles, setOtherDocsFiles] = useState([]);

  const [modalVisible, setModalVisible] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    avatar: DefaultAvatar,
    mobileNumber: "",
    aadhaar: "",
    address: "",
    businessName: "",
    businessAddress: "",
    gst: "",
    fssaiDoc: null,
    otherDocs: [],
  });

  useEffect(() => {
    setLoading(true);
    request({
      url: "/restaurant/auth/get-profile",
      method: "GET",
      onSuccess: (res) => {
        setLoading(false);
        if (!res?.status) {
          ShowToast(res?.message || "Failed to fetch profile", Severty.ERROR);
          return;
        }

        const user = res.data || {};
        const restaurant = user.restaurant || {};

        const aadhaar = Array.isArray(user.aadhaar) ? user.aadhaar[0] || "" : user.aadhaar || "";
        const ownerAddress = Array.isArray(user.address) ? user.address[0] || "" : user.address || "";

        const businessName = restaurant.name || "";
        const businessAddress = restaurant.address || "";
        const gst = restaurant.gst || "";
        const fssaiDoc = restaurant.fssaiDoc || null;
        const otherDocs = restaurant.otherDocs || restaurant.images || [];

        const p = {
          name: user.name || "",
          email: user.email || "",
          avatar: user.profilePic || user.image || DefaultAvatar,
          mobileNumber: user.mobileNumber || "",
          aadhaar,
          address: ownerAddress,
          businessName,
          businessAddress,
          gst,
          fssaiDoc,
          otherDocs,
        };

        setFormData(p);
        setProfileImage(p.avatar);

        form.setFieldsValue({
          name: p.name,
          email: p.email,
          mobileNumber: p.mobileNumber,
          aadhaar: p.aadhaar,
          address: p.address,
          businessName: p.businessName,
          businessAddress: p.businessAddress,
          gst: p.gst,
          fssaiDoc: p.fssaiDoc,
          otherDocs: p.otherDocs,
        });

        if (p.fssaiDoc) {
          setFssaiFile({ uid: "fssai", name: "fssai", status: "done", url: p.fssaiDoc });
        }
        if (Array.isArray(p.otherDocs) && p.otherDocs.length) {
          setOtherDocsFiles(
            p.otherDocs.map((url, idx) => ({ uid: `doc-${idx}`, name: `doc-${idx + 1}`, status: "done", url }))
          );
        }
      },
      onError: (err) => {
        setLoading(false);
        ShowToast(err?.response?.data?.message || "Failed to fetch profile", Severty.ERROR);
      },
    });
  }, [refresh]);

  const beforeUpload = (file) => {
    if (!file) {
      ShowToast("Please select a file", Severty.ERROR);
      return false;
    }
    if (!FileType.includes(file.type)) {
      ShowToast("File format is not correct", Severty.ERROR);
      return false;
    }
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      ShowToast("Image must be smaller than 5 MB!", Severty.ERROR);
      return false;
    }
    return true;
  };

  const handleProfileUpload = ({ file }) => {
    setLoading(true);
    uploadFileToS3({ file, dirName: "cp/profile" })
      .then((data) => {
        const fileData = { uid: file.uid, name: file.name, status: "done", url: data.Location, thumbUrl: data.Location };
        setProfileFile([fileData]);
        setProfileImage(data.Location);
        form.setFieldsValue({ image: data.Location });
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  const handleRemoveProfile = () => {
    setProfileFile([]);
    setProfileImage("");
  };

  const handleBusinessFileUpload = async ({ file: uploadFile }, type = "fssai") => {
    setLoading(true);
    try {
      const data = await uploadFileToS3({ file: uploadFile, dirName: "cp/business" });
      const fileData = { uid: uploadFile.uid, name: uploadFile.name, status: "done", url: data.Location };
      if (type === "fssai") {
        setFssaiFile(fileData);
        setFormData((f) => ({ ...f, fssaiDoc: data.Location }));
        form.setFieldsValue({ fssaiDoc: data.Location });
      } else {
        setOtherDocsFiles((prev) => [...prev, fileData]);
        setFormData((f) => ({ ...f, otherDocs: [...(f.otherDocs || []), data.Location] }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveBusinessFile = (fileRecord, type = "fssai") => {
    if (type === "fssai") {
      setFssaiFile(null);
      setFormData((f) => ({ ...f, fssaiDoc: null }));
      form.setFieldsValue({ fssaiDoc: null });
    } else {
      setOtherDocsFiles((prev) => prev.filter((f) => f.uid !== fileRecord.uid));
      setFormData((f) => ({ ...f, otherDocs: (f.otherDocs || []).filter((url) => url !== fileRecord.url) }));
    }
  };

  const handleVerifyEmail = () => {
    request({
      url: "/mf/auth/send-email-verification-otp",
      method: "POST",
      data: { email: formData.email },
      onSuccess: () => {
        ShowToast("OTP sent to your email", Severty.SUCCESS);
        setModalVisible(true);
      },
      onError: (err) => {
        ShowToast(err?.response?.data?.message || "Failed to send OTP", Severty.ERROR);
      },
    });
  };

  const handleModalClose = (verified) => {
    setModalVisible(false);
    if (verified) setRefresh((r) => !r);
  };

  const handleSave = (values) => {
    const owner = {
      name: values.name,
      email: values.email,
      mobileNumber: values.mobileNumber,
      address: values.address,
      aadhaar: values.aadhaar,
      profilePic: profileFile.length > 0 ? profileFile[0].url : profileImage || null,
    };

    const business = {
      name: values.businessName,
      address: values.businessAddress,
      gst: values.gst,
      fssaiDoc: fssaiFile ? fssaiFile.url : formData.fssaiDoc,
      otherDocs: (otherDocsFiles || []).map((f) => f.url),
    };

    const payload = { owner, business };

    setLoading(true);
    request({
      url: "/restaurant/auth/update-profile",
      method: "POST",
      data: payload,
      onSuccess: (res) => {
        setLoading(false);
        if (res?.status) {
          ShowToast(res.message, Severty.SUCCESS);
          setFormData((prev) => ({ ...prev, ...owner, businessName: business.name, businessAddress: business.address, gst: business.gst, fssaiDoc: business.fssaiDoc, otherDocs: business.otherDocs }));
          form.setFieldsValue({
            name: owner.name,
            email: owner.email,
            mobileNumber: owner.mobileNumber,
            aadhaar: owner.aadhaar,
            address: owner.address,
            businessName: business.name,
            businessAddress: business.address,
            gst: business.gst,
          });
          setIsEditing(false);
          setRefresh((r) => !r);
        } else {
          ShowToast(res.message, Severty.ERROR);
        }
      },
      onError: (err) => {
        setLoading(false);
        ShowToast(err?.response?.data?.message || "Failed to save profile", Severty.ERROR);
      },
    });
  };

  return (
    <div>
      {/* <div className="page-inner-headding">
        <div className="main-new-inner-header">
          <h2>Profile & Settings</h2>
          <p>Manage your identity, security settings, and account preferences</p>
        </div>
        {!isEditing && (
          <Button type="primary" className="fill-button for-edit-profile" onClick={() => setIsEditing(true)}>
            Edit Profile
          </Button>
        )}
      </div>

      <Card style={{ marginTop: 24 }}>
        <Row gutter={16} align="middle">
          <Col>
            <div style={{ position: "relative", width: 120, height: 120 }}>
              <Avatar size={120} src={profileImage ? profileImage : formData.avatar} />
              {isEditing && (
                <Upload listType="picture" maxCount={1} beforeUpload={beforeUpload} customRequest={handleProfileUpload} onRemove={handleRemoveProfile} fileList={profileFile} action="">
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: 120,
                      height: 120,
                      background: "rgba(0,0,0,0.4)",
                      borderRadius: "50%",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      color: "#fff",
                      cursor: "pointer",
                    }}
                  >
                    <CameraOutlined style={{ fontSize: 24 }} />
                  </div>
                </Upload>
              )}
            </div>
          </Col>
          <Col flex="auto">
            <div className="profil-setting">
              <h4>Profile & Settings</h4>
              <h6>Update your personal details and profile picture</h6>
            </div>
          </Col>
        </Row>

        <div style={{ marginTop: 40 }}>
          {!isEditing ? (
            <>
              <Divider>Owner Details</Divider>
              <Row gutter={[24, 24]}>
                <Col span={24} md={12}>
                  <div className="inner-name-class">
                    <h4>Full Name</h4>
                    <h6>{formData.name}</h6>
                  </div>
                </Col>

                <Col span={24} md={12}>
                  <div className="inner-name-class">
                    <h4>Email Address</h4>
                    <h6>{formData.email}</h6>
                  </div>
                </Col>

                <Col span={24} md={12}>
                  <div className="inner-name-class">
                    <h4>Phone Number</h4>
                    <h6>{formData.mobileNumber}</h6>
                  </div>
                </Col>

                <Col span={24} md={12}>
                  <div className="inner-name-class">
                    <h4>Address</h4>
                    <h6>{formData.address}</h6>
                  </div>
                </Col>

                <Col span={24} md={12}>
                  <div className="inner-name-class">
                    <h4>Aadhaar Number</h4>
                    <h6>{formData.aadhaar}</h6>
                  </div>
                </Col>
              </Row>

              <Divider>Business Details</Divider>
              <Row gutter={[24, 24]}>
                <Col span={24} md={12}>
                  <div className="inner-name-class">
                    <h4>Business Name</h4>
                    <h6>{formData.businessName || "-"}</h6>
                  </div>
                </Col>

                <Col span={24} md={12}>
                  <div className="inner-name-class">
                    <h4>Business Address</h4>
                    <h6>{formData.businessAddress || "-"}</h6>
                  </div>
                </Col>

                <Col span={24} md={12}>
                  <div className="inner-name-class">
                    <h4>GST Number</h4>
                    <h6>{formData.gst || "-"}</h6>
                  </div>
                </Col>

                <Col span={24} md={12}>
                  <div className="inner-name-class">
                    <h4>FSSAI Document</h4>
                    {formData.fssaiDoc ? <a href={formData.fssaiDoc} target="_blank" rel="noreferrer">View</a> : <h6>-</h6>}
                  </div>
                </Col>

                <Col span={24} md={24}>
                  <div className="inner-name-class">
                    <h4>Other Documents</h4>
                    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                      {(formData.otherDocs || []).length > 0 ? (formData.otherDocs || []).map((url, idx) => (
                        <a key={idx} href={url} target="_blank" rel="noreferrer">Doc {idx + 1}</a>
                      )) : (<h6>-</h6>)}
                    </div>
                  </div>
                </Col>
              </Row>
            </>
          ) : (
            <Form layout="vertical" form={form} onFinish={handleSave}>
              <Row gutter={24}>
                <Col span={24} md={12}>
                  <Form.Item label="Full Name" name="name" rules={[{ required: true, message: "Please enter your full name" }]} normalize={(val) => val?.trimStart()}>
                    <Input placeholder="Enter Full Name" />
                  </Form.Item>
                </Col>

                <Col span={24} md={12}>
                  <Form.Item label="Email Address" name="email" rules={[{ required: true, message: "Please enter your email address" }, { type: "email", message: "Enter a valid email address" }]}>
                    <Input placeholder="Enter Email" />
                  </Form.Item>
                </Col>

                <Col span={24} md={12}>
                  <Form.Item label="Phone Number" name="mobileNumber" rules={[{ required: true, message: "Please enter your phone number" }, { pattern: /^[0-9]{10}$/, message: "Please enter a valid 10-digit phone number" }]}>
                    <Input placeholder="Enter Phone Number" maxLength={10} />
                  </Form.Item>
                </Col>

                <Col span={24} md={12}>
                  <Form.Item label="Address" name="address" rules={[{ required: true, message: "Please enter your address" }]}>
                    <Input.TextArea placeholder="Enter Address" rows={3} />
                  </Form.Item>
                </Col>

                <Col span={24} md={12}>
                  <Form.Item label="Aadhaar Number" name="aadhaar" rules={[{ required: true, message: "Please enter your Aadhaar number" }, { pattern: /^[0-9]{12}$/, message: "Please enter a valid 12-digit Aadhaar number" }]}>
                    <Input placeholder="Enter Aadhaar Number" maxLength={12} />
                  </Form.Item>
                </Col>
              </Row>

              <Divider>Business Details</Divider>
              <Row gutter={24}>
                <Col span={24} md={12}>
                  <Form.Item label="Business Name" name="businessName">
                    <Input placeholder="Enter Business Name" />
                  </Form.Item>
                </Col>

                <Col span={24} md={12}>
                  <Form.Item label="Business Address" name="businessAddress">
                    <Input.TextArea placeholder="Enter Business Address" rows={3} />
                  </Form.Item>
                </Col>

                <Col span={24} md={12}>
                  <Form.Item label="GST Number" name="gst">
                    <Input placeholder="Enter GST Number" />
                  </Form.Item>
                </Col>

                <Col span={24} md={12}>
                  <Form.Item label="FSSAI Document" name="fssaiDoc">
                    <Upload customRequest={({ file }) => handleBusinessFileUpload({ file }, "fssai")} onRemove={(file) => handleRemoveBusinessFile(file, "fssai")} fileList={fssaiFile ? [fssaiFile] : []}>
                      <Button type="link">Upload FSSAI</Button>
                    </Upload>
                  </Form.Item>
                </Col>

                <Col span={24} md={24}>
                  <Form.Item label="Other Documents" name="otherDocs">
                    <Upload multiple customRequest={({ file }) => handleBusinessFileUpload({ file }, "other")} onRemove={(file) => handleRemoveBusinessFile(file, "other")} fileList={otherDocsFiles}>
                      <Button type="link">Upload other documents</Button>
                    </Upload>
                  </Form.Item>
                </Col>
              </Row>

              <div className="profile-footer-button">
                <Button className="border-button" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button loading={loading} type="primary" className="fill-button" htmlType="submit">
                  Save Changes
                </Button>
              </div>
            </Form>
          )}
        </div>
      </Card>
      <EmailVerificationModal visible={modalVisible} onCancel={handleModalClose} email={formData.email} /> */}
    </div>
  );
};

export default ProfileSettings;
