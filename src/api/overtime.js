import axios from "axios";

export const getWorkOvertimeAsync = (param) => {
  return axios.get("/WorkOvertime/getWorkOvertimeAsync", {
    params: {
      PayMethod: param.payMethod?? "",
      SearchDateStart: param.searchDateStart,
      SearchDateEnd: param.searchDateEnd,
      IsComfirm: param.isConfirm?? "",
      IsApprove: param.isApprove?? "",
      IsPage: param.isPage,
      CurrentPage: param.currentPage,
      PageSize: param.pageSize,
      OrderBy: param.orderBy,
      IsDesc: param.isDesc,
    },
  });
};

export const getCheckWorkOvertimeAsync = (param) => {
  return axios.get("/WorkOvertime/checkWorkOvertimeAsync", {
    params: {
      WorkOvertimeDate: param.workOvertimeDate,
      WorkOvertimeStartDate: param.workOvertimeStartDate,
      WorkOvertimeHours: param.workOvertimeHours,
    },
  });
};

export const postWorkOvertimeAsync = (param) => {
  return axios.post("/WorkOvertime/postWorkOvertimeAsync", param);
};

export const deleteWorkOvertimeAsync = (workOvertimeId) => {
  return axios.delete("/WorkOvertime/deleteWorkOvertimeAsync", {
    params: { workOvertimeId: workOvertimeId },
  });
};
