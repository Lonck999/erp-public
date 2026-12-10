import axios from "axios";

export const apiGetCompanyAsync = (param) => {
  return axios.get(`/Company/getCompanyAsync?CompanyId=${param.companyId ?? ""}&Keyword=${param.keyword ?? ""}&IsPage=${param.isPage ?? ""}&CurrentPage=${param.currentPage ?? ""}&PageSize=${param.pageSize ?? ""}&OrderBy=${param.orderBy ?? ""}&IsDesc=${param.isDesc ?? ""}`);
};

export const apiPutCompanyAsync = (param) => {
  return axios.put(`/Company/putCompanyAsync`, param);
};

export const apiPostCompanyAsync = (param) => {
  return axios.post(`/Company/postCompanyAsync`, param);
};

export const apiDelCompanyAsync = (param) => {
  return axios.delete(`/Company/deleteCompanyAsync?companyId=${param}`);
};
