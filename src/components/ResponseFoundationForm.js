import { useEffect, useState } from "react";
import { Button, Card, Form, Slider, Input, InputNumber } from "antd";
import TeamImage from "../assets/images/team-long-image.jpg";
import { useNavigate, useParams } from "react-router";
import useRequest from "../hooks/useRequest";
import { ShowToast } from "../helper/toast";

const SurveyIndex = () => {
  const navigate = useNavigate();
  const [survey, setSurvey] = useState({});
  const { id } = useParams();
  const { request } = useRequest();
  const [form] = Form.useForm();
  const [page, setPage] = useState(0);
  const [responses, setResponses] = useState([]); // ✅ NEW state

  const [value, setValue] = useState(null);

  const onChange = (val) => {
    setValue(val);
    form.setFieldValue(`q${page + 1}_rating`, val);
  };

  const clearValue = () => {
    setValue(null);
    form.setFieldValue(`q${page + 1}_rating`, null);
  };

  const questions = [
    {
      examdetails: `A supportive organization`,
      paragraph: `The extent to which an organization recognizes and supports teams can impact how well a team functions.

A very SUPPORTIVE (level=5) organization recognizes teams, promotes team development and provides training to improve collaboration, both for team members and for the team leaders.
Leaders and team members are assessed based not just on their own performance, but on the performance and development of their team. When individuals are promoted, the way they perform as leader or member of a team is taken into consideration.

A NO SUPPORT (level=1) organization focuses only on the performance of individuals. Team work or collaboration are not talked about.`,
      rating:
        "How would you rate the extent to which the organization supports in words and in actions its teams?",
      comment:
        "What comments or examples can you share to illustrate your rating?",
      scaleLabels: {
        left: "1 = NO SUPPORT",
        right: "5 = very SUPPORTIVE",
      },
    },
    {
      examdetails: `Trust and Respect`,
      paragraph: `Trust and respect are important for a team to function well. The concepts of trust and respect are dyadic, that means they exist "between 2 people". You cannot trust or respect the entire team, but you can trust or respect each person in the team.

In a team with HIGH (level=5) trust and respect, team members can address issues positively and different points of view become a source of strength. Team members are comfortable giving feedback because they know it will be deal with constructively. Team members trust and respect one another and there is no gossip about others in the team.

In a team with LOW (level=1) trust and respect, team members don't trust nor respect others. They each fend for themselves and blame others when there are problems.`,
      rating:
        "How would you rate the level of trust and respect overall for all the pairs of team members?",
      comment:
        "What comments or examples can you share to illustrate your rating?",
      scaleLabels: {
        left: "1 = no trust at all and a lack of respect",
        right: "5 = very high level of trust and respect",
      },
    },
    {
      examdetails: `Leader Behavior`,
      paragraph: `The leader's behavior has a clear impact on the team.

A humble and accessible leader (=5) considers they don't know everything and invites team members to share feedback, ideas, opinions or concerns. This leader admits own mistakes or uncertainties, listens to all, empowers team members and makes them feel valued.

A toxic leader (=1) takes the credit for the team's success and blames the team for failures. He or she uses their authority to lead the team, thinks they know-it-all and micro-manages the team members.`,
      rating: "How would you rate the leader's behavior?",
      comment:
        "What comments or examples can you share to illustrate your rating?",
      scaleLabels: {
        left: "1 = toxic, power from authority, self-centered, know-it-all, blaming others",
        right:
          "5 = humble, accessible, invites team input in decisions and initiatives",
      },
    },
    {
      examdetails: `Team Dynamics`,
      paragraph: `Team dynamics refers to the interactions between team members both when they work together and in informal exchanges.

Strong team dynamics (=5) means that team members easily and naturally connect, both when working together, at coffee-machine or water-cooler moments or get-togethers outside of work. Team members feel comfortable to be themselves, and they can easily have fun when interacting. Team members remain true to the team, also when they are outside of the team.

Weak or negative team dynamics (=1) refer to a team where each member just completes their task and the atmosphere is functional and rigid. There is no informal exchange, team members avoid others and feel most comfortable when they are away from the others.`,
      rating: "How would you rate the team dynamics?",
      comment:
        "What comments or examples can you share to illustrate your rating?",
      scaleLabels: {
        left: "1 = weak or negative dynamics, no small-talk and avoiding one another",
        right:
          "5 = strong dynamics, comfortable being together, work and fun go together",
      },
    },
    {
      examdetails: `Practice`,
      paragraph: `Practice refers to the extent to which teams reflect on their performance, learn and and looks for improvements.

A team that practices a lot (=5) systematically reflects on its performance and looks for learning, both when things go well and not so well. Team members identify areas to improve and then follow up during subsequent team routines. The team looks for ways to improve both the team processes and the team dynamics.

In teams where practice is absent (=1), there simply is no reflection, learning or improvement loop. Each task is dealt with ad hoc and once done the team rushes off to the next priority.

Strong team dynamics (=5) means that team members easily and naturally connect, both when working together, at coffee-machine or water-cooler moments or get-togethers outside of work. Team members feel comfortable to be themselves, and they can easily have fun when interacting. Team members remain true to the team, also when they are outside of the team.

Weak or negative team dynamics (=1) refer to a team where each member just completes their task and the atmosphere is functional and rigid. There is no informal exchange, team members avoid others and feel most comfortable when they are away from the others.`,
      rating:
        "How would you rate the extent to which the team incorporates explicit practice and learning in the way it operates and performs?",
      comment:
        "What comments or examples can you share to illustrate your rating?",
      scaleLabels: {
        left: "1 = non-existing, running from one task to the next",
        right:
          "5 =  natural and frequent reflection on learning with follow-up",
      },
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
      },
    });
  }, [id]);

  const handleNextOrSubmit = async () => {
    try {
      const currentFields = await form.validateFields([
        `q${page + 1}_rating`,
        `q${page + 1}_comment`,
      ]);

      // Prepare current answer
      const currentAnswer = {
        question: questions[page].rating,
        answer: currentFields[`q${page + 1}_rating`],
        comment: currentFields[`q${page + 1}_comment`],
      };

      if (page === questions.length - 1) {
        // ✅ Last page → build final responses including this one
        const finalResponses = [...responses];
        finalResponses[page] = currentAnswer;

        request({
          url: `cp/survey/respond`,
          method: "POST",
          data: { id, responses: finalResponses, isLeader: false },
          onSuccess: (data) => {
            ShowToast(data?.message, "success");
            navigate("/thank-you");
          },
          onError: (error) => {
            ShowToast(error?.message, "error");
          },
        });
      } else {
        // ✅ Save and move to next page
        setResponses((prev) => {
          const updated = [...prev];
          updated[page] = currentAnswer;
          return updated;
        });

        setPage(page + 1);
        setValue(form.getFieldValue(`q${page + 2}_rating`) || null);
      }
    } catch (error) {
      console.log("Validation failed:", error);
    }
  };

  return (
    <div style={{ padding: 24, display: "flex", justifyContent: "center" }}>
      <Card
        className="survery_new_cardd survery_new_cardd-backhh"
        style={{ width: 900 }}
      >
        <div className="new-survery-card-header new-survery-card-header-brown">
          <img src={TeamImage} alt="team" />
          <h4>Copy of Pilot Survey TPS Foundations for Yogesh</h4>
        </div>
        <div className="new-survery-card-header-secondd new-survery-card-header-secondd-bgg">
          {questions[page].examdetails}
        </div>
        {/* Intro Paragraph */}
        <div className="new-survery-card-header-text new-survery-card-header-text-bgg">
          <p style={{ whiteSpace: "pre-line" }}>{questions[page].paragraph}</p>
        </div>

        <div className="new-survesy-formm">
          <Form form={form} layout="vertical">
            {/* Slider Question */}
            <Form.Item
              label={`${page * 2 + 1}. ${questions[page].rating}`}
              name={`q${page + 1}_rating`}
              rules={[{ required: true, message: "Please select a rating" }]}
            >
              <>
                <div className="supportive-mainj">
                  <h6>{questions[page].scaleLabels.left}</h6>
                  <h6>{questions[page].scaleLabels.right}</h6>
                </div>

                <div className="slider-main-neww">
                  <Slider
                    min={1}
                    max={5}
                    marks={{ 1: "1", 5: "5" }}
                    value={value}
                    onChange={onChange}
                  />
                  <InputNumber
                    min={1}
                    max={5}
                    value={value}
                    onChange={onChange}
                    style={{ width: 60 }}
                  />
                  <Button onClick={clearValue} type="link">
                    Clear
                  </Button>
                </div>
              </>
            </Form.Item>

            {/* Comment Question */}
            <Form.Item
              label={`${page * 2 + 2}. ${questions[page].comment}`}
              name={`q${page + 1}_comment`}
              rules={[{ required: true, message: "Please provide comments" }]}
            >
              <Input.TextArea
                rows={4}
                placeholder="Type your comments here..."
              />
            </Form.Item>

            <div
              style={{ display: "flex", justifyContent: "center", gap: "10px" }}
            >
              <div className="main-new-next-button">
                <Button
                  disabled={page === 0}
                  type="primary"
                  onClick={() => {
                    setPage(page - 1);
                    setValue(form.getFieldValue(`q${page}_rating`) || null);
                  }}
                >
                  Prev
                </Button>
                <Button type="primary" onClick={handleNextOrSubmit}>
                  {page < questions.length - 1 ? "Next" : "Submit"}
                </Button>
              </div>
            </div>
          </Form>
        </div>
      </Card>
    </div>
  );
};

export default SurveyIndex;
