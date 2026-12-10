import axios from "axios";

export const apiGetWorkflowRoleAsync = (param) => {
  return axios.get(`/WorkflowRole/getWorkflowRoleAsync?CompanyId=${param.companyId ?? ""}&WorkflowId=${param.workflowId ?? ""}&IsPage=${param.isPage ?? ""}&CurrentPage=${param.currentPage ?? ""}&PageSize=${param.pageSize ?? ""}&OrderBy=${param.orderBy ?? ""}&IsDesc=${param.isDesc ?? ""}`);
};

export const apiPutWorkflowRoleAsync = (param) => {
  return axios.put("/WorkflowRole/putWorkflowRoleAsync",param);
};
