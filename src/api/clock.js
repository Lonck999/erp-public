import axios from "axios";

export const apiPostClockAsync = (param) => {
  return axios.post(`/Clock/postClockAmendAsync`, param);
};

export const apiGetClockAsync = (param) => {
  return axios.get(
    `/Clock/getClockAsync?CompanyId=${param.companyId}&DepartmentId=${param.departmentId}&EmployeeId=${param.employeeId}&SearchYear=${param.searchYear}&SearchMonth=${param.searchMonth}&SearchDate=${param.searchDate}&OrderBy=${param.orderBy}&IsDesc=${param.isDesc}`
  );
};

export const apiPostClockInAsync = (param) => {
  return axios.post(`/Clock/postClockInAsync`, param);
};

export const apiPostClockOutAsync = (param) => {
  return axios.post(`/Clock/postClockOutAsync`, param);
};

export const apiPutClockRemarkAsync = (param) => {
  return axios.post(`/Clock/putClockRemarkAsync`, param);
};

//補卡

export const apiGetClockAmendAsync = (param) => {
  return axios.get(
    `/Clock/getClockAmendAsync?SearchDateStart=${
      param.searchDateStart ?? ""
    }&SearchDateEnd=${param.searchDateEnd ?? ""}&ClockAmendType=${
      param.clockAmendType ?? ""
    }&IsComfirm=${param.isComfirm ?? ""}&IsApprove=${
      param.isApprove ?? ""
    }&IsPage=${param.isPage ?? ""}&CurrentPage=${
      param.currentPage ?? ""
    }&PageSize=${param.pageSize ?? ""}&OrderBy=${param.orderBy ?? ""}&IsDesc=${
      param.isDesc ?? ""
    }`
  );
};

export const apiPostClockAmendAsync = (param) => {
  return axios.post(`/Clock/postClockAmendAsync`, param);
};

export const apiDelClockAmendAsync = (param) => {
  return axios.delete(`/Clock/deleteClockAmendAsync?clockAmendId=${param}`);
};

export const apiGetGoogleKey = () => {
  return axios.get(`/Common/getGoogleKey`);
};
