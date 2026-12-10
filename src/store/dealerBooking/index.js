import { defineStore } from "pinia";
import { apiDealerBooking } from "@/api";

export const useStoreDealerBooking = defineStore("useStoreDealerBooking", {
  state: () => {
    return {
      postDealerBookingParam: {
        bookingDate: "",
        clientName: "",
        clientGuiNumber: "",
        clientCityId: null,
        clienTownId: null,
        clientAddress: "",
        clientContactPerson: "",
        salesman: "",
        clientPhone: "",
        dealerProgressId: null,
      },
      getDealerBookingParam: {
        CompanyId: null,
        DealerId: null,
        DealerBookingStatusType: "01",
        DealerProgressId: null,
        SearchKeyword: "",
        IsPage: true,
        CurrentPage: 1,
        PageSize: 10,
        OrderBy: "",
        IsDesc: false,
      },
      putDealerBookingParam: {
        dealerBookingId: null,
        dealerProgressId: null,
      },
      getSingleDealerBookingParam: {
        dealerBookingId: null,
      },
      getCheckClientGuiNumberParam: {
        ClientGuiNumber: null,
      },
      postDealerBookingExtensionParam: {
        dealerBookingId: null,
        extensionDays: 20,
        extensionRemark: "",
      },
      getDealerBookingExtensionParam: {
        DealerBookingId: null,
      },
      resultDealerBookingData: [],
      resultSinglDealerBookingData: [],
      resultCheckClientGuiNumberData: [],
      resultDealerBookingExtensionData: [],
      resultErrorMessage: "",
    };
  },
  actions: {
    async actionPostDealerBookingAsync() {
      await apiDealerBooking
        .apiPostDealerBooking(this.postDealerBookingParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetDealerBookingAsync() {
      await apiDealerBooking
        .apiGetDealerBooking(this.getDealerBookingParam)
        .then((res) => {
          this.resultDealerBookingData = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionPutDealerBookingAsync() {
      await apiDealerBooking
        .apiPutDealerBooking(this.putDealerBookingParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetSingleDealerBookingAsync() {
      await apiDealerBooking
        .apiGetSingleDealerBooking(this.getSingleDealerBookingParam)
        .then((res) => {
          this.resultSinglDealerBookingData = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetCheckClientGuiNumberAsync() {
      await apiDealerBooking
        .apiGetCheckClientGuiNumber(this.getCheckClientGuiNumberParam)
        .then((res) => {
          this.resultCheckClientGuiNumberData = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionPostDealerBookingExtensionAsync() {
      await apiDealerBooking
        .apiPostDealerBookingExtension(this.postDealerBookingExtensionParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetDealerBookingExtensionAsync() {
      await apiDealerBooking
        .apiGetDealerBookingExtension(this.getDealerBookingExtensionParam)
        .then((res) => {
          this.resultDealerBookingExtensionData = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
  },
});
