import { useEffect, useState } from "react";
import { Button, Card } from "antd";
import TeamImage from "../assets/images/team-image-new.png";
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
          <div className="new-survery-card-header new-survery-card-header-neww">
            <img src={TeamImage} />
            <h4>
              Copy of Team Leader Assessment for Jakkreephan (Jakk) for Yogesh
            </h4>
          </div>
          <div className="new-survery-card-header-secondd">
            A survey about your team leader!
          </div>
          <div className="new-survery-card-header-text">
            <p>This survey asks you to asses your team leader, Jakk.</p>
            <p>
              There are 3 sections of 7 statements relative to the leader's
              behavior in the context of the GLI-LSMT-Tape team.
            </p>
            <p>
              You are asked to rate on a scale from 1 to 5, where 1 means "This
              behavior is never or very seldomly observed" and 5 means "This is
              how the leader behaves with this team nearly all the time". In
              each section, there is also an open-ended question where you can
              give other comments relative to the topic of the section.{" "}
            </p>
            <p>Your individual responses are anonymous.</p>

            <p>
              Thanks to be completely honest in completing this assessment: that
              is the only way to make the team leader assessment meaningful.
            </p>
          </div>
          <div className="main-new-next-button">
            <Button
              type="primary"
              onClick={() => navigate(`/survey/leader-team/response-add/${id}`)}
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
