import { Form, Radio, Button, Card } from "antd";
import { useEffect, useState } from "react";
import TeamImage from "../assets/images/team-image-new.png";
import { useNavigate, useParams } from "react-router";
import useRequest from "../hooks/useRequest";
import { Severty, ShowToast } from "../helper/toast";

const options = [
  { label: "I never or very seldomly do this.", value: "never_seldom" },
  { label: "I do this but rather infrequently.", value: "infrequently" },
  { label: "I do this regularly.", value: "regularly" },
  { label: "I do this quite frequently.", value: "frequently" },
  {
    label: "This is how I behave with this team nearly all the time.",
    value: "always",
  },
];

const questions = [
  "I share my own mistakes and the learning from them with team members",
  "I bring up problems and tough issues for the team to discuss and find solutions",
  "I am authentic with team members and open about my own biases",
  "I propose new initiatives or untested ideas for the team to explore",
  "When facing challenges, I ask team members for help",
  "I communicate to team members in a transparent way what I am working on",
  "I contribute my skills and talents to the team and am clear about which skills I lack",
  "When team members share a mistake, I focus on the issue, not the person, and look for learning",
  "When team members bring up problems and tough issues, I ask questions to explore and understand",
  "I openly embrace the diversity amongst team members, including those aspects that are very different from my own",
  "When team members propose untested ideas or new initiatives, I embrace them and am willing to take the risk with the team",
  "I encourage team members to ask for help and respond positively when they do",
  "I ensure that my own activities do not undermine the efforts of the team members",
  "I value and express appreciation for team members’ skills and talents",
  "I encourage sharing and learning from mistakes and do not allow negative reactions or blaming from anyone in the team",
  "I encourage members to speak up about problems and issues and ensure that these are explored by the team",
  "I ensure that the team hears and explores all points of view, even if the majority thinks in a certain way",
  "I ensure new ideas or initiatives are reviewed thoroughly by the team before decisions are made and do not allow ideas to be rejected out of hand",
  "I encourage team members to ask for help and for others in the team to offer their help",
  "I promote coordination so members’ activities don’t negatively impact others’ activities and act when contradictions exist",
  "I create opportunities for team members to use their specific skills and talents to contribute to the team’s performance",
];

const SurveyFormNew = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [survey, setSurvey] = useState({});
  const { id } = useParams();
  const { request } = useRequest();

  const [page, setPage] = useState(0); // current page index (0 = first)
  const pageSize = 7; // questions per page
  const totalPages = Math.ceil(questions.length / pageSize);

  // Parts ke heading/text define kar do
  const partTexts = [
    { heading: "Part 1", text: "I take interpersonal risks." },
    {
      heading: "Part 2",
      text: "I react when members take interpersonal risks",
    },
    {
      heading: "Part 3",
      text: "I promote interpersonal risk-taking in the team and intervene when members react negatively",
    },
  ];

  useEffect(() => {
    request({
      url: `cp/survey/getSurvey/${id}`,
      method: "GET",
      data: {},
      onSuccess: (data) => {
        setSurvey(data || {});
      },
      onError: (error) => {
        ShowToast(error?.message, "error");
      },
    });
  }, [id]);

  const handleSubmit = async () => {
    try {
      await form.validateFields();
      const values = form.getFieldsValue(true);
      const responses = Object.keys(values).map((q, idx) => ({
        question: questions[idx],
        answer: values[q],
      }));
      console.log("Submitting responses:", responses);

      request({
        url: `cp/survey/respond`,
        method: "POST",
        data: { id, responses, isLeader: true },
        onSuccess: (data) => {
          console.log(data, "data here");
          ShowToast(data?.message, Severty.SUCCESS);
        },
        onError: (error) => {
          console.log(error, "error onError");
          ShowToast(error.response?.data?.message, Severty.ERROR);
        },
      });
    } catch (error) {
      console.log("Validation failed:", error);
      ShowToast("Please fill all required fields", Severty.ERROR);
    }
  };

  // Current page ke questions
  const currentQuestions = questions.slice(
    page * pageSize,
    (page + 1) * pageSize
  );

  return (
    <div style={{ padding: 24, display: "flex", justifyContent: "center" }}>
      <Card className="survery_new_cardd" style={{ width: 900 }}>
        <div className="new-survery-card-header new-survery-card-header-neww">
          <img src={TeamImage} alt="Team" />
          <h4>Copy of Self Assessment Jakkreephan (Jakk) for Yogesh</h4>
        </div>

        {/* 👇 Part heading + text dynamically */}
        <div className="new-survery-card-header-secondd">
          {partTexts[page]?.heading} : {partTexts[page]?.text}
        </div>

        <div className="new-survesy-formm">
          <Form form={form} layout="vertical" onFinish={handleSubmit}>
            {currentQuestions.map((q, index) => {
              const actualIndex = page * pageSize + index;
              return (
                <Form.Item
                  key={actualIndex}
                  name={`q${actualIndex + 1}`}
                  label={`${actualIndex + 1}. ${q}`}
                  rules={[
                    { required: true, message: "Please select an option" },
                  ]}
                >
                  <Radio.Group options={options} />
                </Form.Item>
              );
            })}

            <Form.Item>
              <div
                className="main-new-next-button"
                style={{ display: "flex", gap: "10px" }}
              >
                {page == 0 && (
                  <Button type="primary" onClick={() => navigate(-1)}>
                    Prev
                  </Button>
                )}
                {page > 0 && (
                  <Button
                    type="primary"
                    onClick={() => {
                      setPage(page - 1);
                    }}
                  >
                    Prev
                  </Button>
                )}
                {page < totalPages - 1 ? (
                  <Button
                    type="primary"
                    onClick={async () => {
                      try {
                        const currentFieldNames = currentQuestions.map(
                          (_, index) => {
                            const actualIndex = page * pageSize + index;
                            return `q${actualIndex + 1}`;
                          }
                        );

                        await form.validateFields(currentFieldNames);
                        setPage(page + 1);
                      } catch (error) {
                        console.log("Validation failed:", error);
                      }
                    }}
                  >
                    Next
                  </Button>
                ) : (
                  <Button onClick={handleSubmit} type="primary">
                    Done
                  </Button>
                )}
              </div>
            </Form.Item>
          </Form>
        </div>
      </Card>
    </div>
  );
};

export default SurveyFormNew;
