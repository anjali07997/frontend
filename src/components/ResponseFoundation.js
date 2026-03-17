import { useEffect, useState } from "react";
import { Button, Card } from "antd";
import TeamImage from "../assets/images/team-long-image.jpg";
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
        <Card className="survery_new_cardd survery_new_cardd-backhh" style={{ width: 900 }}>
          <div className="new-survery-card-header new-survery-card-header-brown">
            <img src={TeamImage} />
            <h4>TPS Foundations Survey</h4>
          </div>
          <div className="new-survery-card-header-secondd new-survery-card-header-secondd-bgg">
            A survey about the team, the team leader and the team environment!
          </div>
          <div className="new-survery-card-header-text new-survery-card-header-text-bgg">
            <p>
             This survey asks you to rate and comment on the 5 foundations that evaluate a team and its environment.
            </p>
            <p>
             When you complete this survey, please focus on the TEST TEAM: John, Susan, Anne, John, Elizabeth and Mark.
            </p>
            <p>
             Your responses are anonymous.
            </p>
            <p>
              Please answer the questions with respect to how the team and its environment function right now; not on how it should be.
            </p>
            <p>We invite you to be completely honest in sharing your perspective: that is the only way to make the assessment, and the subsequent work, meaningful.</p>
          
          </div>
          <div className="main-new-next-button">
            <Button
              type="primary"
              onClick={() => navigate(`/survey/foundation/response-add/${id}`)}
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
