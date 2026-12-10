import axios from "axios";

export const postWorkflowCancelAsync = (param) => {
    return axios.post("/WorkflowCancel/postWorkflowCancelAsync", param);
  };