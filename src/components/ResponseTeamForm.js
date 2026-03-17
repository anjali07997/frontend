import { Form, Radio, Input, Button, Card } from "antd";
import { useEffect, useState } from "react";
import TeamImage from "../assets/images/newimages/team-surveyss-image.png";
import { useNavigate, useParams } from "react-router";
import useRequest from "../hooks/useRequest";
import { Severty, ShowToast } from "../helper/toast";

const { TextArea } = Input;

const options = [
  { label: "Strongly disagree", value: "strongly_disagree" },
  { label: "Disagree", value: "disagree" },
  { label: "Disagree somewhat", value: "disagree_somewhat" },
  { label: "Neither agree or disagree", value: "neutral" },
  { label: "Agree somewhat", value: "agree_somewhat" },
  { label: "Agree", value: "agree" },
  { label: "Strongly agree", value: "strongly_agree" },
];

const questions = [
  "When someone makes a mistake on this team, it is not held against them.",
  "Members of this team are able to bring up problems and tough issues.",
  "People on this team never reject others for being different.",
  "It is safe to take a risk on this team.",
  "It is easy to ask other members of this team for help.",
  "No one on this team would deliberately act in a way that undermines my efforts.",
  "Working with members of this team, my unique skills and talents are valued and utilized.",
];

const SurveyFormNew = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [survey, setSurvey] = useState({});
  const { id } = useParams();
  const { request } = useRequest();

  useEffect(() => {
    request({
      url: `cp/survey/getSurvey/${id}`,
      method: "GET",
      data: {},
      onSuccess: (data) => {
        console.log(data);
        setSurvey(data || {});
      },
      onError: (error) => {
        ShowToast(error?.message, "error");
        console.log(error);
      },
    });
  }, [id]);

  const handleSubmit = (values) => {
    let allQuestions = [...questions, ...survey?.openQuestions];
    const responses = Object.keys(values).map((q, idx) => ({
      question: allQuestions[idx],
      answer: values[q],
    }));
    console.log(values);
    request({
      url: `cp/survey/respond`,
      method: "POST",
      data: { id, responses, isLeader: false },
      onSuccess: (data) => {
        console.log(data, "data here");
        window.location.href ='http://103.189.173.7:3838/thank-you'
        ShowToast(data?.message, Severty.SUCCESS);
      },
      onError: (error) => {
        console.log(error, "error onErorr");
        ShowToast(error.response?.data?.message, Severty.ERROR);
      },
    });
  };

  return (
    <>
      <div style={{ padding: 24, display: "flex", justifyContent: "center" }}>
        <Card className="survery_new_cardd" style={{ width: 900 }}>
          <div className="new-survery-card-header">
            <img src={TeamImage} />
            <h4>{survey?.teamName}</h4>
          </div>
          <div className="new-survery-card-header-secondd">
            This survey is all about the team !
          </div>
          <div className="new-survesy-formm">
            <Form form={form} layout="vertical" onFinish={handleSubmit}>
              {questions.map((q, index) => (
                <Form.Item
                  key={index}
                  name={`q${index + 1}`}
                  label={`${index + 1}. ${q}`}
                  rules={[
                    { required: true, message: "Please select an option" },
                  ]}
                >
                  <Radio.Group options={options} />
                </Form.Item>
              ))}

              {survey?.openQuestions?.map((q, index) => {
                return (
                  <Form.Item
                    name={`q${index + 8}`}
                    label={q || "Open Question ?"}
                    rules={[
                      { required: true, message: "Please provide your answer" },
                    ]}
                  >
                    <TextArea rows={4} placeholder="Type your answer here..." />
                  </Form.Item>
                );
              })}

              <Form.Item>
                <div className="main-new-next-button">
                  <Button type="primary" onClick={() => navigate(-1)}>
                    Prev
                  </Button>
                  <Button htmlType="submit" type="primary">
                    Done
                  </Button>
                </div>
              </Form.Item>
            </Form>
          </div>
        </Card>
      </div>
    </>
  );
};

export default SurveyFormNew;
