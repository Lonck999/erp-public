import { defineStore } from "pinia";
import { apiCalendar } from "@/api";

export const useStoreCalendar = defineStore("useStoreCalendar", {
  state: () => {
    return {
      getCalendarParam: {
        searchYear: null,
        searchMonth: null,
        searchDate: "",
        isPage: false,
        currentPage: 1,
        pageSize: 15,
        orderBy: "",
        isDesc: false,
      },
      postCalendarParam: {
        calendarDate: "",
        dateName: "",
        calendarType: "",
      },
      importCalendarParam: {
        fileString: "",
      },
      resultCalendar: {
        infos: null,
        remark: "",
      },
      calendarData: [],
      resultErrorMessage: "",
    };
  },
  actions: {
    async actionGetCalendarAsync() {
      await apiCalendar
        .apiGetCalendarAsync(this.getCalendarParam)
        .then((res) => {
          this.resultCalendar.infos = res.data.infos;
          this.resultCalendar.remark = res.data.remark;
          if (res.data.infos) {
            res.data.infos.forEach((e) => {
              if (e.dateName !== "") {
                this.calendarData.push({
                  start: e.calendarDate.split("T")[0],
                  end: e.calendarDate.split("T")[0],
                  title: e.dateName,
                  class: e.cssClass,
                  isHoliday: e.isHoliday,
                });
              }
            });
          }
          this.resultErrorMessage = res.data.errorMessage
        });
    },
    async actionGetSearchCalendarAsync() {
      await apiCalendar
        .apiGetCalendarAsync(this.getCalendarParam)
        .then((res) => {
          this.resultCalendar.infos = res.data.infos;
          this.resultErrorMessage = res.data.errorMessage
        });
    },
    async actionImportCalendarAsync() {
      await apiCalendar
        .apiImportCalendarAsync(this.importCalendarParam)
        .then((res) => {
          this.resultErrorMessage = res.data.errorMessage
        });
    },
    async actionPostCalendarAsync() {
      await apiCalendar
        .apiPostCalendarAsync(this.postCalendarParam)
        .then((res) => {
          this.resultErrorMessage = res.data.errorMessage
        });
    },
  },
  getters: {
    getResultCalendar: (state) => state.resultCalendar,
    getCalendarData: (state) => state.calendarData,
  },
});
