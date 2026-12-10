import { defineStore } from "pinia";
import { apiLeave } from "@/api";

export const useStoreLeave = defineStore("useStoreLeave", {
  state: () => {
    return {
      getLeaveParam: {
        companyLeaveId: null,
        leaveType: "",
        searchDateStart: "",
        searchDateEnd: "",
        isComfirm: null,
        isApprove: null,
        isPage: true,
        currentPage: 1,
        pageSize: 10,
        orderBy: "",
        isDesc: "",
      },
      getApplyLeaveHourParam: {
        companyLeaveHistoryId: "",
        leaveStartDate: "",
        leaveEndDate: "",
      },
      postLeaveParam: {
        leaveStartDate: "",
        leaveEndDate: "",
        leaveRemark: "",
        agentEmployeeId: null,
        leaveFilePath: null,
        companyLeaveHistoryId: null,
        fileExtension: null,
      },
      deleteLeaveParam: {
        leaveId: null,
      },
      getLeaveAgentParam: {
        startTime: "",
        endTime: "",
      },
      resultLeave: {
        infos: null,
        totalCount: null,
      },
      resultApplyLeaveHour: {
        errorMessage: null,
        info: null,
      },
      resultLeaveAgent: {
        infos: null,
      },
      resultErrorMessage: "",
    };
  },
  actions: {
    async actionGetLeaveAsync() {
      await apiLeave.apiGetLeaveAsync(this.getLeaveParam).then((res) => {
        this.resultLeave.infos = res.data.infos;
        this.resultLeave.totalCount = res.data.totalCount;
      });
    },
    async actionGetApplyLeaveHourAsync() {
      await apiLeave
        .apiGetApplyLeaveHourAsync(this.getApplyLeaveHourParam)
        .then((res) => {
          this.resultApplyLeaveHour.status = res.data.status;
          this.resultApplyLeaveHour.errorMessage = res.data.errorMessage;
          this.resultApplyLeaveHour.info = res.data.info;
        });
    },
    async actionGetLeaveAgentAsync() {
      await apiLeave
        .apiGetLeaveAgentAsync(this.getLeaveAgentParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
          ? res.data.errorMessage
          : res.data.errorMessage ?? "系統錯誤";
          this.resultLeaveAgent.infos = res.data.infos;
        });
    },
    async actionPostLeaveAsync() {
      await apiLeave.apiPostLeaveAsync(this.postLeaveParam).then((res) => {
        this.resultErrorMessage = res.data.status
          ? res.data.errorMessage
          : res.data.errorMessage ?? "系統錯誤";
      });
    },
    async actionDeleteLeaveAsync() {
      await apiLeave.apiDeleteLeaveAsync(this.deleteLeaveParam).then((res) => {
        this.resultErrorMessage = res.data.status
          ? res.data.errorMessage
          : res.data.errorMessage ?? "系統錯誤";
      });
    },
  },
});
