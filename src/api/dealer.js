import axios from "axios";

export const apiPostDealer = (param) => {
  return axios.post("Dealer", param);
};

export const apiGetDealer = (param) => {
  return axios.get("Dealer", { params: param });
};

export const apiPutDealer = (param) => {
  return axios.put("Dealer", param);
};

export const apiGetSingleDealer = (param) => {
  return axios.get(`Dealer/${param.dealerId}`);
};

export const apiDeleteDealer = (param) => {
  return axios.delete(`Dealer/${param.dealerId}`);
};