import axios from "axios";

export const apiPostDealerDownload = (param) => {
  return axios.post("DealerDownload", param);
};

export const apiGetDealerDownload = (param) => {
  return axios.get("DealerDownload", { params: param });
};

export const apiPutDealerDownload = (param) => {
  return axios.put("DealerDownload", param);
};

export const apiGetSingleDealerDownload = (param) => {
  return axios.get(`DealerDownload/${param.dealerDownloadId  }`);
};

export const apiDeleteDealerDownload = (param) => {
  return axios.delete(`DealerDownload/${param.dealerDownloadId  }`);
};
