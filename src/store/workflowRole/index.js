import { defineStore } from "pinia";
import { apiWorkflowRole } from "@/api";

export const useStoreWorkflowRole = defineStore("useStoreWorkflowRole", {
  state: () => {
    return {
      getWorkflowRoleParam: {
        companyId: null,
        workflowId: null,
        isPage: true,
        currentPage: 1,
        pageSize: 10,
        orderBy: "",
        isDesc: false,
      },
      resultWorkflowRole: {
        infos: null,
        totalCount: null,
      },
      putWorkflowRoleParam: {
        companyId: null,
        workflowId: null,
        flowRoleItems: [
          {
            item1: null, //FlowRoleId
            item2: null, // 排序
            item3: "", // 件條
            item4: null, //條件數量
          },
        ],
      },
      resultErrorMessage: ""
    };
  },
  actions: {
    async actionGetWorkflowRoleAsync() {
      await apiWorkflowRole
        .apiGetWorkflowRoleAsync(this.getWorkflowRoleParam)
        .then((res) => {
          this.resultWorkflowRole.infos = res.data.infos;
          this.resultWorkflowRole.totalCount = res.data.totalCount;
          this.putWorkflowRoleParam.flowRoleItems = [];
          res.data.infos.forEach((e) => {
            this.putWorkflowRoleParam.flowRoleItems.push({
              item1: e.flowRoleId,
              item2: e.sort,
              item3: e.condition,
              item4: e.conditionQuantity,
            });
          });
          
        });
    },
    actionAddWorkflowRole() {
      this.putWorkflowRoleParam.flowRoleItems.push({
        item1: null,
        item2: this.putWorkflowRoleParam.flowRoleItems.length + 1,
        item3: null,
        item4: null,
      });
    },
    actionChangeWorkflowRole(item) {
      this.putWorkflowRoleParam.flowRoleItems = [];
      this.resultWorkflowRole.infos.forEach((e, i) => {
        this.putWorkflowRoleParam.flowRoleItems.push({
          item1: e.flowRoleId,
          item2: i + 1,
          item3: e.condition,
          item4: e.conditionQuantity,
        });
      });
    },
    async actionPutWorkflowRoleAsync() {
      await apiWorkflowRole
        .apiPutWorkflowRoleAsync(this.putWorkflowRoleParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
          
        });
    },
  },
  getters: {
    getResultWorkflowRole: (state) => state.resultWorkflowRole,
  },
});
