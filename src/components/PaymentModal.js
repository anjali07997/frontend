import React, { useEffect, useState } from "react";
import { Modal, Button, Spin } from "antd";
import { useNavigate } from "react-router";
import {
  getCurrentReportCredits,
  hasEnoughReportCredits,
} from "../helper/creditHelper";
import { Severty, ShowToast } from "../helper/toast";
import useRequest from "../hooks/useRequest";

export default function PaymentModal({
  visible,
  onCancel,
  surveyType = "Team",
  members = 1,
  launchUrl,
  onPaymentSuccess,
  creditType = "report",
  hideCoupon = false,
}) {
  const navigate = useNavigate();
  const { request } = useRequest();

  const [showCouponInput, setShowCouponInput] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [disablePaymentButtons, setDisablePaymentButtons] = useState(false);
  const [couponResult, setCouponResult] = useState("");

  const [reportCredits, setReportCredits] = useState(0);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const fetchProfile = () => {
    setLoadingProfile(true);
    request({
      url: "/cp/auth/get-profile",
      method: "GET",
      onSuccess: (data) => {
        const arr = data?.data?.free_credits || [];
        const credits = arr.find((c) => c.type === "report")?.quantity || 0;
        setReportCredits(credits);
        setLoadingProfile(false);
      },
      onError: () => {
        setReportCredits(0);
        setLoadingProfile(false);
      },
    });
  };

  useEffect(() => {
    if (visible) {
      fetchProfile();
    }
  }, [visible]);

  const handleSuccess = () => {
    console.log(launchUrl, "launch url");
    ShowToast(
      "Report credits will be deducted once the survey is created.",
      Severty.INFO
    );
    onCancel();
    // If onPaymentSuccess callback is provided, call it instead of direct navigation
    if (onPaymentSuccess) {
      onPaymentSuccess({ paymentType: "Credit" });
    } else {
      // Fallback to direct navigation for backward compatibility
      navigate(launchUrl);
    }
  };

  const applyCoupon = (code) => {
    // setCouponLoading(true);
    // setTimeout(() => {
    //   if (code === "DISCOUNT50") {
    //     setCouponResult("Coupon applied successfully! 50% discount");
    //   } else {
    //     setCouponResult("Invalid coupon code");
    //   }
    //   setCouponLoading(false);
    //   setDisablePaymentButtons(false);
    // }, 1000);

    try {
      setCouponLoading(true);
      request({
        url: "/common/apply-coupon",
        method: "POST",
        data: { code: code },
        onSuccess: (res) => {
          if (res.status) {
            setCouponResult(res.message || "Coupon applied successfully!");
            ShowToast(
              "The coupon will applied upon survey creation and it will not affect your report credits.",
              Severty.INFO
            );
            setCouponLoading(false);
            setDisablePaymentButtons(false);
            setShowCouponInput(false);
            setCouponCode("");
            fetchProfile();
             if (onPaymentSuccess) {
              onPaymentSuccess({ paymentType: "Coupon", code: code });
            } else {
              navigate(launchUrl, {
                state: { paymentType: "Coupon", code: code },
              });
            }
          } else {
            ShowToast(res.message, Severty.ERROR);
            setCouponLoading(false);
          }
        },
        onError: (err) => {
          const msg =
            err.response?.data?.message || "Coupon invalid or not available.";
          setCouponResult(msg);
          ShowToast(msg, Severty.ERROR);
          setCouponLoading(false);
          setDisablePaymentButtons(false);
        },
      });
    } catch (err) {
      ShowToast(
        err.response?.data?.message || "Failed to Apply Coupon",
        Severty.ERROR
      );
      setCouponLoading(false);
    }
  };

  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      footer={null}
      centered
      closable={false}
      width={600}
      bodyStyle={{ textAlign: "center", padding: 24 }}
    >
      <h3>Payment Required</h3>
      <p>Please complete your payment to launch the survey.</p>
      <div style={{ marginTop: 20 }}>
        <Button onClick={onCancel}>Cancel</Button>

        {loadingProfile ? (
          <Spin style={{ marginLeft: 15 }} />
        ) : reportCredits > 0 ? (
          <Button
            type="primary"
            style={{ marginLeft: 10 }}
            onClick={handleSuccess}
            disabled={disablePaymentButtons}
          >
            Pay Now (Use {members} Credit{members > 1 ? "s" : ""})
          </Button>
        ) : (
          <>
            <Button
              type="primary"
              style={{ marginLeft: 10 }}
              onClick={() => navigate("/purchase-credits")}
              disabled={disablePaymentButtons}
            >
              Purchase Credits
            </Button>
            {/* <Button
              type="default"
              style={{ marginLeft: 10 }}
              onClick={handleSuccess}
              disabled={disablePaymentButtons}
            >
              Direct Pay
            </Button> */}
          </>
        )}

        {!hideCoupon && !showCouponInput && (
          <Button
            type="dashed"
            style={{ marginLeft: 10 }}
            onClick={() => {
              setShowCouponInput(true);
              setDisablePaymentButtons(true);
            }}
          >
            Apply Coupon
          </Button>
        )}

        {!hideCoupon && showCouponInput && (
          <div style={{ marginLeft: 10, marginTop: 20 }}>
            <Button
              type="primary"
              style={{ marginRight: 8 }}
              loading={couponLoading}
              onClick={() => {
                setShowCouponInput(false);
                setDisablePaymentButtons(false);
                setCouponLoading(false);
                setCouponCode("");
              }}
            >
              Cancel
            </Button>

            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Enter coupon code"
              style={{
                padding: "6px 12px",
                borderRadius: 4,
                border: "1px solid #ccc",
              }}
              disabled={couponLoading}
            />
            <Button
              type="primary"
              style={{ marginLeft: 8 }}
              loading={couponLoading}
              onClick={() => {
                if (!couponCode) {
                  ShowToast("Please enter a coupon code.", Severty.ERROR);
                  return;
                }
                applyCoupon(couponCode);
              }}
            >
              Apply
            </Button>
          </div>
        )}
        {!hideCoupon && couponResult && (
          <div
            style={{
              marginTop: 10,
              color: couponResult.includes("success") ? "green" : "red",
            }}
          >
            {couponResult}
          </div>
        )}
      </div>
      <div style={{ marginTop: 10, fontSize: 14 }}>
        Current Report Credits: {loadingProfile ? "Loading..." : reportCredits}
      </div>
    </Modal>
  );
}
