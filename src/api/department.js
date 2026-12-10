import axios from "axios";

export const apiGetDepartmentAsync = (param) => {
  return axios.get(`/Department/getDepartmentAsync?CompanyId=${param.companyId}&IsPage=${param.isPage}&CurrentPage=${param.currentPage}&PageSize=${param.pageSize}&OrderBy=${param.orderBy}&IsDesc=${param.isDesc}`);
};

export const apiPutDepartmentAsync = (param) => {
  return axios.put("/Department/putDepartmentAsync",param);
};

export const apiPostDepartmentAsync = (param) => {
  return axios.post("/Department/postDepartmentAsync",param);
};

export const apiDeleteDepartmentAsync = (param) => {
  return axios.delete(`/Department/deleteDepartmentAsync?companyId=${param.companyId}&departmentId=${param.departmentId}`);
};
