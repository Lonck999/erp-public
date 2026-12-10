import axios from "axios";
export const apiGetCompanyOptionDetailAsync = (param) => {
  return axios.get(
    `/CompanyOptionDetail/getCompanyOptionDetailAsync?CompanyId=${
      param.companyId ?? ""
    }&SystemOptionId=${param.systemOptionId ?? ""}&Keyword=${
      param.keyword ?? ""
    }&IsPage=${param.isPage ?? ""}&CurrentPage=${
      param.currentPage ?? ""
    }&PageSize=${param.pageSize ?? ""}&OrderBy=${param.orderBy ?? ""}&IsDesc=${
      param.isDesc ?? ""
    }`
  );
};

export const apiPostCompanyOptionDetailAsync = (param) => {
  return axios.post(`/CompanyOptionDetail/postCompanyOptionDetailAsync`, param);
};

export const apiDelCompanyOptionDetailAsync = (param) => {
  return axios.delete(
    `/CompanyOptionDetail/deleteCompanyOptionDetailAsync?companyOptionDetailId=${param.companyOptionDetailId}`
  );
};

export const apiPutCompanyOptionDetailAsync = (param) => {
  return axios.put(`/CompanyOptionDetail/putCompanyOptionDetailAsync`, param);
};
