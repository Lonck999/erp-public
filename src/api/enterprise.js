import axios from "axios";

export const getSubscribe = (params) => {
  return axios.get("/Enterprise/getEnterpriseSubscriptionAsync", { params });
};
