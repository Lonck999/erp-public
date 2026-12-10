import axios from "axios";

export const apiPostDealerShipment = (param) => {
  return axios.post("DealerShipment", param);
};

export const apiGetDealerShipment = (param) => {
  return axios.get("DealerShipment", { params: param });
};

export const apiPutDealerShipment = (param) => {
  return axios.put("DealerShipment", param);
};

export const apiGetSingleDealerShipment = (param) => {
  return axios.get(`DealerShipment/${param.dealerShipmentId}`);
};

export const apiDeleteDealerShipment = (param) => {
  return axios.delete(`DealerShipment/${param.dealerShipmentId}`);
};
