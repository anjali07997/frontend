import React, { useContext, useState } from "react";
import { Row, Col, Form, Input, Button, Card, Typography } from "antd";
import useRequest from "../../hooks/useRequest";
import apiPath from "../../constants/apiPath";
import { useNavigate } from "react-router";
import { Severty, ShowToast } from "../../helper/toast";
import { AuthContext } from "../../context/AuthContext";

const { Title, Paragraph } = Typography;

const ChangePasswordForm = () => {
  const [form] = Form.useForm();
  const { logout } = useContext(AuthContext);
  const [loading, setLoading] = useState();
  const { request } = useRequest();
  const navigate = useNavigate();

  const handleSubmit = (values) => {
    console.log("Password change values:", values);
    const payload = {
      ...values,
    };
    delete payload.confirmPassword;
    setLoading(true);
    request({
      url: apiPath.changePassword,
      method: "PUT",
      data: payload,
      onSuccess: (data) => {
        setLoading(false);
        ShowToast(data.message, Severty.SUCCESS);
      },
      onError: (err) => {
        setLoading(false);
        ShowToast(err?.response?.data?.message, Severty.ERROR);
      },
    });
  };

  return (
    <div>
      <Card style={{ borderRadius: 12 }}>
        <Title level={4}>Change Password</Title>
        <Paragraph type="secondary" style={{ marginBottom: 32 }}>
          Update your login credentials to keep your account secure
        </Paragraph>

        <Form layout="vertical" form={form} onFinish={handleSubmit}>
          <Row gutter={24}>
            <Col xs={24} md={8}>
              <Form.Item
                label="Current Password"
                name="oldPassword"
                rules={[
                  {
                    required: true,
                    message: "Please enter your current password",
                  },
                ]}
              >
                <Input placeholder="Enter current password" />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item
                label="New Password"
                name="newPassword"
                rules={[
                  { required: true, message: "Please enter a new password" },
                  {
                    validator: (_, value) => {
                      const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
                      if (!regex.test(value)) {
                        return Promise.reject(new Error('Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one digit, and one special character.'));
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <Input placeholder="Enter your new password" />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item
                label="Confirm New Password"
                name="confirmPassword"
                dependencies={["newPassword"]}
                rules={[
                  {
                    required: true,
                    message: "Please confirm your new password",
                  },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue("newPassword") === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(
                        new Error("Passwords do not match")
                      );
                    },
                  }),
                ]}
              >
                <Input placeholder="Re-Enter your confirm new password" />
              </Form.Item>
            </Col>
          </Row>

          <div className="profile-footer-button">
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              className="fill-button"
            >
              Change Password
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default ChangePasswordForm;
