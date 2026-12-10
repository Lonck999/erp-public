import { defineStore } from "pinia";
import { apiEmployeeLeave } from "@/api";

export const useStoreEmployeeLeave = defineStore("useStoreEmployeeLeave", {
  state: () => {
    return {
      getEmployeeLeaveParam: {
        employeeId: null,
        leaveType: "",
        companyLeaveId: null,
        employeeLeaveId: null,
        leaveYear: "",
        searchStartDate: "",
        searchEndDate: "",
        isPage: false,
        currentPage: 1,
        pageSize: 10,
        orderBy: "leaveStartDate",
        isDesc: true,
      },
      getLeaveApplyRangesListParam: {
        employeeId: null,
        searchStartDate: "",
        searchEndDate: "",
        isPage: true,
        currentPage: 1,
        pageSize: 10,
        orderBy: "effectStartDate",
        isDesc: true,
      },
      employeeLeaveData: {
        employeeId: 0,
        companyLeaveHistoryId: null,
        eventDate: null,
        leaveStartDate: null,
        leaveEndDate: null,
        leaveHour: 0,
        remark: "",
        companyOptionDetailsId: null,
        // employeeLeaveId: 0
      },
      postLeaveApplyRangesData: {
        employeeId: 0,
        companyLeaveHistoryId: 0,
        applyStartDate: "", // YYYY-MM-DD HH:mm
        applyEndDate: "", // YYYY-MM-DD HH:mm
      },
      resultEmployeeLeave:{},
      resultLeaveApplyRangesList:{},
      resultErrorMessage: "",
      resultData: "",
    };
  },
  actions: {
    async actionGetEmployeeLeaveAsync() {
      await apiEmployeeLeave
        .apiGetEmployeeLeaveAsync(this.getEmployeeLeaveParam)
        .then((res) => {
          this.resultEmployeeLeave = res.data.infos
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
        });
    },
    async actionPostEmployeeLeaveAsync() {
      await apiEmployeeLeave
        .apiPostEmployeeLeaveAsync(this.employeeLeaveData)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
        
        });
    },
    async actionPutEmployeeLeaveAsync() {
      await apiEmployeeLeave
        .apiPutEmployeeLeaveAsync(this.employeeLeaveData)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
        
        });
    },

    // 補申請請假新增
    async actionPostLeaveAsync(param = this.postLeaveApplyRangesData) {
      await apiEmployeeLeave
        .apiPostLeaveApplyRangesAsync(param)
        .then((res) => {
          this.resultData = res.data;
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
        
        });
    },
    // 補申請請假紀錄列表
    async actionGetLeaveApplyRangesListAsync() {
      await apiEmployeeLeave
        .apiGetLeaveApplyRangesListAsync(this.getLeaveApplyRangesListParam)
        .then((res) => {
          this.resultLeaveApplyRangesList = res.data;
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
        });
    },
    // 刪除補申請請假單
    async actionDelLeaveApplyRangesAsync(id) {
      await apiEmployeeLeave
      .apiDelLeaveApplyRangesAsync(id)
      .then((res) => {
        this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
      });
    }
  },
});
