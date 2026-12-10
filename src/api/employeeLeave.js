import axios from "axios";
export const apiGetEmployeeLeaveAsync = (param) => {
  return axios.get(
    `/EmployeeLeave/getEmployeeLeaveAsync?EmployeeId=${param.employeeId ?? ""}&LeaveType=${param.leaveType ?? ""}&CompanyLeaveId=${param.companyLeaveId ?? ""}&EmployeeLeaveId=${param.employeeLeaveId ?? ""}&LeaveYear=${param.leaveYear}&SearchStartDate=${param.searchStartDate}&SearchEndDate=${param.searchEndDate}&IsPage=${param.isPage}&CurrentPage=${param.currentPage}&PageSize=${param.pageSize}&OrderBy=${param.orderBy}&IsDesc=${param.isDesc}`
  );
};

export const apiPostEmployeeLeaveAsync = (param) => {
  return axios.post("/EmployeeLeave/postEmployeeLeaveAsync",param);
};

export const apiPutEmployeeLeaveAsync = (param) => {
  return axios.put("/EmployeeLeave/putEmployeeLeaveAsync",param);
};

export const apiPostLeaveApplyRangesAsync = (param) => {
  return axios.post("/LeaveApplyRanges",param);
};

export const apiGetLeaveApplyRangesListAsync = (param) => {
  return axios.get(
    `/LeaveApplyRanges?EmployeeId=${param.employeeId ?? ""}&SearchStartDate=${param.searchStartDate}&SearchEndDate=${param.searchEndDate}&IsPage=${param.isPage}&CurrentPage=${param.currentPage}&PageSize=${param.pageSize}&OrderBy=${param.orderBy}&IsDesc=${param.isDesc}`
  );
};
export const apiDelLeaveApplyRangesAsync = (id) => {
  return axios.delete(`/LeaveApplyRanges/${id}`);
};