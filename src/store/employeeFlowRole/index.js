import { defineStore } from "pinia";
import { apiEmployeeFlowRole } from "@/api";

export const useStoreEmployeeFlowRole = defineStore(
  "useStoreEmployeeFlowRole",
  {
    state: () => {
      return {
        employeeFlowRoleParam: {
          employeeId: null,
        },
        resultEmployeeFlowRole: { infos: null, status: false },
      };
    },
    actions: {
      async actionGetEmployeeFlowRoleAsync() {
        await apiEmployeeFlowRole
          .apiGetEmployeeFlowRoleAsync(this.employeeFlowRoleParam)
          .then((res) => {
            this.resultEmployeeFlowRole.infos = res.data.infos;
            this.resultEmployeeFlowRole.status = res.data.status;
            
          });
      },
    },
    getters: {
      getResultEmployeeFlowRole: (state) => state.resultEmployeeFlowRole,
    },
  }
);
