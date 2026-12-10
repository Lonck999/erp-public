import axios from "axios";

export const apiGetWorkflowAsync = (param) => {
  return axios.get(`/Workflow/getWorkflowAsync`, {
    params: {
      CompanyId: param.companyId,
      IsPage: param.isPage,
      CurrentPage: param.currentPage,
      PageSize: param.pageSize,
      OrderBy: param.orderBy,
      IsDesc: param.isDesc,
      ...(param.type !== undefined && { Type: param.type })
    }
  });
};

export const apiPutWorkflowAsync = (param) => {
  return axios.put(`/Workflow/putWorkflowAsync`, param);
};

export const apiPostWorkflowAsync = (param) => {
  return axios.post(`/Workflow/postWorkflowAsync`, param);
};
