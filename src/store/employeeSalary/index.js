import { defineStore } from "pinia";
import { apiEmployeeSalary } from "@/api";

export const useStoreEmployeeSalary = defineStore("useStoreEmployeeSalary", {
  state: () => {
    return {
      employeeSalarySetParam: {
        employeeId: null,
        companyId: null,
        salary: null,
        mealAllowance: null,
        jobAllowance: null,
        participationBonus: null,
        salaryType: "01",
        salarySetDate: "",
        insuranceState: false,
        insuranceIdentity: "",
        isDisabledPerson: false,
        healthInsuranceIdentity: "",
        occupationalAccidentFee: null,
        // reductionAmount : 0,
        laborInsuranceReductionAmount: 0,
        healthInsuranceReductionAmount: 0,
        companyLaborPension: null,
        laborPensionContributionRates: null,
        monthlyContributionWages: null,
        dependents: null,
        healthInsuranceRate: null,
        laborInsuranceRate: null,
        laborInsuranceDate: 30,
        employeeDependents: [{}, {}, {}, {}, {}, {}, {}, {}, {}, {}],
        identity: null,
        laborPensionContributionRates: null,
        monthlyContributionWages: null,
        companyLaborPension: null,
        healthInsuranceBurden: null, // 假欄位
        laborInsuranceBurden: null, // 假欄位
      },
      getEmployeeSalarySetListParam: {
        startDate: "",
        endDate: "",
        employeeId: null,
        companyId: null,
        permissionId: null,
        isPage: false,
        currentPage: 1,
        pageSize: 10,
        orderBy: "salarySetDate",
        isDesc: true,
      },
      getEmployeeSalarySetParam: {
        employeeId: null,
        companyId: null,
        employeeSalarySetId: null,
      },
      deleteEmployeeSalarySetParam: {
        employeeSalarySetId: null,
        employeeId: null,
        companyId: null,
      },
      getHealthInsuranceBurdenParam: {
        searchDate: "",
        healthInsuranceSalary: null,
      },
      getLaborInsuranceBurdenParam: {
        searchDate: "",
        laborInsuranceSalary: null,
        isMonthlySalary: false,
        isHomeCountry: false,
        insuceDays: null,
      },
      //===================↓↓=====================//
      getEmployeeSalaryCalculateParam: {
        employeeId: null,
        companyId: null,
        endDate: "",
        isCalculateSeverancePay: null,
        isResign: true,
      },
      postEmployeeSalaryParam: {
        employeeDatas: [],
        endTime: "",
        isCalculateSeverancePay: true,
      },
      getEmployeeSalaryListParam: {
        employeeId: null,
        companyId: null,
        departmentId: null,
        salaryYear: "",
        salaryMonth: "",
        permissionId: null,
        keyword: "",
        isPage: false,
        currentPage: 1,
        pageSize: 10,
        orderBy: "",
        isDesc: false,
      },
      putEmployeeSalarySendPDFParam: {
        employeeSalaryIds: [],
      },
      getEmployeeSalaryPDFParam: {
        employeeSalaryIds: null,
      },
      putEmployeeSalaryParam: {
        companyId: null,
        employeeSalaryUpdateDatas: [],
      },
      getEmployeeSalaryCalculateByMonthParam: {
        employeeId: null,
        companyId: null,
        salaryYear: "",
        salaryMonth: "",
      },
      putEndDateByEmployeeSalaryParam: {
        employeeSalaryIds: [],
        endDate: "",
      },
      getDownloadCompanyEmployeeSalaryPDFParam: {
        salaryYear: null,
        salaryMonth: null,
        companyId: null,
      },
      selectValue: [null],
      listEmployeeParam: null,
      listEmployeeSalaryParam: null,
      departmentSelectData: null,
      //===================↑↑=====================//

      resultEmployeeSalarySetList: { info: [], infos: [] },
      resultEmployeeSalarySet: { info: [], infos: [] },
      resultErrorMessage: "",
      resultHealthInsuranceBurden: { info: [], infos: [] },
      resultLaborInsuranceBurden: { info: [], infos: [] },

      //===================↓↓=====================//
      resultEmployeeSalaryCalculateList: { info: [], infos: [] },
      resultEmployeeSalaryCalculateByMonthList: { info: [], infos: [] },
      resultEmployeeSalaryList: { info: [], infos: [] },
      resultEmployeeSalarySendPDF: { info: [], infos: [] },
      resultEmployeeSalaryPDF: { info: [], infos: [] },
      resultEmployeeSalaryReport: "",
      resultDownloadCompanyEmployeeSalaryPDF: {},
      //===================↑↑=====================//
    };
  },
  actions: {
    async actionPostEmployeeSalarySetAsync() {
      await apiEmployeeSalary
        .apiPostEmployeeSalarySetAsync(this.employeeSalarySetParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetEmployeeSalarySetListAsync() {
      await apiEmployeeSalary
        .apiGetEmployeeSalarySetListAsync(this.getEmployeeSalarySetListParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
          this.resultEmployeeSalaryList.infos = res.data.infos;
        });
    },
    async actionGetEmployeeSalarySetAsync() {
      await apiEmployeeSalary
        .apiGetEmployeeSalarySetAsync(this.getEmployeeSalarySetParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
          this.resultEmployeeSalarySet.info = res.data.info;
        });
    },
    async actionPutEmployeeSalarySetAsync() {
      await apiEmployeeSalary
        .apiPutEmployeeSalarySetAsync(this.employeeSalarySetParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionDeleteEmployeeSalarySetAsync() {
      await apiEmployeeSalary
        .apiDeleteEmployeeSalarySetAsync(this.deleteEmployeeSalarySetParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetHealthInsuranceBurdenAsync() {
      await apiEmployeeSalary
        .apiGetHealthInsuranceBurdenAsync(this.getHealthInsuranceBurdenParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
          this.resultHealthInsuranceBurden.info = res.data.info;
        });
    },
    async actionGetLaborInsuranceBurdenAsync() {
      await apiEmployeeSalary
        .apiGetLaborInsuranceBurdenAsync(this.getLaborInsuranceBurdenParam)
        .then((res) => {
          // this.resultErrorMessage = res.data.status
          //   ? res.data.errorMessage
          //   : res.data.errorMessage ?? "系統錯誤";
          this.resultLaborInsuranceBurden.info = res.data.info;
        });
    },
    //===================↓↓=====================//
    async actionGetEmployeeSalaryCalculateAsync() {
      await apiEmployeeSalary
        .apiGetEmployeeSalaryCalculateAsync(
          this.getEmployeeSalaryCalculateParam,
        )
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
          this.resultEmployeeSalaryCalculateList.info = res.data.info;
          this.resultEmployeeSalaryCalculateList.infos = res.data.infos;
        });
    },
    async actionPostEmployeeSalaryAsync() {
      await apiEmployeeSalary
        .apiPostEmployeeSalaryAsync(this.postEmployeeSalaryParam)
        .then((res) => {
          this.putEndDateByEmployeeSalaryParam.endDate =
            this.postEmployeeSalaryParam.endTime;
          this.putEndDateByEmployeeSalaryParam.employeeSalaryIds =
            res.data.infos;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetEmployeeSalaryListAsync() {
      await apiEmployeeSalary
        .apiGetEmployeeSalaryListAsync(this.getEmployeeSalaryListParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
          this.resultEmployeeSalaryList.info = res.data.info;
          this.resultEmployeeSalaryList.infos = res.data.infos;
        });
    },
    async actionPutEmployeeSalarySendPDFAsync() {
      await apiEmployeeSalary
        .apiPutEmployeeSalarySendPDFAsync(this.putEmployeeSalarySendPDFParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
          this.resultEmployeeSalarySendPDF.info = res.data.info;
          this.resultEmployeeSalarySendPDF.infos = res.data.infos;
        });
    },
    async actionGetEmployeeSalaryPDFAsync() {
      await apiEmployeeSalary
        .apiGetEmployeeSalaryPDFAsync(this.getEmployeeSalaryPDFParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
          this.resultEmployeeSalaryPDF.info = res.data.info;
          this.resultEmployeeSalaryPDF.infos = res.data.infos;
        });
    },
    async actionPutEmployeeSalaryAsync() {
      await apiEmployeeSalary
        .apiPutEmployeeSalaryAsync(this.putEmployeeSalaryParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetEmployeeSalaryCalculateByMonthAsync() {
      await apiEmployeeSalary
        .apiGetEmployeeSalaryCalculateByMonthAsync(
          this.getEmployeeSalaryCalculateByMonthParam,
        )
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
          this.resultEmployeeSalaryCalculateByMonthList.info = res.data.info;
          this.resultEmployeeSalaryCalculateByMonthList.infos = res.data.infos;
        });
    },
    async actionGetEmployeeSalaryReportAsync() {
      await apiEmployeeSalary
        .apiGetEmployeeSalaryReportAsync(this.getEmployeeSalarySetListParam)
        .then((res) => {
          this.resultEmployeeSalaryReport = res.data;
        });
    },
    async actionPutEndDateByEmployeeSalaryAsync() {
      await apiEmployeeSalary
        .apiPutEndDateByEmployeeSalaryAsync(
          this.putEndDateByEmployeeSalaryParam,
        )
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetDownloadCompanyEmployeeSalaryPDFAsync() {
      await apiEmployeeSalary
        .apiGetDownloadCompanyEmployeeSalaryPDFnAsync(
          this.getDownloadCompanyEmployeeSalaryPDFParam,
        )
        .then((res) => {
          this.resultDownloadCompanyEmployeeSalaryPDF.info = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    //===================↑↑=====================//
  },
  getters: {
    totalSalary: (state) =>
      (isNaN(parseInt(state.employeeSalarySetParam.salary))
        ? 0
        : parseInt(state.employeeSalarySetParam.salary)) +
      (isNaN(parseInt(state.employeeSalarySetParam.mealAllowance))
        ? 0
        : parseInt(state.employeeSalarySetParam.mealAllowance)) +
      (isNaN(parseInt(state.employeeSalarySetParam.jobAllowance))
        ? 0
        : parseInt(state.employeeSalarySetParam.jobAllowance)) +
      (isNaN(parseInt(state.employeeSalarySetParam.participationBonus))
        ? 0
        : parseInt(state.employeeSalarySetParam.participationBonus)),
  },
});
