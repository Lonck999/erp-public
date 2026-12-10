import axios from "axios";

export const apiGetLeaveAsync = (param) => {
  return axios.get(
    `/Leave/getLeaveAsync?CompanyLeaveId=${param.companyLeaveId?? ""}&LeaveType=${param.leaveType}&SearchDateStart=${param.searchDateStart}&SearchDateEnd=${param.searchDateEnd}&IsComfirm=${param.isComfirm?? ""}&IsApprove=${param.isApprove?? ""}&IsPage=${param.isPage}&CurrentPage=${param.currentPage}&PageSize=${param.pageSize}&OrderBy=${param.orderBy}&IsDesc=${param.isDesc}`
  );
};

export const apiGetApplyLeaveHourAsync = (param) => {
  return axios.get(
    `/Leave/getApplyLeaveHourAsync?LeaveStartDate=${param.leaveStartDate}&LeaveEndDate=${param.leaveEndDate}&CompanyLeaveHistoryId=${param.companyLeaveHistoryId}`
  );
};

export const apiPostLeaveAsync = (param) => {
  return axios.post("/Leave/postLeaveAsync", param);
};

export const apiDeleteLeaveAsync = (param) => {
  return axios.delete(`/Leave/deleteLeaveAsync?leaveId=${param.leaveId}`);
};

export const apiGetLeaveAgentAsync = (param) => {
  return axios.get(
    `/Leave/dropdownLeaveAgentAsync?StartTime=${param.startTime}&EndTime=${param.endTime}`
  );
};
