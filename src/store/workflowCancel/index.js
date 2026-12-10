import { defineStore } from "pinia";
import { apiWorkflowCancel } from "@/api";

export const useStoreWorkflowCancel = defineStore("useStoreWorkflowCancel", {
  state: () => {
    return {
      postWorkflowCancelParam: {
        workflowItemId: null,
        remark: "",
        workflowType: "",
        itemId: null,
      },
      resultErrorMessage: ""
    };
  },
  actions: {
    async actionPostWorkflowCancelAsync() {
      await apiWorkflowCancel.postWorkflowCancelAsync(this.postWorkflowCancelParam).then((res) => {
        this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
      });
    },
  }
});
