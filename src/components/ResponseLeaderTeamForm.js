import { Form, Radio, Button, Card, Input } from "antd";
import { useEffect, useState } from "react";
import TeamImage from "../assets/images/team-image-new.png";
import { useNavigate, useParams } from "react-router";
import useRequest from "../hooks/useRequest";
import { Severty, ShowToast } from "../helper/toast";

const options = [
  {
    label: "This behavior is never or very seldomly observed.",
    value: "never_seldom",
  },
  {
    label: "This behavior is observed but infrequently.",
    value: "infrequently",
  },
  { label: "This behavior is observed regularly.", value: "regularly" },
  {
    label: "This behavior is observed quite frequently.",
    value: "frequently",
  },
  {
    label: "This is how the leader behaves with this team nearly all the time.",
    value: "always",
  },
];

const questions = [
  "The leader shares his/her own mistakes and the learning from them with team members",
  "The leader brings up problems and tough issues for the team to discuss and find solutions",
  "The leader is authentic with team members and open about his/her own biases",
  "The leader proposes new initiatives or untested ideas for the team to explore",
  "When facing challenges, the leader asks team members for help",
  "The leader communicates to team members in a transparent way what he/she is working on",
  "The leader contributes his/her skills and talents to the team and is clear about which skills he/she lacks",
  "In the context of the preceding statements, what would you recommend do the team leader?",
  "When team members share a mistake, the leader focuses on the issue, not the person, and looks for learning",
  "When team members bring up problems and tough issues, the leader asks questions to explore and understand",
  "The leader openly embraces the diversity amongst team members, including those aspects that are very different from his/her own",
  "When team members propose untested ideas or new initiatives, the leader embraces them and is willing to take the risk with the team",
  "The leader encourages team members to ask for help and responds positively when they do",
  "The leader ensures that his/her own activites do not undermine the efforts of the team members",
  "The leader values and expresses appreciation for team members' skills and talents",
  "In the context of the preceding statements, what would you recommend do the team leader?",
  "The leader encourages sharing and learning from mistakes and does not allow negative reactions or blaming from anyone in the team",
  "The leader encourages members to speak up about problems and issues and ensures that these are explored by the team",
  "The leader ensures that the team hears and explores all points of view, even if the majority thinks in a certain way",
  "The leader ensures new ideas or initiatives are reviewed thoroughly by the team before decisions are made and does not allow ideas to be rejected out of hand",
  "The leader encourages team members to ask for help and for others in the team to offer their help",
  "The leader promotes coordination so members' activities don't negatively impact others' activities and acts when contradictions exist",
  "The leader creates opportunities for team members to use their specific skills and talents to contribute to the team's performance",
  "In the context of the preceding statements, what would you recommend do the team leader?",
];

const SurveyFormNew = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [survey, setSurvey] = useState({});
  const { id } = useParams();
  const { request } = useRequest();

  const [page, setPage] = useState(0); // current page index (0 = first)
  const pageSize = 8; // questions per page
  const totalPages = Math.ceil(questions.length / pageSize);

  // Parts ke heading/text define kar do
  const partTexts = [
    {
      heading: "Section 1",
      text: "The team leader takes interpersonal risks.",
    },
    {
      heading: "Section 2",
      text: "The team leader reacts when members take interpersonal risks.",
    },
    {
      heading: "Section 3",
      text: "The team leader promotes interpersonal risk-taking in the team.",
    },
  ];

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
        data: { id, responses, isLeader: false },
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
          <h4>
            Copy of Team Leader Assessment for Jakkreephan (Jakk) for Yogesh
          </h4>
        </div>

        <div className="new-survery-card-header-secondd">
          {partTexts[page]?.heading} : {partTexts[page]?.text}
        </div>

        <div className="new-survesy-formm">
          <Form form={form} layout="vertical" onFinish={handleSubmit}>
            {currentQuestions.map((q, index) => {
              const actualIndex = page * pageSize + index;
              const questionNumber = actualIndex + 1;

              const isTextArea = [8, 16, 24].includes(questionNumber);

              return (
                <Form.Item
                  key={actualIndex}
                  name={`q${questionNumber}`}
                  label={`${questionNumber}. ${q}`}
                  rules={[
                    { required: true, message: "Please provide an answer" },
                  ]}
                >
                  {isTextArea ? (
                    <Input.TextArea
                      rows={4}
                      placeholder="Type your response here..."
                    />
                  ) : (
                    <Radio.Group options={options} />
                  )}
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
                        // Get the list of current question field names
                        const currentFieldNames = currentQuestions.map(
                          (_, index) => {
                            const actualIndex = page * pageSize + index;
                            return `q${actualIndex + 1}`;
                          }
                        );

                        // Validate only current page's fields
                        await form.validateFields(currentFieldNames);

                        // If validation passes, move to the next page
                        setPage(page + 1);
                      } catch (error) {
                        // If validation fails, AntD will automatically highlight errors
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
