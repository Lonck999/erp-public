import axios from "axios";
export const apiGetFlowRoleAsync = (param) => {
  return axios.get(`/FlowRole/getFlowRoleAsync?FlowRoleId=${param.flowRoleId?? ""}&IsPage=${param.isPage}&CurrentPage=${param.currentPage}&PageSize=${param.pageSize}&OrderBy=${param.orderBy}&IsDesc=${param.isDesc}`);
};

export const apiPutFlowRoleAsync = (param) => {
  return axios.put(`/FlowRole/putFlowRoleAsync`, param);
};
