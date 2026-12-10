import { defineStore } from "pinia";
import { apiAnnouncement } from "@/api";

export const useStoreAnnouncement = defineStore("useStoreAnnouncement", {
  state: () => {
    return {
      postAnnouncementParam: {
        announcementTitle: "",
        departmentId: null,
        startDate: "",
        endDate: "",
        isTop: false,
        announcementContent: "",
        announcementFiles: [],
      },
      putAnnouncementParam: {
        announcementId: null,
        announcementTitle: "",
        departmentId: null,
        startDate: "",
        endDate: "",
        isTop: false,
        announcementContent: "",
        announcementFiles: [],
        deleteAnnouncementFileId: []
      },
      putAnnouncementParamReal: {
        announcementId: null,
        announcementTitle: "",
        departmentId: null,
        startDate: "",
        endDate: "",
        isTop: false,
        announcementContent: "",
        announcementFiles: [],
        deleteAnnouncementFileId: []
      },
      getAnnouncementParam: {
        announcementId: null,
        keyword: "",
        searchStartDate: "",
        searchEndDate: "",
        departmentId: null,
        isPage: true,
        currentPage: 1,
        pageSize: 10,
        orderBy: "startDate",
        isDesc: true,
      },
      getAnnouncementFrontParam: {
        size: null,
      },
      deleteAnnouncementParam: {
        announcementId: null,
      },
      resultAnnouncement: {
        info: {},
        infos: [],
        totalCount: null,
      },
      resultAnnouncementFront: {
        info: {},
        infos: [],
      },
      resultErrorMessage: "",
    };
  },
  actions: {
    async actionPostAnnouncementAsync() {
      await apiAnnouncement
        .apiPostAnnouncementAsync(this.postAnnouncementParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
          
        });
    },
    async actionPutAnnouncementAsync() {
      await apiAnnouncement
        .apiPutAnnouncementAsync(this.putAnnouncementParamReal)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
          
        });
    },
    async actionGetAnnouncementAsync() {
      await apiAnnouncement
        .apiGetAnnouncementAsync(this.getAnnouncementParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
          this.resultAnnouncement.info = res.data.info;
          this.resultAnnouncement.infos = res.data.infos;
          this.resultAnnouncement.totalCount = res.data.totalCount;
          
        });
    },
    async actionGetAnnouncementFrontAsync() {
      await apiAnnouncement
        .apiGetAnnouncementFrontAsync(this.getAnnouncementFrontParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
          this.resultAnnouncementFront.info = res.data.info;
          this.resultAnnouncementFront.infos = res.data.infos;
          
        });
    },
    async actionDeleteAnnouncementAsync() {
      await apiAnnouncement
        .apiDeleteAnnouncementAsync(this.deleteAnnouncementParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
          
        });
    },
  },
});
