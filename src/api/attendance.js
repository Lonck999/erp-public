import axios from "axios";

export const apiGetEmployeeAttendanceAsync = (param) => {
  return axios.get(
    `/Attendance/getEmployeeAttendanceAsync?SearchYear=${param.searchYear}&SearchMonth=${param.searchMonth}`,
  );
};

export const apiGetEmployeeWorkhourAttendancAsync = (param) => {
  return axios.get(
    `/Attendance/getEmployeeWorkhourAttendancAsync?SearchYear=${param.searchYear}&SearchMonth=${param.searchMonth}`,
  );
};

export const apiGetEmployeeLeaveCountAsync = (param) => {
  return axios.get(
    `/Attendance/getEmployeeLeaveCountAsync?LeaveType=${
      param.leaveType ?? ""
    }&IsPage=${param.isPage}&CurrentPage=${param.currentPage}&PageSize=${
      param.pageSize
    }&OrderBy=${param.orderBy}&IsDesc=${param.isDesc}`,
  );
};

export const apiGetAllAttendanceAsync = (param) => {
  return axios.get(
    `/Attendance/getAllAttendanceAsync?SearchYear=${
      param.searchYear
    }&SearchMonth=${param.searchMonth}&CompanyId=${
      param.companyId ?? ""
    }&DepartmentId=${param.departmentId ?? ""}&EmployeeId=${
      param.employeeId ?? ""
    }&IsPage=${param.isPage}&CurrentPage=${param.currentPage}&PageSize=${
      param.pageSize
    }&OrderBy=${param.orderBy}&IsDesc=${param.isDesc}`,
  );
};

export const apiGetAllAttendanceReportAsync = (param) => {
  return axios.get(
    `/Attendance/getAllAttendanceReportAsync?SearchYear=${
      param.searchYear
    }&SearchMonth=${param.searchMonth}&CompanyId=${
      param.companyId
    }&DepartmentId=${param.departmentId ?? ""}&EmployeeId=${
      param.employeeId
    }&IsPage=${param.isPage}&CurrentPage=${param.currentPage}&PageSize=${
      param.pageSize
    }&OrderBy=${param.orderBy}&IsDesc=${param.isDesc}`,
  );
};

export const apiGetShiftTimeAsync = (param) => {
  return axios.get(
    `/Attendance/getShiftTimeAsync?_employeeId=${param.employeeId}&_date=${param.date}`,
  );
};

// === 調整工時相關 api ===
// 確認權限
export const apiGetCheckPermissionAsync = (params) => {
  return axios.get("/ClockRecognition/getCheckPermissionAsync", { params });
};

// 讀取認列工時列表 (讀取狀態)
export const apiGetClockRecognitionAsync = (params) => {
  return axios.get("/ClockRecognition/getClockRecognitionAsync", { params });
};

// 修改認列工時列表
export const apiPutClockRecognitionAsync = (param) => {
  return axios.put("/ClockRecognition/putClockRecognitionAsync", param);
};

// 送出認列工時資料
export const apiPostClockRecognitionWorkflowAsync = (param) => {
  return axios.post(
    "/ClockRecognition/postClockRecognitionWorkflowAsync",
    param,
  );
};
