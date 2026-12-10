import axios from "axios";

export const apiPostDealerAnnouncement = (param) => {
  return axios.post("DealerAnnouncement", param);
};

export const apiGetDealerAnnouncement = (param) => {
  return axios.get("DealerAnnouncement", { params: param });
};

export const apiPutDealerAnnouncement = (param) => {
  return axios.put("DealerAnnouncement", param);
};

export const apiGetSingleDealerAnnouncement = (param) => {
  return axios.get(`DealerAnnouncement/${param.dealerAnnouncementId }`);
};

export const apiDeleteDealerAnnouncement = (param) => {
  return axios.delete(`DealerAnnouncement/${param.dealerAnnouncementId }`);
};
