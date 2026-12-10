import { defineStore } from "pinia";
import { apiCompanyLeave } from "@/api";

export const useStoreCompanyLeave = defineStore("useStoreCompanyLeave", {
  state: () => {
    return {
      getCompanyLeaveParam: {
        companyId: null,
        leaveType: null,
        companyLeaveId: null,
        leaveSalaryMethod: null,
        searchDate: "",
        isPage: true,
        currentPage: 1,
        pageSize: 10,
        orderBy: "",
        isDesc: false,
      },
      getCompanyLeaveDropdownParam: {
        companyId: null,
        leaveType: null,
        companyLeaveId: null,
        leaveSalaryMethod: null,
        searchDate: "",
        isPage: false,
        currentPage: 1,
        pageSize: 10,
        orderBy: "",
        isDesc: false,
      },
      getCompanyLeaveHistoryParam: {
        companyLeaveId: "",
        companyLeaveHistoryId: "",
        isPage: false,
        currentPage: 1,
        pageSize: 10,
        orderBy: "createDate",
        isDesc: true,
      },
      deleteCompanyLeaveParam: null,
      deleteCompanyLeaveHistoryParam: null,
      resultCompanyLeave: {
        infos: {},
        totalCount: null,        
      },
      resultCompanyLeaveDropdown: {
        infos: {},
        totalCount: null,        
      },
      resultCompanyLeaveHistory: {
        info: null,
        infos: null,
        current: null,
      },
      companyLeaveData: {
        companyLeaveId: null,
        companyId: null,
        leaveName: "",
        effectDate: "",
        leaveSalaryMethod: "01",
        leaveHourLimit: "01",
        annualInstitution: "",
        finishDay: null,
        giveLeaveHour: null,
        giveLeaveHourOfYear: null,
        leaveApplyUse: "",
        mergeLeave: "",
        mergeLeaveHour: null,
        cycleLimit: "",
        cycleLimitHour: null,
        applyBefore: false,
        applyBeforeDay: null,
        applyCurrent: false,
        applyAfter: false,
        applyAfterDay: null,
        leaveHourUnit: 0,
        dockPerSalary: null,
        dockPerHour: null,
        dockAmount: null,
        displayOfRemainingDays: null,
        leaveNotice: "",
      },
      resultErrorMessage: ""
    };
  },
  actions: {
    async actionGetCompanyLeaveAsync() {      
      await apiCompanyLeave
        .apiGetCompanyLeaveAsync(this.getCompanyLeaveParam)
        .then((res) => {
          this.resultCompanyLeave.infos = res.data.infos;
          this.resultCompanyLeave.totalCount = res.data.totalCount;
        });
    },
    async actionGetCompanyLeaveDropdownAsync() {
      await apiCompanyLeave
        .apiGetCompanyLeaveAsync(this.getCompanyLeaveDropdownParam)
        .then((res) => {
          this.resultCompanyLeaveDropdown.infos = res.data.infos;
          this.resultCompanyLeaveDropdown.totalCount = res.data.totalCount;
        });
    },
    async actionGetCompanyLeaveHistoryAsync() {
      await apiCompanyLeave
        .apiGetCompanyLeaveHistoryAsync(this.getCompanyLeaveHistoryParam)
        .then((res) => {
          this.resultCompanyLeaveHistory.current = res.data.infos.filter(
            (item) => item.isCurrent
          );
          this.resultCompanyLeaveHistory.infos = res.data.infos;
          this.resultCompanyLeaveHistory.info = res.data.info;
          
        });
    },
    async actionPostCompanyLeaveAsync() {
      await apiCompanyLeave
        .apiPostCompanyLeaveAsync(this.companyLeaveData)
        .then((res) => {
          this.resultErrorMessage = res.data.errorMessage
          
        });
    },
    async actionPutCompanyLeaveAsync() {
      await apiCompanyLeave
        .apiPutCompanyLeaveAsync(this.companyLeaveData)
        .then((res) => {
          this.resultErrorMessage = res.data.errorMessage
          
        });
    },
    async actionDeleteCompanyLeaveAsync() {
      await apiCompanyLeave
        .apiDeleteCompanyLeaveAsync(this.deleteCompanyLeaveParam)
        .then((res) => {
          this.resultErrorMessage = res.data.errorMessage
          
        });
    },
    async actionDeleteCompanyLeaveHistoryAsync() {
      await apiCompanyLeave
        .apiDeleteCompanyLeaveHistoryAsync(this.deleteCompanyLeaveHistoryParam)
        .then((res) => {
          this.resultErrorMessage = res.data.errorMessage
          
        });
    },
  },
  getters: {},
});
