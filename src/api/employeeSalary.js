import axios from "axios";

export const apiPostEmployeeSalarySetAsync = (param) => {
  return axios.post(`/EmployeeSalary/postEmployeeSalarySetAsync`, param);
};

export const apiGetEmployeeSalarySetListAsync = (param) => {
  return axios.get(
    `/EmployeeSalary/getEmployeeSalarySetListAsync?StartDate=${
      param.startDate
    }&EndDate=${param.endDate}&EmployeeId=${param.employeeId ?? ""}&CompanyId=${
      param.companyId ?? ""
    }&PermissionId=${param.permissionId ?? ""}&IsPage=${
      param.isPage
    }&CurrentPage=${param.currentPage}&PageSize=${param.pageSize}&OrderBy=${
      param.orderBy
    }&IsDesc=${param.isDesc}`
  );
};

export const apiGetEmployeeSalarySetAsync = (param) => {
  return axios.get(
    `/EmployeeSalary/getEmployeeSalarySetAsync?EmployeeId=${
      param.employeeId ?? ""
    }&CompanyId=${param.companyId ?? ""}&EmployeeSalarySetId=${
      param.employeeSalarySetId ?? ""
    }`
  );
};

export const apiPutEmployeeSalarySetAsync = (param) => {
  return axios.put(`/EmployeeSalary/putEmployeeSalarySetAsync`, param);
};

export const apiDeleteEmployeeSalarySetAsync = (param) => {
  return axios.delete(
    `/EmployeeSalary/deleteEmployeeSalarySetAsync?employeeSalarySetId=${param.employeeSalarySetId}&employeeId=${param.employeeId}&companyId=${param.companyId}`
  );
};

export const apiGetHealthInsuranceBurdenAsync = (param) => {
  return axios.get(
    `/Common/getHealthInsuranceBurdenAsync?SearchDate=${param.searchDate}&HealthInsuranceSalary=${param.healthInsuranceSalary}`
  );
};

export const apiGetLaborInsuranceBurdenAsync = (param) => {
  return axios.get(
    `/Common/getLaborInsuranceBurdenAsync?SearchDate=${param.searchDate}&LaborInsuranceSalary=${param.laborInsuranceSalary}&IsMonthlySalary=${param.isMonthlySalary}&IsHomeCountry=${param.isHomeCountry}&InsuceDays=${param.insuceDays}`
  );
};

//===================↓↓=====================//

export const apiGetEmployeeSalaryCalculateAsync = (param) => {
  return axios.get(
    `/EmployeeSalary/getEmployeeSalaryCalculateAsync?EmployeeId=${param.employeeId}&CompanyId=${param.companyId}&EndDate=${param.endDate}&IsCalculateSeverancePay=${param.isCalculateSeverancePay}&IsResign=${param.isResign}`
  );
};

export const apiPutEmployeeSalaryAsync = (param) => {
  return axios.put(`/EmployeeSalary/putEmployeeSalaryAsync`, param);
};

export const apiGetEmployeeSalaryListAsync = (param) => {
  return axios.get(
    `/EmployeeSalary/getEmployeeSalaryListAsync?EmployeeId=${
      param.employeeId ?? ""
    }&CompanyId=${param.companyId ?? ""}&DepartmentId=${
      param.departmentId ?? ""
    }&SalaryYear=${param.salaryYear}&SalaryMonth=${
      param.salaryMonth
    }&PermissionId=${param.permissionId ?? ""}&Keyword=${
      param.keyword
    }&IsPage=${param.isPage}&CurrentPage=${param.currentPage}&PageSize=${
      param.pageSize
    }&OrderBy=${param.orderBy}&IsDesc=${param.isDesc}`
  );
};

export const apiPutEmployeeSalarySendPDFAsync = (param) => {
  return axios.put("/EmployeeSalary/putEmployeeSalarySendPDFAsync", param);
};

export const apiGetEmployeeSalaryPDFAsync = (param) => {
  return axios.get(
    `/EmployeeSalary/getEmployeeSalaryPDFAsync?EmployeeSalaryIds=${param.employeeSalaryIds}`
  );
};

export const apiPostEmployeeSalaryAsync = (param) => {
  return axios.post(`/EmployeeSalary/postEmployeeSalaryAsync`, param);
};

export const apiGetEmployeeSalaryCalculateByMonthAsync = (param) => {
  return axios.get(
    `/EmployeeSalary/getEmployeeSalaryCalculateByMonthAsync?EmployeeId=${
      param.employeeId ?? ""
    }&CompanyId=${param.companyId ?? ""}&SalaryYear=${
      param.salaryYear
    }&SalaryMonth=${param.salaryMonth}`
  );
};

export const apiGetEmployeeSalaryReportAsync = (param) => {
  return axios.get(
    `EmployeeSalary/getEmployeeSalaryReportAsync?StartDate=${
      param.startDate
    }&EndDate=${param.endDate}&EmployeeId=${param.employeeId ?? ""}&CompanyId=${
      param.companyId ?? ""
    }&PermissionId=${param.permissionId ?? ""}&IsPage=${
      param.isPage
    }&CurrentPage=${param.currentPage}&PageSize=${param.pageSize}&OrderBy=${
      param.orderBy
    }&IsDesc=${param.isDesc}`
  );
};

export const apiPutEndDateByEmployeeSalaryAsync = (param) => {
  return axios.put(`/EmployeeSalary/putEndDateByEmployeeSalaryAsync`, param);
};

export const apiGetDownloadCompanyEmployeeSalaryPDFnAsync = (param) => {
  return axios.get(
    `/EmployeeSalary/downloadCompanyEmployeeSalaryPDFAsync?SalaryYear=${param.salaryYear}&SalaryMonth=${param.salaryMonth}&CompanyId=${param.companyId}`,
    {
      headers: {
        Accept: "application/pdf",
      },
      responseType: "arraybuffer",
    }
  );
};
//===================↑↑=====================//
