import axios from "axios";

export const apiGetCompanyLeaveAsync = (param) => {
  return axios.get(
    `/CompanyLeave/getCompanyLeaveAsync?CompanyId=${param.companyId?? ""}&LeaveType=${param.leaveType?? ""}&CompanyLeaveId=${param.companyLeaveId?? ""}&LeaveSalaryMethod=${param.leaveSalaryMethod?? ""}&SearchDate=${param.searchDate?? ""}&IsPage=${param.isPage}&CurrentPage=${param.currentPage}&PageSize=${param.pageSize}&OrderBy=${param.orderBy}&IsDesc=${param.isDesc}`
  );
};

export const apiGetCompanyLeaveHistoryAsync = (param) => {
  return axios.get(
    `/CompanyLeave/getCompanyLeaveHistoryAsync?CompanyLeaveId=${param.companyLeaveId}&CompanyLeaveHistoryId=${param.companyLeaveHistoryId}&IsPage=${param.isPage}&CurrentPage=${param.currentPage}&PageSize=${param.pageSize}&OrderBy=${param.orderBy}&IsDesc=${param.isDesc}`
  );
};

export const apiPostCompanyLeaveAsync = (param) => {
  return axios.post("/CompanyLeave/postCompanyLeaveAsync", param);
};

export const apiPutCompanyLeaveAsync = (param) => {
  return axios.put("/CompanyLeave/putCompanyLeaveHistoryAsync", param);
};

export const apiDeleteCompanyLeaveAsync = (param) => {
  return axios.delete(
    `/CompanyLeave/deleteCompanyLeaveAsync?companyLeaveId=${param}`
  );
};

export const apiDeleteCompanyLeaveHistoryAsync = (param) => {
  return axios.delete(
    `/CompanyLeave/deleteCompanyLeaveHistoryAsync?clocktimeHistoryId=${param}`
  );
};