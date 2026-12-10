import { defineStore } from "pinia";
import { apiDealerShipment } from "@/api";

export const useStoreDealerShipment = defineStore("useStoreDealerShipment", {
  state: () => {
    return {
      postDealerShipmentParam: {
        dealerShipmentDate: "",
        salesman: "",
        warrantyStart: "",
        warrantyEnd: "",
        salesmanPhone: "",
        companyProductTypeId: null,
        dealerId: null,
        companyProductSeqs: [],
        customer: "",
      },
      getDealerShipmentParam: {
        SearchKeyword: "",
        CompanyId: null,
        IsPage: true,
        CurrentPage: 1,
        PageSize: 10,
        OrderBy: "",
        IsDesc: false,
      },
      putDealerShipmentParam: {
        dealerShipmentId: null,
        dealerShipmentDate: "",
        salesman: "",
        warrantyStart: "",
        warrantyEnd: "",
        salesmanPhone: "",
        companyProductTypeId: null,
        dealerId: null,
        companyProductSeqs: [],
        customer: "",
      },
      getSingleDealerShipmentParam: {
        dealerShipmentId: null,
      },
      deleteSingleDealerShipmentParam: {
        dealerShipmentId: null,
      },
      resultDealerShipmentData: [],
      resultSingleDealerShipmentData: [],
      resultErrorMessage: "",
    };
  },
  actions: {
    async actionPostDealerShipmentAsync() {
      await apiDealerShipment
        .apiPostDealerShipment(this.postDealerShipmentParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetDealerShipmentAsync() {
      await apiDealerShipment
        .apiGetDealerShipment(this.getDealerShipmentParam)
        .then((res) => {
          this.resultDealerShipmentData = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionPutDealerShipmentAsync() {
      await apiDealerShipment
        .apiPutDealerShipment(this.putDealerShipmentParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetSingleDealerShipmentAsync() {
      await apiDealerShipment
        .apiGetSingleDealerShipment(this.getSingleDealerShipmentParam)
        .then((res) => {
          this.resultSingleDealerShipmentData = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionDeleteDealerShipmentAsync() {
      await apiDealerShipment
        .apiDeleteDealerShipment(this.deleteSingleDealerShipmentParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
  },
});
