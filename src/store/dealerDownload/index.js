import { defineStore } from "pinia";
import { apiDealerDownload } from "@/api";

export const useStoreDealerDownload = defineStore("useStoreDealerDownload", {
  state: () => {
    return {
      postDealerDownloadParam: {
        companyId: null,
        dealerDownloadTypeId: null,
        dealerDownloadTitle: "",
        startDate: new Date(),
        endDate: "",
        dealerDownloadFiles: [],
        dealerDownloadLinks: [],
      },
      getDealerDownloadParam: {
        CompanyId: null,
        SearchKeyword: "",
        DealerDownloadTypeId: null,
        IsPage: true,
        CurrentPage: 1,
        PageSize: 10,
        OrderBy: "startDate",
        IsDesc: true,
      },
      putDealerDownloadParam: {
        dealerDownloadId: null,
        companyId: null,
        dealerDownloadTypeId: null,
        dealerDownloadTitle: "",
        startDate: "",
        endDate: "",
        dealerDownloadFiles: [],
        deleteDealerDownloadFiles: [],
        dealerDownloadLinks: [],
        deleteDealerDownloadLinks: [],
      },
      getSingleDealerDownloadParam: {
        dealerDownloadId: null,
      },
      deleteSingleDealerDownloadParam: {
        dealerDownloadId: null,
      },
      resultDealerDownloadData: [],
      resultSingleDealerDownloadData: [],
      resultErrorMessage: "",
    };
  },
  actions: {
    async actionPostDealerDownloadAsync() {
      await apiDealerDownload
        .apiPostDealerDownload(this.postDealerDownloadParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetDealerDownloadAsync() {
      await apiDealerDownload
        .apiGetDealerDownload(this.getDealerDownloadParam)
        .then((res) => {
          this.resultDealerDownloadData = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionPutDealerDownloadAsync() {
      await apiDealerDownload
        .apiPutDealerDownload(this.putDealerDownloadParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetSingleDealerDownloadAsync() {
      await apiDealerDownload
        .apiGetSingleDealerDownload(this.getSingleDealerDownloadParam)
        .then((res) => {
          this.resultSingleDealerDownloadData = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionDeleteDealerDownloadAsync() {
      await apiDealerDownload
        .apiDeleteDealerDownload(this.deleteSingleDealerDownloadParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
  },
});
