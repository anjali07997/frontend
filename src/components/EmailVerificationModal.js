import React, { useEffect, useRef, useState } from "react";
import { Modal, Input, Button, Typography } from "antd";
import { Severty, ShowToast } from "../helper/toast";
import useRequest from "../hooks/useRequest";

const { Link } = Typography;

const EmailVerificationModal = ({ visible, onCancel, email }) => {
  const { request } = useRequest();
  const [otpValues, setOtpValues] = useState(["", "", "", "", "", ""]);
  const [resendTimer, setResendTimer] = useState(30);
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer((t) => t - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  useEffect(() => {
    if (visible) {
      setOtpValues(["", "", "", "", "", ""]);
      setResendTimer(30);
    }
  }, [visible]);

  const handleOtpChange = (value, index) => {
    if (!/^\d*$/.test(value)) return;
    const updated = [...otpValues];
    updated[index] = value;
    setOtpValues(updated);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      if (otpValues[index]) {
        const updated = [...otpValues];
        updated[index] = "";
        setOtpValues(updated);
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handlePaste = (e) => {
    const pasteData = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(pasteData)) {
      const digits = pasteData.split("");
      setOtpValues(digits);
      inputRefs.current[5]?.focus();
    }
  };

  const handleVerify = () => {
    const otpString = otpValues.join("");
    if (otpString.length !== 4) {
      ShowToast("Enter all 4 digits", Severty.ERROR);
      return;
    }

    setLoading(true);

    request({
      url: "/cp/auth/verify-email-otp",
      method: "POST",
      data: { email, otp: otpString },
      onSuccess: (data) => {
        ShowToast("Email verified successfully", Severty.SUCCESS);
        setLoading(false);
        onCancel(true); // pass true to indicate success
      },
      onError: (err) => {
        ShowToast(
          err?.response?.data?.message || "Verification failed",
          Severty.ERROR
        );
        setLoading(false);
      },
    });
  };

  const handleResendOtp = () => {
    request({
      url: "/cp/auth/send-email-otp",
      method: "POST",
      data: { email },
      onSuccess: () => {
        ShowToast("New OTP sent to your email", Severty.SUCCESS);
        setOtpValues(["", "", "", "", "", ""]);
        setResendTimer(30);
      },
      onError: () => {
        ShowToast("Failed to resend OTP", Severty.ERROR);
      },
    });
  };

  const handleCancel = () => {
    setOtpValues(["", "", "", "", "", ""]);
    setResendTimer(30);
    onCancel(false);
  };

  return (
    <Modal
      title="Verify Email"
      visible={visible}
      onCancel={handleCancel}
      footer={null}
      centered
    >
      <div style={{ textAlign: "center" }}>
        <p>Enter the 4-digit code sent to {email}</p>
        <div style={{ display: "flex", justifyContent: "center", gap: "8px", margin: "20px 0" }}>
          {[0, 1, 2, 3].map((index) => (
            <Input
              key={index}
              maxLength={1}
              style={{ width: 40, textAlign: "center" }}
              value={otpValues[index]}
              onChange={(e) => handleOtpChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onPaste={handlePaste}
              ref={(el) => (inputRefs.current[index] = el)}
            />
          ))}
        </div>
        <div style={{ marginBottom: 16 }}>
          {resendTimer > 0 ? (
            <p>Resend OTP in {resendTimer}s</p>
          ) : (
            <Link onClick={handleResendOtp}>Resend OTP</Link>
          )}
        </div>
        <Button type="primary" onClick={handleVerify} loading={loading} block>
          Verify
        </Button>
      </div>
    </Modal>
  );
};

export default EmailVerificationModal;