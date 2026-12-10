import axios from "axios";

export const apiGetCalendarAsync = (param) => {
  return axios.get(
    `/Calendar/getCalendarAsync?SearchYear=${param.searchYear ?? ""}&SearchMonth=${param.searchMonth ?? ""}&SearchDate=${param.searchDate ?? ""}&IsPage=${param.isPage ?? ""}&CurrentPage=${param.currentPage ?? ""}&PageSize=${param.pageSize ?? ""}&OrderBy=${param.orderBy ?? ""}&IsDesc=${param.isDesc ?? ""}`
  );
};

export const apiPostCalendarAsync = (param) => {
  return axios.post("/Calendar/postCalendarAsync", param);
};

export const apiImportCalendarAsync = (param) => {
  return axios.post("/Calendar/importCalendarAsync", param);
};
