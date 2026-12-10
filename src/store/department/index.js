import { defineStore } from "pinia";
import { apiDepartment } from "@/api";

export const useStoreDepartment = defineStore("useStoreDepartment", {
  state: () => {
    return {
      getDepartmentParam: {
        companyId: null,
        isPage: false,
        currentPage: 1,
        pageSize: 15,
        orderBy: "departmentParentId",
        isDesc: false,
      },
      putDepartmentParam: {
        companyId: null,
        departmentId: null,
        departmentName: "",
      },
      postDepartmentParam: {
        companyId: null,
        departmentParentId: null,
        departmentName: "",
      },
      deleteDepartmentParam: {
        companyId: null,
        departmentId: null,
      },
      resultDepartment: {
        infos: null,
      },
      resultErrorMessage: "",
      resultPostErrorMessage: "",
      successMessage: "",
    };
  },
  actions: {
    async actionGetSearchDepartmentAsync() {
      await apiDepartment
        .apiGetDepartmentAsync(this.getDepartmentParam)
        .then((res) => {
          this.resultDepartment.infos = res.data.infos;
          
        });
    },
    async actionPutSearchDepartmentAsync() {
      await apiDepartment
        .apiPutDepartmentAsync(this.putDepartmentParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
          
        });
    },
    async actionPostSearchDepartmentAsync() {
      await apiDepartment
        .apiPostDepartmentAsync(this.postDepartmentParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
          
        });
    },
    async actionDeleteSearchDepartmentAsync() {
      await apiDepartment
        .apiDeleteDepartmentAsync(this.deleteDepartmentParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
          
        });
    },
  },
  getters: {},
});
