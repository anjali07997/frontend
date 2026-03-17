import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

// Register necessary chart components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const BarGraph = ({ labels = [], graphData = [], labelName = "" }) => {
  // Prepare data for the chart
  const data = {
    labels: labels, // X-axis labels (bet IDs)
    datasets: [
      {
        label: labelName,
        data: graphData, // Y-axis data (counts)
        backgroundColor: "rgba(75, 192, 192, 0.2)", // Bar background color
        borderColor: "rgba(75, 192, 192, 1)", // Bar border color
        borderWidth: 1,
      },
    ],
  };

  // Chart options
  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
    },
  };

  return <Bar data={data} options={options} />;
};

export default BarGraph;
