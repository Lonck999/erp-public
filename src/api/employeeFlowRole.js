import axios from "axios";
export const apiGetEmployeeFlowRoleAsync = (param) => {
  return axios.get(
    `/Employee/getEmployeeFlowRoleAsync?employeeId=${param.employeeId}`
  );
};

