import React, { useEffect } from "react";
import { Form, Input, Button, Typography, Card } from "antd";
import { useNavigate, useLocation } from "react-router-dom";
import useRequest from "../../hooks/useRequest";
import MyLifeSaverLogo from "../../assets/images/mylifesaverLogo.png";
import { Severty, ShowToast } from "../../helper/toast";

const { Title } = Typography;

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const { request } = useRequest();
  const [loading, setLoading] = React.useState(false);
  const [form] = Form.useForm();

  const [urlParams, setUrlParams] = React.useState({ token: "", adminId: "" });

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const tokenParam = query.get("token");
    const adminIdParam = query.get("adminId");

    if (tokenParam && adminIdParam) {
      setUrlParams({ token: tokenParam, adminId: adminIdParam });
    } else {
      ShowToast("Invalid password reset link.", Severty.ERROR);
      navigate("/login");
    }
  }, [location, navigate]);

  const onFinish = async (values) => {
    const { password } = values;

    setLoading(true);

    try {
      const response = await request({
        url: "/cp/auth/reset-password",
        method: "POST",
        data: {
          adminId: urlParams.adminId,
          token: urlParams.token,
          newPassword: password,
        },
        onSuccess: ({ data }) => {
          console.log("data", data);
          setLoading(false);
          ShowToast(
            data.message || "Password reset successfully! Please log in.",
            Severty.SUCCESS
          );

          // Logout and clear all local storage
          localStorage.clear();
          navigate("/login");
        },
        onError: (err) => {
          console.log("err", err);
          setLoading(false);
          ShowToast(
            err?.response?.data?.message || "Invalid Link",
            Severty.Error
          );
        },
      });
    } catch (error) {
      setLoading(false);

      const errorMessage =
        error?.response?.data?.message ||
        error.message ||
        "Failed to reset password.";
      ShowToast(errorMessage, Severty.ERROR);
      console.error("Error during password reset:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-new_login-page-main-classs">
        <div className="login-header-main">
        <img src={MyLifeSaverLogo} alt="My Life Saver" style={{ maxHeight: 48, width: "auto" }} />
      </div>
      <Card className="main-new_login-page-main-card">
        <div className="header-login" style={{ textAlign: "center" }}>
          <h4>Reset Password</h4>
          <h6>Create your new password</h6>
        </div>

        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item
            label="New Password"
            name="password"
            rules={[
              { required: true, message: "Please enter a new password" },
              {
                validator: (_, value) => {
                  const regex =
                    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
                  if (!value || regex.test(value)) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error(
                      "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one digit, and one special character."
                    )
                  );
                },
              },
            ]}
          >
            <Input.Password placeholder="Enter new password" />
          </Form.Item>

          <Form.Item
            label="Confirm Password"
            name="confirmPassword"
            dependencies={["password"]}
            rules={[
              { required: true, message: "Please confirm your password" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("Passwords do not match!"));
                },
              }),
            ]}
          >
            <Input.Password placeholder="Confirm your new password" />
          </Form.Item>

          <Form.Item className="continue-button">
            <Button type="primary" htmlType="submit" block loading={loading}>
              Reset Password
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
