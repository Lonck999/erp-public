import { defineStore } from "pinia";
import { apiWorkflow } from "@/api";

export const useStoreWorkflow = defineStore("useStoreWorkflow", {
  state: () => {
    return {
      workflowParam: {
        companyId: null,
        isPage: false,
        currentPage: 1,
        pageSize: 10,
        orderBy: "",
        isDesc: false,
      },
      postWorkflowParam: {
        companyId: null,
        workflowType: ""
      },
      resultWorkflow: { infos: null, status: false },
      resultErrorMessage: ""
    };
  },
  actions: {
    async actionGetWorkflowAsync(type) {
      // 2024/07/04以前打的api不帶key(Type)，避免影響到舊頁面
      // 新版可帶Type: A:出勤 B:租借 null:全部 不傳key:出勤
      // function要帶什麼參數看下面
      switch (type) {
        case 'A':
          this.workflowParam.type = 'A';
          break
        case 'B':
          this.workflowParam.type = 'B';
          break
        case 'all':
          this.workflowParam.type = null;
          break
        default:
          delete this.workflowParam.Type;
          break
      }
      await apiWorkflow.apiGetWorkflowAsync(this.workflowParam).then((res) => {
        this.resultWorkflow.infos = res.data.infos;
        this.resultWorkflow.status = res.data.status;
        this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
        
      });
    },
    async actionPutWorkflowAsync(param) {      
      const res = await apiWorkflow.apiPutWorkflowAsync(param);
      this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
    },
    async actionPostWorkflowAsync() {
      await apiWorkflow.apiPostWorkflowAsync(this.postWorkflowParam).then((res) => {
        this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
        
      });
    },
  },
  getters: {},
});
