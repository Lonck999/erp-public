import axios from "axios";

export const apiGetDealerWorkflow = (param) => {
  return axios.get("DealerWorkflow", { params: param });
};

export const apiPostReviewDealerCrossregionBookingApply = (param) => {
  return axios.post(
    "DealerWorkflow/reviewDealerCrossregionBookingApplyAsync",
    param
  );
};

export const apiPostReviewDealerSupportApply = (param) => {
  return axios.post("DealerWorkflow/reviewDealerSupportApplyAsync", param);
};

export const apiPostReviewDealerPlaceApply = (param) => {
  return axios.post("DealerWorkflow/reviewDealerPlaceApplyAsync", param);
};

export const apiGetDealerCrossregionBookingApply = (param) => {
  return axios.get(
    `DealerCrossregionBookingApply/${param.DealerCrossregionBookingApplyId}`
  );
};

export const apiGetDealerSupportApply = (param) => {
  return axios.get(`DealerSupportApply/${param.DealerSupportApplyId}`);
};

export const apiGetDealerPlaceApply = (param) => {
  return axios.get(`DealerPlaceApply/${param.DealerPlaceApplyId}`);
};
