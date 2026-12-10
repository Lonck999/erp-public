import { defineStore } from "pinia";
import { apiDealerWorkflow } from "@/api";

export const useStoreDealerWorkflow = defineStore("useStoreDealerWorkflow", {
  state: () => {
    return {
      getDealerWorkflowParam: {
        DealerWorkflowType: "",
        ReviewResult: "",
        CompanyId: null,
        SearchKeyword: "",
        IsPage: true,
        CurrentPage: 1,
        PageSize: 10,
        OrderBy: "applyDate",
        IsDesc: true,
      },
      postDealerWorkflowParam: {
        applyId: null,
        reviewResult: "",
        reviewRemark: "",
      },
      getDealerCrossregionBookingApplyParam: {
        DealerCrossregionBookingApplyId: null,
      },
      getDealerSupportApplyParam: {
        DealerSupportApplyId: null,
      },
      getDealerPlaceApplyParam: {
        DealerPlaceApplyId: null,
      },
      resultDealerWorkflowData: [],
      resultDealerCrossregionBookingApplyData: [],
      resultDealerSupportApplyData: [],
      resultDealerPlaceApplyData: [],
      resultErrorMessage: "",
    };
  },
  actions: {
    async actionGetDealerWorkflowAsync() {
      await apiDealerWorkflow
        .apiGetDealerWorkflow(this.getDealerWorkflowParam)
        .then((res) => {
          this.resultDealerWorkflowData = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionPostReviewDealerCrossregionBookingApplyAsync() {
      await apiDealerWorkflow
        .apiPostReviewDealerCrossregionBookingApply(
          this.postDealerWorkflowParam
        )
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionPostReviewDealerSupportApplyAsync() {
      await apiDealerWorkflow
        .apiPostReviewDealerSupportApply(this.postDealerWorkflowParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionPostReviewDealerPlaceApplyAsync() {
      await apiDealerWorkflow
        .apiPostReviewDealerPlaceApply(this.postDealerWorkflowParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetDealerWorkflowAsync() {
      await apiDealerWorkflow
        .apiGetDealerWorkflow(this.getDealerWorkflowParam)
        .then((res) => {
          this.resultDealerWorkflowData = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetDealerCrossregionBookingApplyAsync() {
      await apiDealerWorkflow
        .apiGetDealerCrossregionBookingApply(
          this.getDealerCrossregionBookingApplyParam
        )
        .then((res) => {
          this.resultDealerCrossregionBookingApplyData = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetDealerSupportApplyAsync() {
      await apiDealerWorkflow
        .apiGetDealerSupportApply(this.getDealerSupportApplyParam)
        .then((res) => {
          this.resultDealerSupportApplyData = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetDealerPlaceApplyAsync() {
      await apiDealerWorkflow
        .apiGetDealerPlaceApply(this.getDealerPlaceApplyParam)
        .then((res) => {
          this.resultDealerPlaceApplyData = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
  },
});
