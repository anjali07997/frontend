import { useEffect } from "react";
import PaymentDeniedImg from "../../assets/images/new-payment-failed.gif";
import { useNavigate, useParams } from "react-router";

const Cancel = () => {
  const { type } = useParams();
  const navigate = useNavigate();
  useEffect(() => {
    let url = "/";
    if (type === "credit") url = `/purchase-credits`;
    else if (type === "survey") url = `/tq-surveys`;
    else if (type === "certificate") url = `/certificates`;
    else url = `/`;
    setTimeout(() => {
        navigate(url)
    }, 1500);
  }, []);

  return (
    <div className="payment-success-container-main">
      <div className="payment-success-container">
        <div className="payment-success-card">
          <div className="icon-success">
            <img src={PaymentDeniedImg} />
          </div>
          {/* <h2>Payment Failed</h2> */}
        </div>
      </div>
    </div>
  );
};

export default Cancel;
