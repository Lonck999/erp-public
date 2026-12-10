import axios from "axios";

export const apiPostDealerBooking = (param) => {
  return axios.post("DealerBooking", param);
};

export const apiGetDealerBooking = (param) => {
  return axios.get("DealerBooking", { params: param });
};

export const apiPutDealerBooking = (param) => {
  return axios.put("DealerBooking", param);
};

export const apiGetSingleDealerBooking = (param) => {
  return axios.get(`DealerBooking/${param.dealerBookingId }`);
};

export const apiGetCheckClientGuiNumber = (param) => {
  return axios.get("DealerBooking/CheckClientGuiNumberAsync", { params: param });
};

export const apiPostDealerBookingExtension = (param) => {
  return axios.post("DealerBookingExtension", param);
};

export const apiGetDealerBookingExtension = (param) => {
  return axios.get("DealerBookingExtension", { params: param });
};