import { defineStore } from "pinia";
import { apiDealerContract } from "@/api";

export const useStoreDealerContract = defineStore("useStoreDealerContract", {
  state: () => {
    return {
      postDealerContractParam: {
        employeeId: null,
        contractStartDate: "",
        contractEndDate: "",
        dealerId: null,
        dealerContractGoals: [
          {
            contractStartDate: "",
            contractEndDate: "",
            isMain: true,
            dealerContractGoalDetails: [],
            goals: null,
            companyProductId: null,
          },
        ],
        dealerContractFiles: [
          {
            baseString: "",
            fileExtension: "",
            oriFileName: "",
          },
        ],
      },
      getDealerContractParam: {
        DealerId: null,
        IsPage: true,
        CurrentPage: 1,
        PageSize: 10,
        OrderBy: "",
        IsDesc: false,
      },
      putDealerContractParam: {
        dealerContractId: null,
        employeeId: null,
        contractStartDate: "",
        contractEndDate: "",
        dealerId: null,
        dealerContractGoals: [],
        dealerContractFiles: [],
        deleteDealerContractFiles: [], // 放數字
      },
      getSingleDealerContractParam: {
        dealerContractId: null,
      },
      deleteDealerContractParam: {
        dealerContractId: null,
      },
      resultDealerContractData: [],
      resultSingleDealerContractData: {},
      resultErrorMessage: "",
    };
  },
  actions: {
    async actionPostDealerContractAsync() {
      await apiDealerContract
        .apiPostDealerContract(this.postDealerContractParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetDealerContractAsync() {
      await apiDealerContract
        .apiGetDealerContract(this.getDealerContractParam)
        .then((res) => {
          this.resultDealerContractData = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionPutDealerContractAsync() {
      await apiDealerContract
        .apiPutDealerContract(this.putDealerContractParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetSingleDealerContractAsync() {
      await apiDealerContract
        .apiGetSingleDealerContract(this.getSingleDealerContractParam)
        .then((res) => {
          this.resultSingleDealerContractData = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionDeleteDealerContractAsync() {
      await apiDealerContract
        .apiDeleteDealerContract(this.deleteDealerContractParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
  },
});
