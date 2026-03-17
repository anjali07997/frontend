'use client'; 

import React, { useEffect, useRef, useState } from 'react';
import { Form, Input, Button, Checkbox, Typography, Card } from 'antd';
import SuccessImage from '../../assets/images/newimages/check-big-Image.svg';
// import LogoImage from '../../assets/images/logo-dark.svg';

import { useNavigate } from 'react-router';
const { Link, Title, Text } = Typography;

export default function Verifysuccess() {
  const onFinish = (values) => {
    console.log('Success:', values);
  };
   const Navigate = useNavigate();
    const [form] = Form.useForm();
  const [resendTimer, setResendTimer] = useState(50);
  const inputRefs = useRef([]);

  useEffect(() => {
    let timer;
    if (resendTimer > 0) {
      timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendTimer]);

  const handleOtpChange = (value, index) => {
    if (/^\d$/.test(value)) {
      const values = form.getFieldValue('otp') || [];
      values[index] = value;
      form.setFieldsValue({ otp: values });

      // Move focus to next
      if (index < 3) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !e.target.value && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };



  return (
    <>
      <div className="main-new_login-page-main-classs">
        <div className="login-header-main">
          {/* <img src={LogoImage} alt="" /> */}
        </div>
        <Card className="main-new_login-page-main-card">
          <div className="verfied-check-images">
            <img src={SuccessImage} alt="SuccessImage" />
          </div>
          <div className="header-login">
            <h4>Successfully Verified</h4>
            <h6>
              
              Welcome to <span>Team Intelligence Hub! </span>
              <br />
              Your account is now set Up and ready to use.
            </h6>
          </div>
          <div className="continue-button" onClick={() => Navigate("/")}>
            <Button type="primary" htmlType="submit" block>
              Continue
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}
