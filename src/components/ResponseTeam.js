import { useEffect, useState } from "react";
import { Button, Card } from "antd";
import TeamImage from "../assets/images/newimages/team-surveyss-image.png";
import { useNavigate, useParams } from "react-router";
import useRequest from "../hooks/useRequest";
import { ShowToast } from "../helper/toast";

const SurveyIndex = () => {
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

  return (
    <>
      <div style={{ padding: 24, display: "flex", justifyContent: "center" }}>
        <Card className="survery_new_cardd" style={{ width: 900 }}>
          <div className="new-survery-card-header">
            <img src={TeamImage} />
            <h4>Copy of IFIC Team</h4>
          </div>
          <div className="new-survery-card-header-secondd">
            This survey is all about the team !
          </div>
          <div className="new-survery-card-header-text">
            <p>
              This survey asks you to evaluate 7 statements about your team, and
              indicate your agreement on a scale between "strongly disagree" to
              "strongly agree". You are requested to answer each of the 7
              statements, and you can of course pick only 1 answer for each
              statement{" "}
            </p>
            <p>
              When you think of each of the statements, please think of THE
              COMPLETE {survey?.teamName || "IFIC"} Team:{" "}
              {survey?.teamSize <= 12 ? survey?.members?.map((mem) => mem?.name)?.join(", ") : ""}.
            </p>
            <p>
              Your answer should reflect your view of this team AS A WHOLE. Do
              not think of how the team SHOULD work, but how the team is working
              TODAY.
            </p>
            <p>
              In addition to the 7 statements, there are{" "}
              {survey?.openQuestions?.length || ""} OPEN question(s) where you can
              write what you want in the text box.
            </p>
            <p>Your individual responses are anonymous.</p>
            <p>
              Finally, be completely honest in sharing your perspective: that is
              the only way to make the team profile, and the subsequent work,
              meaningful.
            </p>
          </div>
          <div className="main-new-next-button">
            <Button
              type="primary"
              onClick={() => navigate(`/survey/response-add/${id}`)}
            >
              Next
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
};

export default SurveyIndex;
