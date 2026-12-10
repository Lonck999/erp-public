import axios from "axios";

export const getEmployeeCalendarAsync = (param) => {
  return axios.get(`/EmployeeCalendar/getEmployeeCalendarAsync?StartDate=${param.startDate}&EndDate=${param.endDate}`);
};

export const getEmployeeCalendarQueryAsync = (param) => {
  return axios.get(
    `/EmployeeCalendar/getEmployeeCalendarQueryAsync?SearchYear=${param.searchYear}&SearchMonth=${param.searchMonth}&SearchDate=${param.searchDate}`
  );
};

export const getEmployeeCalendarDateCountAsync = (param) => {
  return axios.get(
    `/EmployeeCalendar/getEmployeeCalendarDateCountAsync?startDate=${param.startDate}`
  );
};

export const postEmployeeCalendarAsync = (param) => {
  return axios.post("/EmployeeCalendar/postEmployeeCalendarAsync", param);
};

export const deleteEmployeeCalendarAsync = (param) => {
  return axios.delete(
    `/EmployeeCalendar/deleteEmployeeCalendarAsync?employeeCalendarId=${param.employeeCalendarId}`
  );
};
