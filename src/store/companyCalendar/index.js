import { defineStore } from "pinia";
import { apiCompanyCalendar } from "@/api";

export const useStoreCompanyCalendar = defineStore("useStoreCompanyCalendar", {
  state: () => {
    return {
      getCompanyCalendarParam: {
        searchYear: new Date().getFullYear(),
        searchMonth: new Date().getMonth(),
        searchDate: "",
        companyId: null,
      },
      getResultCompanyCalendar: {
        infos: null,
        errorMessage: null,
      },
      calendar: [],
      postCompanyCalendarParam: {
        companyId: null,
        calendarDate: "",
        calendarType: "",
        dayTitle: "",
      },
    };
  },
  actions: {
    async actionGetCompanyCalendarAsync() {
      await apiCompanyCalendar
        .apiGetCompanyCalendarAsync(this.getCompanyCalendarParam)
        .then((res) => {
          this.getResultCompanyCalendar.errorMessage = res.data.errorMessage;
          this.getResultCompanyCalendar.infos = res.data.infos;
          if(res.data.infos){
            this.getResultCompanyCalendar.infos.forEach((e) => {
              if (e.dayTitle !== "") {
                this.calendar.push({
                  start: e.calendarDate.split("T")[0],
                  end: e.calendarDate.split("T")[0],
                  title: e.dayTitle,
                  class: e.calendarType,
                });
              }
            });
          }
          
        });
    },
    async actionPostCompanyCalendarAsync() {
      await apiCompanyCalendar
        .apiPostCompanyCalendarAsync(this.postCompanyCalendarParam)
        .then((res) => {
          
        });
    },
  },
  getters: {},
});
