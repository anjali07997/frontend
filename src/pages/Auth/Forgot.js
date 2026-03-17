import React from "react";
import { Form, Input, Button, Card } from "antd";
import { useNavigate } from "react-router";
import MyLifeSaverLogo from "../../assets/images/mylifesaverLogo.png";
import useRequest from "../../hooks/useRequest";
import { ShowToast } from "../../helper/toast";

export default function ForgetPassword() {
  const navigate = useNavigate();
  const { request } = useRequest();

  const onFinish = (values) => {

    request({
      url: "restaurant/auth/forget-password",
      method: "POST",
      data: { email: values.email },
      onSuccess: (data) => {
        navigate("/login");
        ShowToast(data?.message, "success");
      },
      onError: (err) => {
        // navigate('/login');
        ShowToast(err?.response?.data?.message, "error");
      },
    });
  };

  return (
    <div className="main-new_login-page-main-classs">
      <div className="login-header-main">
        <img src={MyLifeSaverLogo} alt="My Life Saver" style={{ maxHeight: 48, width: "auto" }} />
      </div>
      <Card className="main-new_login-page-main-card">
        <div className="header-login" style={{ textAlign: "center" }}>
          <h4>Forgot Password</h4>
          <h6>Enter your registered email to receive a reset link</h6>
        </div>

        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item
            label="Email Address"
            name="email"
            rules={[
              { required: true, message: "Please enter your email address" },
              { type: "email", message: "Enter a valid email" },
            ]}
          >
            <Input placeholder="Enter your email address" />
          </Form.Item>

          <Form.Item className="continue-button">
            <Button type="primary" htmlType="submit">
              Send Password Reset Link
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
