import axios from "axios";

export const apiGetCompanyCalendarAsync = (param) => {
  return axios.get(
    `/CompanyCalendar/getCompanyCalendarAsync?SearchYear=${param.searchYear}&SearchMonth=${param.searchMonth}&SearchDate=${param.searchDate}&CompanyId=${param.companyId?? ""}`
  );
};

export const apiPostCompanyCalendarAsync = (param) => {
  return axios.post("/CompanyCalendar/postCompanyCalendarAsync", param);
};
