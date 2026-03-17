import { useState } from "react";
import { Form, Input, Button, Checkbox, Card, Upload, Divider } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router";
import LogoImage from "../../assets/images/Team Intelligence Hub-logo.svg";
import useRequest from "../../hooks/useRequest";
import apiPath from "../../constants/apiPath";
import { Severty, ShowToast } from "../../helper/toast";
import { uploadFileToS3 } from "../../helper/uploadImage";

export default function RestaurantRegister() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { request } = useRequest();
    const [fssaiFile, setFssaiFile] = useState(null);
    const [otherDocsFiles, setOtherDocsFiles] = useState([]);
  const [formData, setFormData] = useState({
      name: "",
      email: "",
      mobileNumber: "",
      aadhaar: "",
      address: "",
      businessName: "",
      businessAddress: "",
      gst: "",
      fssaiDoc: null,
      otherDocs: [],
    });
  const handleRegister = (values) => {
    setLoading(true);

    const payload = {
      owner: {
        name: values?.ownerName?.trim(),
        email: values?.ownerEmail?.trim(),
        mobileNumber: values?.ownerPhone?.trim(),
        address: values?.ownerAddress?.trim(),
        aadhaar: values?.ownerAadhaar?.trim(),
      },
      business: {
        name: values?.businessName?.trim(),
        address: values?.businessAddress?.trim(),
        gst: values?.gst?.trim(),
           fssaiDoc: fssaiFile ? fssaiFile.url : formData.fssaiDoc,
      otherDocs: (otherDocsFiles || []).map((f) => f.url),
        latitude: 26.9124,
        longitude: 75.7873,
      },
    };

    request({
      url: "/restaurant/auth/signUp",
      method: "POST",
      data: payload,
      onSuccess: (data) => {
        if(data.error){
           ShowToast(data.error, Severty.ERROR);
           return;
        }
        setLoading(false);
        ShowToast("Account Created ,password will be send on your email", Severty.SUCCESS);
        navigate("/login");
      },
      onError: (err) => {
        setLoading(false);
        ShowToast(err, Severty.ERROR);
      },
    });
  };

  const handleRemoveBusinessFile = (fileRecord, type = "fssai") => {
    if (type === "fssai") {
      setFssaiFile(null);
      setFormData((f) => ({ ...f, fssaiDoc: null }));
      Form.setFieldsValue({ fssaiDoc: null });
    } else {
      setOtherDocsFiles((prev) => prev.filter((f) => f.uid !== fileRecord.uid));
      setFormData((f) => ({ ...f, otherDocs: (f.otherDocs || []).filter((url) => url !== fileRecord.url) }));
    }
  };

  const handleBusinessFileUpload = async ({ file: uploadFile }, type = "fssai") => {
      setLoading(true);
      try {
        const data = await uploadFileToS3({ file: uploadFile, dirName: "cp/business" });
        const fileData = { uid: uploadFile.uid, name: uploadFile.name, status: "done", url: data.Location };
        if (type === "fssai") {
          setFssaiFile(fileData);
          setFormData((f) => ({ ...f, fssaiDoc: data.Location }));
          Form.setFieldsValue({ fssaiDoc: data.Location });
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

  return (
    <div className="main-new_login-page-main-classs">
      <div className="login-header-main">
        <img src={LogoImage} alt="" />
      </div>
      <Card className="main-new_login-page-main-card" style={{ maxWidth: "600px", width: "100vw" }}>
        <div className="header-login">
          <h4>Restaurant Registration</h4>
          <h6>Register your restaurant to get started</h6>
        </div>

        <Form layout="vertical" id="restaurant-register-form" onFinish={handleRegister} style={{ display:"flex",flexDirection:"column",gap:"20px"}}>
          {/* ================== Owner Section ================== */}
          <div>
          <Divider orientation="left" style={{ fontWeight: "bold" }}>
            Owner Details
          </Divider>

          <Form.Item label="Owner Name" name="ownerName" rules={[{ required: true, message: "Please enter owner name" }]}>
            <Input placeholder="Enter owner name" />
          </Form.Item>
     <Form.Item
            label="Email"
            name="ownerEmail"
            rules={[
              { required: true, message: "Please enter email" },
              { type: "email", message: "Enter a valid email address" },
            ]}
          >
            <Input placeholder="Enter email" />
          </Form.Item>

          <Form.Item
            label="Phone"
            name="ownerPhone"
            rules={[
              { required: true, message: "Please enter phone number" },
              {
                pattern: /^[6-9]\d{9}$/,
                message: "Enter a valid 10-digit phone number",
              },
            ]}
          >
            <Input placeholder="Enter phone number" maxLength={10} />
          </Form.Item>

          <Form.Item label="Address" name="ownerAddress" rules={[{ required: true, message: "Please enter address" }]}>
            <Input.TextArea rows={2} placeholder="Enter owner address" />
          </Form.Item>

             <Form.Item
            label="Aadhaar Number"
            name="ownerAadhaar"
            rules={[
              { required: true, message: "Please enter Aadhaar number" },
              {
                pattern: /^\d{12}$/,
                message: "Aadhaar number must be 12 digits",
              },
            ]}
          >
            <Input placeholder="Enter Aadhaar number" maxLength={12} />
          </Form.Item>

          </div>

          {/* ================== Business Section ================== */}

        <div>
          <Divider orientation="left" style={{ fontWeight: "bold" }}>
            Business Details
          </Divider>

          <Form.Item label="Business Name" name="businessName" rules={[{ required: true, message: "Please enter business name" }]}>
            <Input placeholder="Enter business name" />
          </Form.Item>

          <Form.Item label="Business Address" name="businessAddress" rules={[{ required: true, message: "Please enter business address" }]}>
            <Input.TextArea rows={2} placeholder="Enter business address" />
          </Form.Item>

           <Form.Item
            label="GST Number"
            name="gst"
            rules={[
              { required: true, message: "Please enter GST number" },
              {
                pattern: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
                message: "Enter a valid GST number",
              },
            ]}
          >
            <Input placeholder="Enter GST number" maxLength={15} />
          </Form.Item>
          <Form.Item label="FSSAI Document" name="fssaiDoc">
                    <Upload customRequest={({ file }) => handleBusinessFileUpload({ file }, "fssai")} onRemove={(file) => handleRemoveBusinessFile(file, "fssai")} fileList={fssaiFile ? [fssaiFile] : []}>
                      <Button type="link">Upload FSSAI</Button>
                    </Upload>
                  </Form.Item>
         <Form.Item label="Other Documents" name="otherDocs">
                            <Upload multiple customRequest={({ file }) => handleBusinessFileUpload({ file }, "other")} onRemove={(file) => handleRemoveBusinessFile(file, "other")} fileList={otherDocsFiles}>
                              <Button type="link">Upload other documents</Button>
                            </Upload>
                          </Form.Item>
          </div>

          {/* Terms & Continue */}
          <Form.Item
            name="agree"
            valuePropName="checked"
            rules={[
              {
                validator: (_, value) =>
                  value ? Promise.resolve() : Promise.reject(new Error("You must agree to continue")),
              },
            ]}
          >
            <Checkbox>I agree to the Terms & Conditions</Checkbox>
          </Form.Item>

          <Form.Item className="continue-button">
            <Button type="primary" htmlType="submit" loading={loading}>
              Register
            </Button>
          </Form.Item>

          <div className="dont-hav-account-line">
            Already registered?
            <span onClick={() => navigate("/login")}> Log in here</span>
          </div>
        </Form>
      </Card>
    </div>
  );  
}
