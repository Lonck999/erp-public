import { defineStore } from "pinia";
import { apiFlowRole } from "@/api";
import { boolean } from "yup";

export const useStoreFlowRole = defineStore("useStoreFlowRole", {
  state: () => {
    return {
      flowRoleParam: {
        flowRoleId: null,
        isPage: false,
        currentPage: 1,
        pageSize: 10,
        orderBy: "sort",
        isDesc: false,
      },
      resultFlowRole: {
        info: null,
        infos: [],
        status: false,
      },
      resultFlowRoleDataBox: {
        companyId: null,
        flowRoles: [
          {
            flowRoleId: null,
            flowRoleName: "",
            isSupervisor: boolean,
            sort: null,
          },
        ],
      },
      putFlowRoleDataBox: {
        companyId: null,
        flowRoles: [
          {
            flowRoleId: null,
            flowRoleName: "",
            isSupervisor: true,
            sort: null,
          },
        ],
      },
      resultErrorMessage: "",
    };
  },
  actions: {
    async actionGetFlowRoleAsync() {
      await apiFlowRole.apiGetFlowRoleAsync(this.flowRoleParam).then((res) => {
        this.resultFlowRole.info = res.data.info;
        this.resultFlowRole.infos = res.data.infos;
        this.resultFlowRole.status = res.data.status;
        this.resultFlowRoleDataBox.flowRoles = res.data.infos;
        this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
      });
    },
    //送資料用
    async actionPutFlowRoleAsync() {
      await apiFlowRole
        .apiPutFlowRoleAsync(this.putFlowRoleDataBox)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
          
        });
    },
    // 編輯資料初始化
    async actionEditInitAsync() {
      await this.actionGetFlowRoleAsync();
      this.putFlowRoleDataBox.flowRoles = this.resultFlowRoleDataBox.flowRoles;
    },
  },
  getters: {
    getResultFlowRole: (state) => state.resultFlowRole,
    getResultFlowDataBox: (state) => state.resultFlowRoleDataBox,
    getPutFlowDataDataBox: (state) => state.putFlowRoleDataBox,
  },
});
