import { useEffect } from "react";
import PaymentsucessImg from "../../assets/images/new-payment-success.gif";
import { useNavigate, useParams } from "react-router";
import useRequest from "../../hooks/useRequest";
import { Severty, ShowToast } from "../../helper/toast";
import { useSearchParams } from "react-router-dom";

const Success = () => {
    const { type } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { request } = useRequest();

  const creditType = "report" || searchParams.get("credit_type");
  const purchaseData = searchParams.get("purchaseData")
    ? JSON.parse(decodeURIComponent(searchParams.get("purchaseData")))
    : null;

  useEffect(() => {
    console.log(purchaseData,"purchaseData here ")
    let url = "/";
    if (type === "credit") url = "/purchase-credits";
    else if (type === "survey") url = "/tq-surveys";
    else if (type === "certificate") url = "/certificates";
    else url = "/";
    setTimeout(() => {
      navigate(url);
    }, 1500);
  }, [type, navigate]);

  const handlePurchase = async () => {
    try {
      request({
        url: `/cp/transactions/purchase`,
         data: {
          quantity: purchaseData.quantity || 1,
          credit_type: "report" || purchaseData.credit_type,
          unit_price: purchaseData.unit_price || 100,
          payment_method : purchaseData.payment_method || "card"
        },
        method: "POST",
        onSuccess: (data) => {
          console.log(data, "data fetch here");
          ShowToast("Purchase successful! Credits have been updated.", Severty.SUCCESS);
        },
        onError: (error) => {
          ShowToast(
            error.response?.data?.message ||
              "Failed to initiate purchase. Please try again.",
            Severty.ERROR
          );
        },
      });
    } catch (error) {
      console.error("Purchase failed:", error);
      ShowToast(
        "Failed to initiate purchase. Please try again.",
        Severty.ERROR
      );
    }
  };

  useEffect(() => {
    console.log(purchaseData,"purchaseData")
    if (creditType) {
      handlePurchase();
    }
  }, [creditType]);

  return (
    <div className="payment-success-container-main">
      <div className="payment-success-container">
        <div className="payment-success-card">
          <div className="icon-success">
            <img src={PaymentsucessImg} />
          </div>
          {/* <h2>Payment Successful</h2> */}
        </div>
      </div>
    </div>
  );
};

export default Success;
