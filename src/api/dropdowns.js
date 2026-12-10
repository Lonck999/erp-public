import axios from "axios";
export const apiGetDropdownCompanyAsync = (param) => {
  return axios.get(`/Common/dropdownCompanyAsync?isAll=${param.isAll}`);
};

export const apiGetDropdownDepartmentAsync = (param) => {
  return axios.get(
    `/Common/dropdownDepartmentAsync?CompanyId=${param.companyId ?? ""}`
  );
};

export const apiGetDropdownFlowRoleAsync = () => {
  return axios.get(`/Common/dropdownFlowRoleAsync`);
};

export const apiGetDropdownPermissionAsync = () => {
  return axios.get(`/Common/dropdownPermissionAsync`);
};

export const apiGetDropdownClocktimeAsync = (param) => {
  return axios.get(
    `/Common/dropdownClocktimeAsync?companyId=${param.companyId}`
  );
};

export const apiGetDropdownWorkflowAsync = () => {
  return axios.get(`/Common/dropdownWorkflowAsync`);
};

export const apiGetDropdownCityAsync = () => {
  return axios.get(`/Common/dropdownCityAsync`);
};

export const apiGetDropdownTownAsync = (cityId) => {
  return axios.get(`/Common/dropdownTownAsync?cityId=${cityId}`);
};

export const apiGetDropdownClockInstitutionAsync = () => {
  return axios.get(`/Common/dropdownClockInstitutionAsync`);
};

export const apiGetDropdownWorkOvertimePayMethodAsync = () => {
  return axios.get(`/Common/dropdownWorkOvertimePayMethodAsync`);
};

export const apiGetDropdownCalendarTypeAsync = () => {
  return axios.get(`/Common/dropdownCalendarTypeAsync`);
};

// 打卡管理
// 上班類型
export const apiGetDropdownWorkTypeAsync = () => {
  return axios.get(`/Common/dropdownWorkTypeAsync`);
};

// 加班給付方式
export const apiGetDropdownClockWorkOvertimePayMethodAsync = () => {
  return axios.get(`/Common/dropdownClockWorkOvertimePayMethodAsync`);
};

// 加班費換法下拉選單
export const apiGetDropdownWorkovertimeMoneyTypeAsync = () => {
  return axios.get(`/Common/dropdownWorkovertimeMoneyTypeAsync`);
};

export const apiGetDropdownShiftTypeAsync = () => {
  return axios.get(`/Common/dropdownShiftTypeAsync`);
};

export const apiGetDropdownMenusAsync = () => {
  return axios.get(`/Common/getMenusAsync`);
};
// menu
export const apiGetMenusAsync = () => {
  return axios.get(`/Common/getMenusAsync`);
};

//選項類別
export const apiGetSystemOptionAsync = () => {
  return axios.get(`/Common/dropdownSystemOptionAsync`);
};

export const apiGetLeaveTypeAsync = () => {
  return axios.get(`/Common/dropdownLeaveTypeAsync`);
};

export const apiGetLeaveSalaryMethodAsync = () => {
  return axios.get(`/Common/dropdownLeaveSalaryMethodAsync`);
};

export const apiGetComputeLeaveTypeAsync = () => {
  return axios.get(`/Common/dropdownComputeLeaveTypeAsync`);
};

export const apiGetDropdownSalaryTypeAsync = () => {
  return axios.get(`/Common/dropdownSalaryTypeAsync`);
};

export const apiGetDropdownInsuranceIdentityAsync = () => {
  return axios.get(`/Common/dropdownInsuranceIdentityAsync`);
};

export const apiGetDropdownCertificateNumberAsync = () => {
  return axios.get(`/Common/dropdownCertificateNumberAsync`);
};

export const apiGetDropdownFixedSalaryRuleAsync = () => {
  return axios.get(`/Common/dropdownFixedSalaryRuleAsync`);
};

export const apiGetDropdownVariableSalaryRuleAsync = () => {
  return axios.get(`/Common/dropdownVariableSalaryRuleAsync`);
};

export const apiGetDropdownHealthInsuranceIdentityAsync = () => {
  return axios.get(`/Common/dropdownHealthInsuranceIdentityAsync`);
};

export const apiGetDropdownWorkflowSystemAsync = (param) => {
  return axios.get(
    `/Common/dropdownWorkflowSystemAsync?companyId=${param.companyId}`
  );
};

export const apiGetDropdownInsuranceAmountAsync = (param) => {
  return axios.get(
    `/Common/dropdownInsuranceAmountAsync?searchDate=${param.searchDate}`
  );
};

export const apiGetDropdownLaborInsuranceAmountAsync = (param) => {
  return axios.get(
    `/Common/dropdownLaborInsuranceAmountAsync?searchDate=${param.searchDate}&isMonthlySalary=${param.isMonthlySalary}`
  );
};

export const apiGetDropdownMeetingRoomAsync = (params) => {
  return axios.get("/Common/dropdownMeetingRoomAsync", { params })
}

export const apiGetDropdownMeetingRoomRentPurposeAsync = () => {
  return axios.get(`/Common/dropdownRentPurposeAsync`)
}

export const apiGetDropdownFellowPassengersAsync = (params) => {
  return axios.get(`/Common/dropdownFellowPassengersAsync`, { params });
};

// 訂閱類型下拉
export const apiGetConsoleSubscriptTypeAsync = () => {
  return axios.get(`/Common/dropdownSubscriptTypeAsync`);
};

export const apiGetConsoleSubscriptPaymentTypeAsync = () => {
  return axios.get(`/Common/dropdownSubscriptPaymentTypeAsync`);
};

// -------
export const apiGetCountryAsync = () => {
  return axios.get("/Common/dropdownCountryAsync");
};

export const apiGetLeader = (params) => {
  return axios.get("/Common/dropdownLeaderAsync", { params });
};

export const apiDropdownHealthInsuranceDependents = (params) => {
  return axios.get("/Common/dropdownHealthInsuranceDependentsAsync");
};

export const apiDropdownCarType = () => {
  return axios.get("/Common/dropdownCarTypeAsync");
};

export const apiDropdownCar = (params) => {
  return axios.get("/Common/dropdownCarAsync", { params });
};

export const apiDropdownGasTank = () => {
  return axios.get("/Common/dropdownGasTankStatusAsync");
};

export const apiDropdownRentWorkflowType = () => {
  return axios.get("/Common/dropdownWorkflowRentAsync");
};

export const apiDropdownCarForSetCar = (params) => {
  return axios.get("/Common/dropdownCarForSetCarAsync", { params });
};

// 時薪人員選單
export const apiDropdownPartTimeEmployees = (params) => {
  return axios.get("/Common/dropdownPartTimeEmployeesAsync", { params });
};

// ------- eHo 功能 -------------------------------------
export const apiGetDealerEmployees = (params) => {
  return axios.get("/DealerCommon/dropdownDealerEmployeesAsync", { params });
};

export const apiGetCompanyProducts = (params) => {
  return axios.get("/DealerCommon/dropdownCompanyProductsAsync", { params });
};

export const apiGetDropdownDealerProgresses = (params) => {
  return axios.get("/DealerCommon/dropdownDealerProgressesAsync", { params });
};

export const apiGetDealerDownloadTypesAsync = (params) => {
  return axios.get("/DealerCommon/dropdownDealerDownloadTypesAsync", {
    params,
  });
};

export const apiDropdownCompanyProductTypes = (param) => {
  return axios.get(
    `/DealerCommon/dropdownCompanyProductTypesAsync?companyProductId=${param.companyProductId}`
  );
};
