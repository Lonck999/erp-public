import axios from "axios";
export const apiGetEmployeeAsync = (param) => {
  return axios.get(
    `/Employee/getEmployeeAsync?EmployeeId=${param.employeeId ?? ""}&Keyword=${
      param.keyword ?? ""
    }&CompanyId=${param.companyId ?? ""}&DepartmentId=${
      param.departmentId ?? ""
    }&IsPage=${param.isPage ?? ""}&CurrentPage=${
      param.currentPage ?? ""
    }&PageSize=${param.pageSize ?? ""}&OrderBy=${param.orderBy ?? ""}&IsDesc=${
      param.isDesc ?? ""
    }`
  );
};

export const apiPostEmployeeAsync = (param) => {
  return axios.post("/Employee/postEmployeeAsync",param)
};

export const apiDeleteEmployeeAsync = (param) => {
  return axios.delete(`/Employee/deleteEmployeeAsync?employeeId=${param ?? ""}`)
};

export const apiPutEmployeeAsync = (param) => {
  return axios.put("/Employee/putEmployeeAsync",param)
};

export const apiGetEmployeeFlowRolesAsync = (param) => {
  return axios.get(`/Employee/getEmployeeFlowRolesAsync?flowRoleId=${param.flowRoleId}`)
};

export const apiGetEmployeeWorkTypeAsync = (param) => {
  return axios.get(`/Employee/getEmployeeWorkTypeAsync?EmployeeId=${param.employeeId}`)
};

export const apiExportEmployeeAsync = (param) => {
  return axios.get(`/Employee/exportEmployeeAsync?EmployeeId=${param.employeeId??""}&Keyword=${param.keyword??""}&CompanyId=${param.companyId??""}&DepartmentId=${param.departmentId??""}&IsPage=${param.isPage}&CurrentPage=${param.currentPage}&PageSize=${param.pageSize}&OrderBy=${param.orderBy}&IsDesc=${param.isDesc}`)
};

export const apiGetEmployeeFlowRoleAsync = (param) => {
  return axios.get(`/Employee/getEmployeeFlowRoleAsync?employeeId=${param.employeeId}`)
};

export const apiGetEmployeeForLoginAsync = (param) => {
  return axios.get(`/Employee/getEmployeeForLoginAsync`)
};


