import axios from "axios";

const Checkout = () => {
  const data = [{ name: "Example Product 1", price: 20, quantity: 1 }];

  const handleCheckout = async () => {
    try {
      const response = await axios.post(
        "http://localhost:8024/api/cp/stripe/create-session",
        { data },
      );
      window.location.href = response.data.url;
    } catch (error) {
      console.error("Error during checkout:", error);
    }
  };

  return (
    <div>
      <h1>Generate Report</h1>
      {data?.map((product, index) => (
        <div key={index}>
          <h2>{product.name}</h2>
          <p>Price: ${product.price}</p>
          <p>Quantity: {product.quantity}</p>
        </div>
      ))}
      <button onClick={handleCheckout}>Pay with Stripe</button>
    </div>
  );
};

export default Checkout;
