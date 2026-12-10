import { defineStore } from "pinia";
import { apiDealer } from "@/api";

export const useStoreDealer = defineStore("useStoreDealer", {
  state: () => {
    return {
      postDealerParam: {
        guiNumber: "",
        dealerName: "",
        dealerHead: "",
        dealerTitle: "",
        dealerPhone: "",
        dealerCityId: null,
        dealerTownId: null,
        dealerAddress: "",
        dealerEmail: "",
        dealerAccount: "",
        dealerPin: "",
        cities: [], // 放數字
      },
      getDealerParam: {
        SearchKeyword: "",
        IsPage: true,
        CurrentPage: 1,
        PageSize: 10,
        OrderBy: "",
        IsDesc: false,
      },
      putDealerParam: {
        dealerId: null,
        dealerHead: "",
        dealerTitle: "",
        dealerPhone: "",
        dealerCityId: null,
        dealerTownId: null,
        dealerAddress: "",
        dealerEmail: "",
        cities: [], // 放數字
        newPin: "",
        guiNumber: "",
        dealerName: "",
        dealerAccount: "",
      },
      getSingleDealerParam: {
        dealerId : null,
      },
      deleteDealerParam: {
        dealerId : null,
      },
      resultDealerData: [],
      resultSingleDealerData: {},
      resultErrorMessage: "",
    };
  },
  actions: {
    async actionPostDealerAsync() {
      await apiDealer
        .apiPostDealer(this.postDealerParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
        });
    },
    async actionGetDealerAsync() {
      await apiDealer
        .apiGetDealer(this.getDealerParam)
        .then((res) => {
          this.resultDealerData = res.data
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
        });
    },
    async actionPutDealerAsync() {
      await apiDealer
        .apiPutDealer(this.putDealerParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
        });
    },
    async actionGetSingleDealerAsync() {
      await apiDealer
        .apiGetSingleDealer(this.getSingleDealerParam)
        .then((res) => {
          this.resultSingleDealerData = res.data
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
        });
    },
    async actionDeleteDealerAsync() {
      await apiDealer
        .apiDeleteDealer(this.deleteDealerParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
        });
    },
  },
});
