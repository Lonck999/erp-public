import axios from "axios";

// apply -------
export const apiPostCarRent = (param) => {
  return axios.post("/RentCarApplies", param);
};

export const apiGetCarRentList = (params) => {
  return axios.get("/RentCarApplies", {
    params,
  });
};

export const apiGetCarRentCalendar = (param) => {
  return axios.get("/RentCarApplies/getRentCalendarAsync", {
    params: {
      Year: param.searchYear,
      Month: param.searchMonth,
    },
  });
};

export const apiGetCarRent = (id) => {
  return axios.get(`/RentCarApplies/${id}`);
};

export const getGooutWithCarForDropdown = () => {
  return axios.get("/RentCarApplies/getGooutWithCarForDropdownAsync");
};

// 取消借車 ----------------
export const apiDeleteCarRent = (rentCarApplyId) => {
  return axios.delete(`/RentCarApplies/${rentCarApplyId}`);
};

// 借車註銷 ----------------
export const apiDeleteCarRentDelete = (param) => {
  return axios.post("/RentCarApplies/cancelRentCarApplyAsync", param);
};

export const apiGetCarRentDeleted = (cancelRentCarApplyId) => {
  return axios.get("/RentCarApplies/cancelRentCarDetailAsync", {
    params: { cancelRentCarApplyId },
  });
};

// 簽核 ----------------
export const apiGetCarRentWorkflow = (params) => {
  return axios.get("/RentWorkflowItems/getRentWorkflowItemsWaitAsync", {
    params,
  });
};

export const apiPostCarRentApprove = (param) => {
  return axios.post("/RentWorkflowItems/rentApplyAgreeAsync", param);
};

export const apiPostCarRentReject = (param) => {
  return axios.post("/RentWorkflowItems/rentApplyRejectAsync", param);
};

// drop -------
export const apiPostCarDrop = (param) => {
  return axios.post("/DropOffCarApplies", param);
};

export const apiDeleteCarDrop = (dropOffCarApplyId) => {
  return axios.delete(`/DropOffCarApplies/${dropOffCarApplyId}`);
};

// 借車歷史簽核進度 ----------------
export const apiGetCarDropHistory = (params) => {
  return axios.get("/RentCarApplies/getDropOffCarAppliesAsync", {
    params,
  });
};

// 首頁 - 借車狀態讀取 ----------------
export const apiGetRentCarStatus = () => {
  return axios.get("/RentCarApplies/getRentCarStatusAsync");
};

// 首頁 - 查看車輛狀況 - 取得車輛最後還車資訊 ----------------
export const apiGetLastDropOffCarApply = (carId) => {
  return axios.get("/DropOffCarApplies/getLastDropOffCarApplyAsync", {
    params: {
      carId: carId,
    },
  });
};

// 首頁 - 轉換駕駛 ----------------
export const apiChangeDriver = (param) => {
  return axios.put("/RentCarApplies/putChangeDirverAsync", param);
};

// 首頁 - 延長借車時間 ----------------
export const apiPostRentCarApplyExtend = (param) => {
  return axios.post("/RentCarApplies/postRentCarApplyExtendAsync", param);
};

// 首頁 - 取消延長借車時間 ----------------
export const apiDeleteRentCarApplyExtend = (rentCarApplyExtendId) => {
  return axios.delete(
    `/RentCarApplies/delRentCarApplyExtendAsync?rentCarApplyExtendId=${rentCarApplyExtendId}`,
  );
};

// 首頁 - 車輛異常回報 ----------------
export const apiPostCarAbnormal = (param) => {
  return axios.post("/RentCarApplies/postCarAbnormalAsync", param);
};

// 首頁 - 新增同車人員 ----------------
export const apiPostFellowPassengerAsync = (param) => {
  return axios.post("/RentCarApplies/postFellowPassengerAsync", param);
};

// 簽核列表-車用主管配車 ----------------
export const apiPostRentCarApplySetCar = (param) => {
  return axios.post("/RentCarApplies/postRentCarApplySetCarAsync", param);
};

// 簽核列表-車用主管配車時，重疊時段出借車查詢 ----------------
export const apiGetOverlapRentCarApplys = (params) => {
  return axios.get("/RentCarApplies/getOverlapRentCarApplysAsync", {
    params: {
      CarId: params.carId,
      RentStartTime: params.rentStartTime,
      RentEndTime: params.rentEndTime,
    },
  });
};

// 還車簽核編輯
export const apiPutDropOffCarApply = (param) => {
  return axios.put("/DropOffCarApplies/putDropOffCarApplyAsync", param);
};

// -------
// export const apiGetWorkflowItemSubstitute = (params) => {
//   return axios.get("WorkflowItem/getAgentWorkflowItemAlreadyApproveAsync", {
//     params,
//   });
// };

// export const apiPostWorkflowItemSubstituteApprove = (param) => {
//   return axios.post("/WorkflowItem/postAgentWorkflowItemApproveAsync", param);
// };

// export const apiPostWorkflowItemSubstituteReject = (param) => {
//   return axios.post("/WorkflowItem/postAgentWorkflowItemRejectAsync", param);
// };

// export const apiPostCarType = (param) => {
//   return axios.post("/Cars", param);
// };

// export const apiGetCarType = (params) => {
//   return axios.get("/Cars", {
//     params,
//   });
// };

// export const apiGetCarTypeById = (carId) => {
//   return axios.get(`/Cars/${carId}`);
// };

// export const apiPutCarType = (param) => {
//   return axios.put("/Cars", param);
// };

// export const apiToggleCarStatus = (carId) => {
//   return axios.delete(`/Cars/${carId}`);
// };
