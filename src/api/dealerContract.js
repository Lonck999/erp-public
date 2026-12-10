import axios from "axios";

export const apiPostDealerContract = (param) => {
  return axios.post("DealerContract", param);
};

export const apiGetDealerContract = (param) => {
  return axios.get("DealerContract", { params: param });
};

export const apiPutDealerContract = (param) => {
  return axios.put("DealerContract", param);
};

export const apiGetSingleDealerContract = (param) => {
  return axios.get(`DealerContract/${param.dealerContractId}`);
};

export const apiDeleteDealerContract = (param) => {
  return axios.delete(`DealerContract/${param.dealerContractId}`);
};