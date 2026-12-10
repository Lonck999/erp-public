import axios from "axios";

export const apiGetGooutAsync = (param) => {
  return axios.get(
    `/Goout/getGooutAsync?SearchDateStart=${
      param.searchDateStart ?? ""
    }&SearchDateEnd=${param.searchDateEnd ?? ""}&IsComfirm=${
      param.isComfirm ?? ""
    }&IsApprove=${param.isApprove ?? ""}&IsPage=${
      param.isPage ?? ""
    }&CurrentPage=${param.currentPage ?? ""}&PageSize=${
      param.pageSize ?? ""
    }&OrderBy=${param.orderBy ?? ""}&IsDesc=${param.isDesc ?? ""}`
  );
};

export const apiPostGoOut = (param) => {
  return axios.post(`/Goout/postGooutAsync`, param);
};

export const apiDelGoOut = (param) => {
  return axios.post(`/Goout/postGooutAsync`, param);
};

export const apiDelGoOutAsync = (param) => {
  return axios.delete(`/Goout/deleteGouutAsync?gooutId=${param}`);
};

export const apiGetGooutAnywhereClockAsync = (param) => {
  return axios.get(
    `/Goout/getGooutAnywhereClockAsync?GooutId=${param.gooutId}&IsPage=${param.isPage}&CurrentPage=${param.currentPage}&PageSize=${param.pageSize}&OrderBy=${param.orderBy}&IsDesc=${param.isDesc}`
  );
};

export const apiPostFellowPassengerAsync = (param) => {
  return axios.post(`/Goout/postFellowPassengerAsync`, param);
};

export const apiPostGooutCancelRentCarAsync = (param) => {
  return axios.post(`/Goout/postGooutCancelRentCarAsync`, param);
}