import { defineStore } from "pinia";
import { dropdowns } from "@/api";

export const useStoreDropdowns = defineStore("useStoreDropdowns", {
  state: () => {
    return {
      dropdown_carForSetCar: { startTime: null, endTime: null },
      dropdown_rentWorkflowType: {},
      data_currentDepartment: {},
      data_otherDepartment: {},
      dropdownClocktimeParam: { companyId: null },
      dropdownCompanyParam: { isAll: false },
      dropdownDepartmentParam: { companyId: "" },
      dropdownInsuranceAmountParam: {
        searchDate: new Date().toLocaleDateString(),
      },
      dropdownLaborInsuranceAmountParam: {
        isMonthlySalary: true,
        searchDate: new Date().toLocaleDateString(),
      },
      dropdownLeaderParam: { CompanyId: null, DepartmentId: null },
      dropdownWorkflowSystemParam: { companyId: null },
      dropdownDealerProgressesParam: { companyId: null },
      companyProductsParam: { companyId: null },
      dropdownDealerDownloadTypesParam: { companyId: null },
      dropdownMeetingRoomParam: { startTime: null, endTime: null },
      dropdownCompanyProductTypesParam: {
        companyProductId: null,
      },
      resultCertificateNumber: { infos: [] },
      resultComputeLeaveType: { infos: null },
      resultCountry: {},
      resultDropdownLeader: {},
      resultDropdownCalendarTypeAsync: { infos: null },
      resultDropdownCity: { infos: null },
      resultDropdownClockInstitution: { infos: null },
      resultDropdownClocktime: { infos: null },
      resultDropdownClockWorkOvertimePayMethod: { infos: null, status: false },
      resultDropdownCompany: { infos: null, status: false },
      resultDropdownDepartment: { info: null, infos: null, status: false },
      resultDropdownFlowRole: { infos: null, status: false },
      resultDropdownInsuranceAmount: { infos: [] },
      resultDropdownLaborInsuranceAmount: { infos: [] },
      resultDropdownLeaveSalaryMethod: null,
      resultDropdownLeaveType: null,
      resultDropdownMenus: [],
      resultDropdownPermission: { infos: null, status: false },
      resultDropdownPermissionEmployeesHadAsync: {},
      resultDropdownPermissionEmployeesNotHadAsync: {},
      resultDropdownShiftType: { infos: null },
      resultDropdownSystemOption: null,
      resultDropdownTown: { infos: null },
      resultDropdownWorkflow: { infos: null },
      resultDropdownWorkflowSystem: { infos: [] },
      resultDropdownWorkOvertime: { infos: null },
      resultDropdownWorkOvertimeMoneyType: { infos: null, status: false },
      resultDropdownWorkType: { infos: null, status: false },
      resultErrorMessage: "",
      resultFixedSalaryRule: { infos: [] },
      resultHealthInsuranceIdentity: { infos: [] },
      resultInsuranceIdentity: { infos: [] },
      resultMenu: { infos: null, status: false },
      resultSalaryType: { infos: [] },
      resultSubscriptPaymentType: { infos: [] },
      resultSubscriptType: { infos: [] },
      resultVariableSalaryRule: { infos: [] },
      resultDropdownHealthInsuranceDependents: { infos: [] },
      resultDropdownDealerProgresses: { infos: [] },
      resultDropdownDealerDownloadTypes: { infos: [] },
      resultDealerEmployees: {},
      resultCompanyProducts: {},
      resultDropdownMeetingRoom: { infos: [] },
      resultDropdownMeetingRoomRentPurpose: { infos: [] },
      dropdown_carType: [],
      dropdown_car: [],
      dropdown_gasTank: [],
      resultDropdownFellowPassengers: [],
      productMap: new Map(),
      resultDropdownCarForSetCar: { infos: [] },
    };
  },
  actions: {
    async actionGetDropdownCompanyAsync() {
      await dropdowns
        .apiGetDropdownCompanyAsync(this.dropdownCompanyParam)
        .then((res) => {
          this.resultDropdownCompany.infos = res.data.infos;
          this.resultDropdownCompany.status = res.data.status;
        });
    },
    async actionGetDropdownDepartmentAsync(
      param = this.dropdownDepartmentParam,
      dataStore = this.resultDropdownDepartment,
    ) {
      await dropdowns.apiGetDropdownDepartmentAsync(param).then((res) => {
        dataStore.info = res.data.info;
        dataStore.infos = res.data.infos;
        dataStore.status = res.data.status;
      });
    },
    async actionGetDropdownFlowRoleAsync() {
      await dropdowns.apiGetDropdownFlowRoleAsync().then((res) => {
        this.resultDropdownFlowRole.infos = res.data.infos;
        this.resultDropdownFlowRole.status = res.data.status;
      });
    },
    async actionGetDropdownPermissionAsync() {
      await dropdowns.apiGetDropdownPermissionAsync().then((res) => {
        this.resultDropdownPermission.infos = res.data.infos;
        this.resultDropdownPermission.status = res.data.status;
      });
    },
    async actionGetDropdownPermissionEmployeesHadAsync(param) {
      const { data } =
        await dropdowns.apiGetDropdownPermissionEmployeesHadAsync(param);
      state.resultDropdownPermissionEmployeesHadAsync.infos = data.infos;
      state.resultDropdownPermissionEmployeesHadAsync.status = data.status;
    },
    async actionGetDropdownPermissionEmployeesNotHadAsync(param) {
      const { data } =
        await dropdowns.apiGetDropdownPermissionEmployeesNotHadAsync(param);
      state.resultDropdownPermissionEmployeesNotHadAsync.infos = data.infos;
      state.resultDropdownPermissionEmployeesNotHadAsync.status = data.status;
    },
    async actionGetDropdownClocktimeAsync() {
      await dropdowns
        .apiGetDropdownClocktimeAsync(this.dropdownClocktimeParam)
        .then((res) => {
          this.resultDropdownClocktime.infos = res.data.infos;
        });
    },
    async actionGetDropdownCityAsync() {
      await dropdowns.apiGetDropdownCityAsync().then((res) => {
        this.resultDropdownCity.infos = res.data.infos;
      });
    },
    async actionGetDropdownTownCityAsync(cityId) {
      await dropdowns.apiGetDropdownTownAsync(cityId).then((res) => {
        this.resultDropdownTown.infos = res.data.infos;
      });
    },
    async actionGetDropdownClockInstitutionAsync() {
      await dropdowns.apiGetDropdownClockInstitutionAsync().then((res) => {
        this.resultDropdownClockInstitution.infos = res.data.infos;
      });
    },
    async actionGetDropdownWorkOvertimePayMethodAsync() {
      try {
        const { data } =
          await dropdowns.apiGetDropdownWorkOvertimePayMethodAsync();
        this.resultDropdownWorkOvertime.infos = data.infos;
      } catch (error) {}
    },
    async actionGetDropdownWorkflowAsync() {
      await dropdowns.apiGetDropdownWorkflowAsync().then((res) => {
        this.resultDropdownWorkflow.infos = res.data.infos;
      });
    },
    async actionGetDropdownCalendarTypeAsync() {
      await dropdowns.apiGetDropdownCalendarTypeAsync().then((res) => {
        this.resultDropdownCalendarTypeAsync.infos = res.data.infos;
      });
    },
    async actionGetDropdownWorkTypeAsync() {
      try {
        const { data } = await dropdowns.apiGetDropdownWorkTypeAsync();
        this.resultDropdownWorkType.infos = data.infos;
        this.resultDropdownWorkType.status = data.status;
      } catch (error) {}
    },
    async actionGetDropdownClockWorkOvertimePayMethodAsync() {
      try {
        const { data } =
          await dropdowns.apiGetDropdownClockWorkOvertimePayMethodAsync();
        this.resultDropdownClockWorkOvertimePayMethod.infos = data.infos;
        this.resultDropdownClockWorkOvertimePayMethod.status = data.status;
      } catch (error) {}
    },
    async actionGetDropdownWorkovertimeMoneyTypeAsync() {
      try {
        const { data } =
          await dropdowns.apiGetDropdownWorkovertimeMoneyTypeAsync();
        this.resultDropdownWorkOvertimeMoneyType.infos = data.infos;
        this.resultDropdownWorkOvertimeMoneyType.status = data.status;
      } catch (error) {}
    },
    async actionGetDropdownShiftTypeAsync() {
      await dropdowns.apiGetDropdownShiftTypeAsync().then((res) => {
        this.resultDropdownShiftType.infos = res.data.infos;
      });
    },
    async actionGetDropdownMenusAsync() {
      await dropdowns.apiGetDropdownMenusAsync().then((res) => {
        this.resultDropdownMenus = res.data.infos;
      });
    },
    async actionGetDropdownSystemOptionAsync() {
      await dropdowns.apiGetSystemOptionAsync().then((res) => {
        this.resultDropdownSystemOption = res.data.infos;
      });
    },
    async actionGetDropdownLeaveTypeAsync() {
      await dropdowns.apiGetLeaveTypeAsync().then((res) => {
        this.resultDropdownLeaveType = res.data.infos;
      });
    },
    async actionGetDropdownLeaveSalaryMethodAsync() {
      await dropdowns.apiGetLeaveSalaryMethodAsync().then((res) => {
        this.resultDropdownLeaveSalaryMethod = res.data.infos;
      });
    },
    async actionGetDropdownComputeLeaveTypeAsync() {
      await dropdowns.apiGetComputeLeaveTypeAsync().then((res) => {
        this.resultComputeLeaveType.infos = res.data.infos;
      });
    },
    async actionGetMenusAsync() {
      try {
        const { data } = await dropdowns.apiGetMenusAsync();
        this.resultMenu.infos = data.infos;
        this.resultMenu.status = data.status;
      } catch (error) {}
    },
    async getDropdownDepartment(
      companyId,
      store = this.resultDropdownDepartment,
    ) {
      await dropdowns
        .apiGetDropdownDepartmentAsync({ companyId })
        .then((res) => {
          store.info = res.data.info;
          store.infos = res.data.infos;
          store.status = res.data.status;
        });
    },
    async actionGetDropdownSalaryTypeAsync() {
      await dropdowns.apiGetDropdownSalaryTypeAsync().then((res) => {
        this.resultSalaryType.infos = res.data.infos;
      });
    },
    async actionGetDropdownInsuranceIdentityAsync() {
      await dropdowns.apiGetDropdownInsuranceIdentityAsync().then((res) => {
        this.resultInsuranceIdentity.infos = res.data.infos;
      });
    },
    async actionGetDropdownCertificateNumberAsync() {
      await dropdowns.apiGetDropdownCertificateNumberAsync().then((res) => {
        this.resultCertificateNumber.infos = res.data.infos;
      });
    },
    async actionGetDropdownFixedSalaryRuleAsync() {
      await dropdowns.apiGetDropdownFixedSalaryRuleAsync().then((res) => {
        this.resultFixedSalaryRule.infos = res.data.infos;
      });
    },
    async actionGetDropdownVariableSalaryRuleAsync() {
      await dropdowns.apiGetDropdownVariableSalaryRuleAsync().then((res) => {
        this.resultVariableSalaryRule.infos = res.data.infos;
      });
    },
    async actionGetDropdownHealthInsuranceIdentityAsync() {
      await dropdowns
        .apiGetDropdownHealthInsuranceIdentityAsync()
        .then((res) => {
          this.resultHealthInsuranceIdentity.infos = res.data.infos;
        });
    },
    async actionGetDropdownWorkflowSystemAsync() {
      await dropdowns
        .apiGetDropdownWorkflowSystemAsync(this.dropdownWorkflowSystemParam)
        .then((res) => {
          this.resultDropdownWorkflowSystem.infos = res.data.infos;
        });
    },
    async actionGetDropdownInsuranceAmountAsync() {
      await dropdowns
        .apiGetDropdownInsuranceAmountAsync(this.dropdownInsuranceAmountParam)
        .then((res) => {
          this.resultDropdownInsuranceAmount.infos = res.data.infos;
        });
    },
    async actionGetDropdownLaborInsuranceAmountAsync() {
      await dropdowns
        .apiGetDropdownLaborInsuranceAmountAsync(
          this.dropdownLaborInsuranceAmountParam,
        )
        .then((res) => {
          this.resultDropdownLaborInsuranceAmount.infos = res.data.infos;
        });
    },
    async actionGetDropdownMeetingRoomAsync(
      params = this.dropdownMeetingRoomParam,
    ) {
      await dropdowns.apiGetDropdownMeetingRoomAsync(params).then((res) => {
        this.resultDropdownMeetingRoom.infos = res.data.infos;
      });
    },
    async actionGetDropdownMeetingRoomRentPurposeAsync() {
      await dropdowns
        .apiGetDropdownMeetingRoomRentPurposeAsync()
        .then((res) => {
          this.resultDropdownMeetingRoomRentPurpose.infos = res.data.infos;
        });
    },
    async actionGetDropdownFellowPassengersAsync(params) {
      await dropdowns
        .apiGetDropdownFellowPassengersAsync(params)
        .then((res) => {
          this.resultDropdownFellowPassengers = res.data.infos;
        });
    },
    // 訂閱類型 下拉
    async actionGetConsoleSubscriptTypeAsync() {
      await dropdowns.apiGetConsoleSubscriptTypeAsync().then((res) => {
        this.resultSubscriptType.infos = res.data.infos;
      });
    },
    async actionGetConsoleSubscriptPaymentTypeAsync() {
      await dropdowns.apiGetConsoleSubscriptPaymentTypeAsync().then((res) => {
        this.resultSubscriptPaymentType.infos = res.data.infos;
      });
    },
    async actionGetDropdownCountry() {
      const { data } = await dropdowns.apiGetCountryAsync();
      this.resultCountry.infos = data.infos;
      this.resultCountry.status = data.status;
    },
    async actionGetDropdownLeader(
      param = this.dropdownLeaderParam,
      dataStore = this.resultDropdownLeader,
    ) {
      const { data } = await dropdowns.apiGetLeader(param);
      dataStore.infos = data.infos;
      dataStore.status = data.status;
    },
    async actionGetDropdownHealthInsuranceDependentsAsync() {
      await dropdowns.apiDropdownHealthInsuranceDependents().then((res) => {
        this.resultDropdownHealthInsuranceDependents.infos = res.data.infos;
      });
    },
    async actionGetDealerEmployeesAsync() {
      await dropdowns.apiGetDealerEmployees().then((res) => {
        this.resultDealerEmployees.infos = res.data.infos;
      });
    },
    async actionGetCompanyProductsAsync() {
      await dropdowns
        .apiGetCompanyProducts(this.companyProductsParam)
        .then((res) => {
          this.resultCompanyProducts.infos = res.data.infos;
        });
    },
    async actionGetDropdownDealerProgressesAsync() {
      await dropdowns
        .apiGetDropdownDealerProgresses(this.dropdownDealerProgressesParam)
        .then((res) => {
          this.resultDropdownDealerProgresses.infos = res.data.infos;
        });
    },
    async actionGetDealerDownloadTypesAsync() {
      await dropdowns
        .apiGetDealerDownloadTypesAsync(this.dropdownDealerDownloadTypesParam)
        .then((res) => {
          this.resultDropdownDealerDownloadTypes.infos = res.data.infos;
        });
    },
    async getDropdownCarType() {
      try {
        const res = await dropdowns.apiDropdownCarType();
        this.dropdown_carType = res.data.infos;
      } catch (error) {}
    },
    async getDropdownCar(param) {
      try {
        const res = await dropdowns.apiDropdownCar(param);
        this.dropdown_car = res.data.infos;
      } catch (error) {}
    },
    async getDropdownGasTank() {
      try {
        const res = await dropdowns.apiDropdownGasTank();
        this.dropdown_gasTank = res.data.infos;
      } catch (error) {}
    },
    async getDropdownRentWorkflowType() {
      try {
        const res = await dropdowns.apiDropdownRentWorkflowType();
        this.dropdown_rentWorkflowType.infos = res.data.infos;
        this.dropdown_rentWorkflowType.status = res.data.status;
        this.dropdown_rentWorkflowType.errorMessage = res.data.errorMessage;
      } catch (error) {}
    },
    async actionDropdownCompanyProductTypesAsync(callId) {
      if (callId)
        this.dropdownCompanyProductTypesParam.companyProductId = callId;
      await dropdowns
        .apiDropdownCompanyProductTypes(this.dropdownCompanyProductTypesParam)
        .then((res) => {
          this.resultDropdownCompanyProductTypes = res.data.infos;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";

          if (!this.productMap.has(callId)) {
            this.productMap.set(callId, res.data.infos);
          }
        });
    },
    async getDropDownCarForSetCar() {
      try {
        const res = await dropdowns.apiDropdownCarForSetCar(
          this.dropdown_carForSetCar,
        );
        this.resultDropdownCarForSetCar.infos = res.data.infos;
        this.resultDropdownCarForSetCar.status = res.data.status;
        this.resultDropdownCarForSetCar.errorMessage = res.data.errorMessage;
      } catch (error) {}
    },
    async getDropdownPartTimeEmployees(id) {
      try {
        const res = await dropdowns.apiDropdownPartTimeEmployees({
          companyId: id,
        });
        return res?.data;
      } catch (error) {}
    },
  },

  getters: {
    getResultDropdownCompany: (state) => state.resultDropdownCompany,
    getResultDropdownDepartment: (state) => state.resultDropdownDepartment,
    getResultDropdownFlowRole: (state) => state.resultDropdownFlowRole,
    getResultDropdownPermission: (state) => state.resultDropdownPermission,
    getResultDropdownPermissionEmployeesHadAsync: (state) =>
      state.resultDropdownPermissionEmployeesHadAsync,
    getResultDropdownPermissionEmployeesNotHadAsync: (state) =>
      state.resultDropdownPermissionEmployeesNotHadAsync,
    getResultDropdownWorkOvertime: (state) => state.resultDropdownWorkOvertime,
    getResultDropdownWorkType: (state) => state.resultDropdownWorkType,
    getResultDropdownWorkOvertimeMoneyType: (state) =>
      state.resultDropdownWorkOvertimeMoneyType,
    getResultDropdownClockWorkOvertimePayMethod: (state) =>
      state.resultDropdownClockWorkOvertimePayMethod,
  },
});
