import { useEffect, useRef, useState } from "react";
import { Form, Input, Button, Typography, Card } from "antd";
import { useLocation, useNavigate } from "react-router";
// import LogoImage from "../../assets/images/logo-dark.svg";
import useRequest from "../../hooks/useRequest";
import apiPath from "../../constants/apiPath";
import { Severty, ShowToast } from "../../helper/toast";

const { Link } = Typography;

export default function Otppage() {
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(50);
  const inputRefs = useRef([]);
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { request } = useRequest();
  const data = useLocation().state;
  const email = data?.email;


  useEffect(() => {
    let timer;
    if (resendTimer > 0) {
      timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendTimer]);

  const handleOtpChange = (value, index) => {
    if (/^\d$/.test(value)) {
      const values = form.getFieldValue("otp") || [];
      values[index] = value;
      form.setFieldsValue({ otp: values });

      if (index < 3) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !e.target.value && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = () => {
    const otp = inputRefs?.current?.map(({ input }) => input?.value)?.join("");
    const payload = { otp, email: data?.email };
    setLoading(true);
    request({
      url: apiPath.verifyOTP,
      method: "POST",
      data: payload,
      onSuccess: (data) => {
        setLoading(false);
        navigate("/sucessverified");
        ShowToast(data?.message, Severty.SUCCESS);
      },
      onError: (err) => {
        setLoading(false);
        ShowToast(err?.response?.data?.message, Severty.ERROR);
      },
    });
  };

  const handleResendOtp = () => {
    request({
      url: "/cp/auth/resend-otp",
      method: "POST",
      data: { email },
      onSuccess: () => {
        ShowToast("New OTP sent.", Severty.SUCCESS);
        setResendTimer(50);
        setLoading(false);
      },
      onError: () => {
        ShowToast("Failed to resend OTP.", Severty.ERROR);
        setLoading(false);
      },
    });
  };

  return (
    <>
      <div className="main-new_login-page-main-classs">
        <div className="login-header-main">
          {/* <img src={LogoImage} alt="" /> */}
        </div>
        <Card className="main-new_login-page-main-card">
          <div className="header-login">
            <h4>OTP Verification</h4>
            <h6>
              Enter the verification code we sent to your Email ID{" "}
              <span>{data?.email}</span>
            </h6>
          </div>

          <Form
            onFinish={handleVerify}
            layout="vertical"
            style={{ marginTop: 24 }}
          >
            <Form.Item name="otp">
              <div className="otp-input-classh">
                {[0, 1, 2, 3].map((_, index) => (
                  <Input
                    key={index}
                    maxLength={1}
                    style={{ width: 50, textAlign: "center" }}
                    onChange={(e) => handleOtpChange(e.target.value, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    ref={(el) => (inputRefs.current[index] = el)}
                  />
                ))}
              </div>
            </Form.Item>
            <div className="dont-receve-otp-main-div">
              <h5>Didn’t receive OTP? </h5>
              {resendTimer > 0 ? (
                <h5>
                  Resend OTP in <span>{resendTimer}s</span>
                </h5>
              ) : (
                <Link
                  onClick={handleResendOtp}
                  className="resend-otp-linkj"
                >
                  Resend OTP
                </Link>
              )}
            </div>
            <Form.Item className="continue-button">
              <Button type="primary" htmlType="submit" loading={loading}>
                Verify OTP
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </div>
    </>
  );
}
