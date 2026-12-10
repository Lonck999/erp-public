import axios from "axios";

export const apiGetWorkflowItemSubstitute = (params) => {
  return axios.get("WorkflowItem/getAgentWorkflowItemAlreadyApproveAsync", {
    params,
  });
};

export const apiPostWorkflowItemSubstituteApprove = (param) => {
  return axios.post("/WorkflowItem/postAgentWorkflowItemApproveAsync", param);
};

export const apiPostWorkflowItemSubstituteReject = (param) => {
  return axios.post("/WorkflowItem/postAgentWorkflowItemRejectAsync", param);
};

// --------------------------------------------------
export const apiGetCarUsing = (params) => {
  return axios.get("/Cars/getCarStatusAsync", {
    params,
  });
};

// --------------------------------------------------
export const apiPostCarType = (param) => {
  return axios.post("/Cars", param);
};

export const apiGetCarType = (params) => {
  return axios.get("/Cars", {
    params,
  });
};

export const apiGetCarTypeById = (carId) => {
  return axios.get(`/Cars/${carId}`);
};

export const apiPutCarType = (param) => {
  return axios.put("/Cars", param);
};

export const apiToggleCarStatus = (carId) => {
  return axios.delete(`/Cars/${carId}`);
};
