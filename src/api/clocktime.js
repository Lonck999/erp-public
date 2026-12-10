import axios from "axios";

export const getClocktimeAsync = (param) => {
  return axios.get("/Clocktime/getClocktimeAsync", {
    params: {
      CompanyId: param.companyId,
      Keyword: param.keyword,
      IsPage: param.isPage,
      CurrentPage: param.currentPage,
      PageSize: param.pageSize,
      OrderBy: param.orderBy,
      IsDesc: param.isDesc,
    },
  });
};

// 歷程
export const getClocktimeHistoryAsync = (param) => {
  return axios.get("/Clocktime/getClocktimeHistoryAsync", {
    params: {
      ClocktimeId: param.clocktimeId,
      ClocktimeHistoryId: param.clocktimeHistoryId,
      IsPage: param.isPage,
      CurrentPage: param.currentPage,
      PageSize: param.pageSize,
      OrderBy: param.orderBy,
      IsDesc: param.isDesc,
    },
  });
};

// 打卡編輯、歷程編輯都用同一支，因為都是修改那隻歷程
export const putClocktimeHistoryAsync = (param) => {
  return axios.put("/Clocktime/putClocktimeHistoryAsync", param);
};

export const deleteClocktimeAsync = (clocktimeId) => {
  return axios.delete("/Clocktime/deleteClocktimeAsync", {
    params: { clocktimeId: clocktimeId },
  });
};

export const postClocktimeAsync = (param) => {
  return axios.post("/Clocktime/postClocktimeAsync", param);
};

export const deleteClocktimeHistoryAsync = (clocktimeHistoryId) => {
  return axios.delete("/Clocktime/deleteClocktimeHistoryAsync", {
    params: { clocktimeHistoryId },
  });
};

// 打卡規則成員
export const getClocktimeEmployeeAsync = (param) => {
  return axios.get("/Clocktime/getClocktimeEmployeeAsync", {
    params: {
      ClocktimeId: param.clocktimeId,
      DepartmentId: param.departmentId,
      CompanyId: param.companyId,
      Keyword: param.keyword,
    },
  });
};

export const putClocktimeEmployeeAsync = (param) => {
  return axios.put("/Clocktime/putClocktimeEmployeeAsync", param);
};
