import { defineStore } from "pinia";
import { apiDealerAnnouncement } from "@/api";

export const useStoreDealerAnnouncement = defineStore(
  "useStoreDealerAnnouncement",
  {
    state: () => {
      return {
        postDealerAnnouncementParam: {
          announcementTitle: "",
          companyId: null,
          startDate: new Date(),
          endDate: "",
          isTop: true,
          announcementContent: "",
          videoLink: "",
          videoName: "",
          announcementFiles: [
            {
              // baseString: "string",
              // fileExtension: "string",
              // oriFileName: "string",
            },
          ],
          announcementLinks: [
            {
              // link: "string",
              // linkName: "string",
            },
          ],
        },
        getDealerAnnouncementParam: {
          SearchKeyword: "",
          IsPage: true,
          CurrentPage: 1,
          PageSize: 10,
          OrderBy: "startDate",
          IsDesc: true,
        },
        putDealerAnnouncementParam: {
          dealerAnnouncementId: null,
          announcementTitle: "",
          companyId: null,
          startDate: "",
          endDate: "",
          isTop: true,
          announcementContent: "",
          videoLink: "",
          videoName: "",
          dealerAnnouncementFiles: [],
          deleteDealerAnnouncementFiles: [],
          announcementLinks: [],
          deleteAnnouncementLinks: [],
        },
        getSingleDealerAnnouncementParam: {
          dealerAnnouncementId: null,
        },
        deleteSingleDealerAnnouncementParam: {
          dealerAnnouncementId: null,
        },
        resultDealerAnnouncementData: [],
        resultSingleDealerAnnouncementData: [],
        resultErrorMessage: "",
      };
    },
    actions: {
      async actionPostDealerAnnouncementAsync() {
        await apiDealerAnnouncement
          .apiPostDealerAnnouncement(this.postDealerAnnouncementParam)
          .then((res) => {
            this.resultErrorMessage = res.data.status
              ? res.data.errorMessage
              : res.data.errorMessage ?? "系統錯誤";
          });
      },
      async actionGetDealerAnnouncementAsync() {
        await apiDealerAnnouncement
          .apiGetDealerAnnouncement(this.getDealerAnnouncementParam)
          .then((res) => {
            this.resultDealerAnnouncementData = res.data;
            this.resultErrorMessage = res.data.status
              ? res.data.errorMessage
              : res.data.errorMessage ?? "系統錯誤";
          });
      },
      async actionPutDealerAnnouncementAsync() {
        await apiDealerAnnouncement
          .apiPutDealerAnnouncement(this.putDealerAnnouncementParam)
          .then((res) => {
            this.resultErrorMessage = res.data.status
              ? res.data.errorMessage
              : res.data.errorMessage ?? "系統錯誤";
          });
      },
      async actionGetSingleDealerAnnouncementAsync() {
        await apiDealerAnnouncement
          .apiGetSingleDealerAnnouncement(this.getSingleDealerAnnouncementParam)
          .then((res) => {
            this.resultSingleDealerAnnouncementData = res.data;
            this.resultErrorMessage = res.data.status
              ? res.data.errorMessage
              : res.data.errorMessage ?? "系統錯誤";
          });
      },
      async actionDeleteDealerAnnouncementAsync() {
        await apiDealerAnnouncement
          .apiDeleteDealerAnnouncement(this.deleteSingleDealerAnnouncementParam)
          .then((res) => {
            this.resultErrorMessage = res.data.status
              ? res.data.errorMessage
              : res.data.errorMessage ?? "系統錯誤";
          });
      },
    },
  }
);
