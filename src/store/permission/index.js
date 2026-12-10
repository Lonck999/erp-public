import { defineStore } from "pinia";
import { apiPermission } from "@/api";

export const useStorePermission = defineStore("useStorePermission", {
  state: () => ({
    permissionParam: {
      keyword: "",
      companyId: null,
      permissionId: "",
      isPage: false,
      currentPage: 1,
      pageSize: 10,
      orderBy: "",
      isDesc: false,
    },
    resultPermission: { infos: null, status: false },
    param_currentEmployee: {
      companyId: null,
      currentPage: 1,
      departmentId: null,
      isDesc: false,
      isPage: false,
      keyword: "",
      orderBy: "",
      pageSize: null,
      permissionId: null,
    },
  }),
  actions: {
    async actionGetPermissionAsync(changeCompanyId) {
      if (changeCompanyId !== "")
        this.permissionParam.companyId = changeCompanyId;
      await apiPermission
        .apiGetPermissionAsync(this.permissionParam)
        .then((res) => {
          this.resultPermission.infos = res.data.infos;
          this.resultPermission.status = res.data.status;               
        });
    },
  },
  getters: {
    getResultPermission: (state) => state.resultPermission,
  },
});
