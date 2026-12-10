import { defineStore } from "pinia";
import { apiEmployeeCalendar } from "@/api";

export const useStoreEmployeeCalendar = defineStore(
  "useStoreEmployeeCalendar",
  {
    state: () => {
      return {
        getEmployeeCalendarParam: {
          startDate: "",
          endDate: "",
        },
        getEmployeeCalendarQueryParam: {
          searchYear: new Date().getFullYear(),
          searchMonth: new Date().getMonth(),
          searchDate: "",
        },
        getEmployeeCalendarDateCountAsyncParam: {
          startDate: "",
        },
        postEmployeeCalendarParam: {
          calendars:[]
        },
        deleteEmployeeCalendarParam: {
          employeeCalendarId: null,
        },
        resultEmployeeCalendar: {
          infos: [],
        },
        resultEmployeeCalendarQuery: {
          infos: [],
        },
        resultEmployeeCalendarDateCount: {
          info: {
            endDate: null,
            fixedDays: null,
            holidays: null,
            isApprove: false,
            isFirst: true,
            restDays: null,
            startDate: null,
          },
          errorMessage: "",
        },
        calendar: [],
      };
    },
    actions: {
      async actionGetEmployeeCalendarAsync() {
        await apiEmployeeCalendar
          .getEmployeeCalendarAsync(this.getEmployeeCalendarParam)
          .then((res) => {
            this.resultEmployeeCalendar.infos = res.data.infos?? [];
          });
      },
      async actionGetEmployeeCalendarQueryAsync() {
        await apiEmployeeCalendar
          .getEmployeeCalendarQueryAsync(this.getEmployeeCalendarQueryParam)
          .then((res) => {
            this.resultEmployeeCalendarQuery.infos = res.data.infos;
            res.data.infos.forEach((e)=>{
              this.calendar.push({
                start: e.calendarDate.split("T")[0],
                end: e.calendarDate.split("T")[0],
                title: e.dayTitle || "工作日",
                class: e.cssClass,
                isConfirm: e.isConfirm,
                employeeCalendarId: e.employeeCalendarId,
              })
            })
            
          });
      },
      async actionGetEmployeeCalendarDateCountAsync() {
        await apiEmployeeCalendar
          .getEmployeeCalendarDateCountAsync(
            this.getEmployeeCalendarDateCountAsyncParam
          )
          .then((res) => {
            this.resultEmployeeCalendarDateCount.info = res.data.info;
            this.resultEmployeeCalendarDateCount.errorMessage =
              res.data.errorMessage;
              
          });
      },
      async actionPostEmployeeCalendarAsync() {
        await apiEmployeeCalendar
          .postEmployeeCalendarAsync(this.postEmployeeCalendarParam)
          .then((res) => {
            
          });
      },
      async deleteEmployeeCalendarAsync() {
        await apiEmployeeCalendar
          .getEmployeeCalendarAsync(this.deleteEmployeeCalendarParam)
          .then((res) => {
            
          });
      },
    },
    getters: {},
  }
);
