import { defineStore } from "pinia";
import { apiCompanyOptionDetail } from "@/api";

export const useStoreCompanyOption = defineStore("useStoreCompanyOption", {
  state: () => {
    return {
      getCompanyOptionParam: {
        companyId: null,
        systemOptionId: null,
        keyword: "",
        isPage: false,
        currentPage: 1,
        pageSize: 10,
        orderBy: "",
        isDesc: false,
      },
      resultDataBox: {
        infos: [],
      },
      postCompanyOptionDataBox: {
        companyOptionDetails: [
          {
            optionText: "",
            sort: 1,
            optionValue: null,
          },
        ],
        companyId: "",
        systemOptionId: null,
      },
      putCompanyOptionDataBox: {
        companyOptionDetailId: 0,
        companyId: 0,
        systemOptionId: 0,
        optionText: "",
        sort: 0,
        optionValue: 0,
      },
      delCompanyOptionDataBox: {
        companyOptionDetailId: null,
      },
      resultErrorMessage: "",
    };
  },
  actions: {
    async actionGetCompanyOptionAsync() {
      await apiCompanyOptionDetail
        .apiGetCompanyOptionDetailAsync(this.getCompanyOptionParam)
        .then((res) => {
          this.resultDataBox.infos = res.data.infos;
          
        });
    },
    async actionPostCompanyOptionAsync() {
      await apiCompanyOptionDetail
        .apiPostCompanyOptionDetailAsync(this.postCompanyOptionDataBox)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
          
        });
    },
    async actionDelCompanyOptionAsync() {
      await apiCompanyOptionDetail.apiDelCompanyOptionDetailAsync(this.delCompanyOptionDataBox).then((res) => {
        this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
      });
    },
    async actionPutCompanyOptionAsync() {
      await apiCompanyOptionDetail
        .apiPutCompanyOptionDetailAsync(this.putCompanyOptionDataBox)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
          
        });
    },
  },
});
