import axios from "axios";

// 待簽核(新)
export const getWorkflowItemWaitAsync = (param) => {
  return axios.get("/WorkflowItem/getWorkflowItemWaitAsync", {
    params: {
      WorkflowType: param.workflowType,
      Keyword: param.keyword,
      IsPage: param.isPage,
      CurrentPage: Number(param.currentPage),
      PageSize: Number(param.pageSize),
      OrderBy: param.orderBy,
      IsDesc: param.isDesc,
      IsApprove: param.isApprove,
      CompanyId: param.companyId,
      ClockAmendType: param.clockAmendType,
      LeaveType: param.leaveType,
      DepartmentId: param.departmentId,
      SearchStartDate: param.searchStartDate,
      SearchEndDate: param.searchEndDate,
      PayMethod: param.payMethod,
    },
  });
};

// 個人已簽核
export const getCheckedWorkflowItem = (param) => {
  return axios.get("/WorkflowItem/getWorkflowItemEmployeeAsync", {
    params: {
      WorkflowType: param.workflowType,
      IsApprove: param.isApprove,
      IsPage: param.isPage,
      CurrentPage: param.currentPage,
      PageSize: param.pageSize,
      OrderBy: param.orderBy,
      IsDesc: param.isDesc,
      CompanyId: param.companyId,
      ClockAmendType: param.clockAmendType,
      LeaveType: param.leaveType,
      DepartmentId: param.departmentId,
      SearchStartDate: param.searchStartDate,
      SearchEndDate: param.searchEndDate,
      PayMethod: param.payMethod,
    },
  });
};

// 個人已簽核(新)
export const getWorkflowItemAlreadyApproveAsync = (param) => {
  return axios.get("/WorkflowItem/getWorkflowItemAlreadyApproveAsync", {
    params: {
      WorkflowType: param.workflowType,
      IsApprove: param.isApprove,
      IsPage: param.isPage,
      CurrentPage: param.currentPage,
      PageSize: param.pageSize,
      OrderBy: param.orderBy,
      IsDesc: param.isDesc,
      CompanyId: param.companyId,
      ClockAmendType: param.clockAmendType,
      LeaveType: param.leaveType,
      DepartmentId: param.departmentId,
      SearchStartDate: param.searchStartDate,
      SearchEndDate: param.searchEndDate,
      EmployeeId: param.employeeId,
    },
  });
};

// 新增同意
export const postWorkflowItemApprove = (param) => {
  return axios.post("/WorkflowItem/postWorkflowItemApproveAsync", param);
};

// 新增駁回
export const postWorkflowItemReject = (param) => {
  return axios.post("/WorkflowItem/postWorkflowItemRejectAsync", param);
};

// 註銷簽核
export const getWorkflowCancelWaitAsync = (param) => {
  return axios.get("/WorkflowCancel/getWorkflowCancelWaitAsync", {
    params: {
      WorkflowType: param.workflowType,
      IsPage: param.isPage,
      CurrentPage: param.currentPage,
      PageSize: param.pageSize,
      OrderBy: param.orderBy,
      IsDesc: param.isDesc,
      CompanyId: param.companyId,
      DepartmentId: param.departmentId,
      SearchStartDate: param.searchStartDate,
      SearchEndDate: param.searchEndDate,
    },
  });
};

export const getApplyRecordAsync = (param) => {
  return axios.get(
    `/WorkflowItem/getApplyRecordAsync?TakeCount=${param.takeCount}`
  );
};

export const getApplyRecordListAsync = (param) => {
  return axios.get(
    `/WorkflowItem/getApplyRecordListAsync?StartDate=${
      param.startDate ?? ""
    }&EndDate=${param.endDate ?? ""}&WorkflowType=${
      param.workflowType ?? ""
    }&IsComfirm=${param.isComfirm ?? ""}&IsApprove=${
      param.isApprove ?? ""
    }&IsPage=${param.isPage}&CurrentPage=${param.currentPage}&PageSize=${
      param.pageSize
    }&OrderBy=${param.orderBy}&IsDesc=${param.isDesc}`
  );
};

export const getRentApplyRecordListAsync = (param) => {
  return axios.get("/RentWorkflowItems/getRentApplyRecordListAsync", {
    params: {
      StartDate: param.startDate ?? "",
      EndDate: param.endDate ?? "",
      WorkflowType: param.workflowType ?? "",
      ApplyStatus: param.applyStatus, // 01:申請中 02:同意 03:駁回
      IsPage: param.isPage,
      CurrentPage: param.currentPage,
      PageSize: param.pageSize,
      OrderBy: param.orderBy,
      IsDesc: param.isDesc,
    }
  })
};

export const getWorkflowCalendarAsync = (param) => {
  return axios.get(
    `/WorkflowItem/getWorkflowCalendarAsync?WorkflowItemDetailId=${param.workflowItemDetailId}&EmployeeId=${param.employeeId}&IsPage=${param.isPage}&CurrentPage=${param.currentPage}&PageSize=${param.pageSize}&OrderBy=${param.orderBy}&IsDesc=${param.isDesc}`
  );
};

export const getWorkflowItemViewAsync = (param) => {
  return axios.get(
    `/WorkflowItem/getWorkflowItemViewAsync?WorkflowType=${param.workflowType}&ItemId=${param.itemId}`
  );
};

export const getWorkflowItemStepAsync = (param) => {
  return axios.get(
    `/WorkflowItem/getWorkflowItemStepAsync?WorkflowItemId=${param.workflowItemId}`
  );
};

export const getWorkflowCancelStepAsync = (param) => {
  return axios.get(
    `/WorkflowCancel/getWorkflowCancelStepAsync?WorkflowCancelId=${param.workflowItemId}`
  );
};

export const getWorkflowItemWaitCountAsync = (param) => {
  return axios.get(
    `/WorkflowItem/getWorkflowItemWaitCountAsync?companyId=${param ?? ""}`
  );
};

export const getWorkflowCancelWaitCountAsync = (param) => {
  return axios.get(
    `/WorkflowCancel/getWorkflowCancelWaitCountAsync?companyId=${param ?? ""}`
  );
};

export const postWorkflowCancelApproveAsync = (param) => {
  return axios.post("/WorkflowCancel/postWorkflowCancelApproveAsync", param);
};

export const postWorkflowCancelRejectAsync = (param) => {
  return axios.post("/WorkflowCancel/postWorkflowCancelRejectAsync", param);
};

export const getWorkflowCancelAsync = (param) => {
  return axios.get("/WorkflowCancel/getWorkflowCancelAsync", {
    params: {
      WorkflowCancelId: param,
      IsPage: false,
      CurrentPage: 1,
      PageSize: 10,
      OrderBy: "",
      IsDesc: false,
    },
  });
};

// 240612 代理人簽核 --------
export const apiGetWorkflowItemSubstitute = (params) => {
  return axios.get("WorkflowItem/getAgentWorkflowItemAlreadyApproveAsync", {
    params,
  });
};

export const apiPostWorkflowItemSubstituteApprove = (param) => {
  return axios.post("/WorkflowItem/postAgentWorkflowItemApproveAsync", param);
};

export const apiPostWorkflowItemSubstituteReject = (param) => {
  return axios.post("/WorkflowItem/postAgentWorkflowItemRejectAsync", param);
};

// 240625 租借簽核 --------
export const apiGetWorkflowItemRent = (params) => {
  return axios.get("RentWorkflowItems/getRentWorkflowItemsWaitAsync", {
    params,
  });
};

export const apiPostWorkflowItemRentApprove = (param) => {
  return axios.post("/RentWorkflowItems/rentApplyAgreeAsync", param);
};

export const apiPostWorkflowItemRentReject = (param) => {
  return axios.post("/RentWorkflowItems/rentApplyRejectAsync", param);
};
