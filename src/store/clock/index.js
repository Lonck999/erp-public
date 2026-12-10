import { defineStore } from "pinia";
import { apiClock } from "@/api";
import dayjs from "dayjs";

export const useStoreClock = defineStore("useStoreClock", {
  state: () => {
    return {
      getClockParam: {
        companyId: null,
        departmentId: null,
        employeeId: null,
        searchYear: null,
        searchMonth: null,
        searchDate: "",
        orderBy: "",
        isDesc: false,
      },
      resultClock: {
        infos: null,
        info: null,
      },
      clockInfo: {
        remark:"",
        clockInTime: ["--", "--"],
        clockOutTime: ["--", "--"],
        clockInErrorMessage: "",
        clockOutErrorMessage: "",
        info: []
      },
      postClockInParam: {
        clockGps: "",
        lng: "",
        lat: "",
      },
      postClockOutParam: {
        clockGps: "",
        lng: "",
        lat: "",
      },
      postClockDataBox: {
        companyId: null,
        departmentId: null,
        employeeId: null,
        searchYear: null,
        searchMonth: null,
        searchDate: "",
        orderBy: "",
        isDesc: false,
      },
      putClockRemarkParam: {
        clockId: null,
        remark: "",
        clockType: "",
      },
      resultErrorMessage: "",

      //補卡

      getClockAmendParam: {
        searchDateStart: null,
        searchDateEnd: null,
        clockAmendType: null,
        isComfirm: null,
        isApprove: null,
        isPage: true,
        currentPage: 1,
        pageSize: 10,
        orderBy: "clockDate",
        isDesc: true,
      },

      resultClockAmendBox: {
        totalCount: null,
        infos: null,
      },

      postClockAmendParam: {
        clockAmendType: "",
        clockDate: "",
        clockAmendRemark: "",
        employeeId: null,
        clockAmendTime: null,
        isBusiness: false,
      },

      delClockAmendParam: null,
      resultGoogleKey: {
        info: ""
      }
    };
  },
  actions: {
    async actionGetClockAsync() {
      await apiClock.apiGetClockAsync(this.getClockParam).then((res) => {
        this.resultClock.infos = res.data.infos;
        this.resultClock.info = res.data.info;

        if (res.data.info) {
          if(res.data.info.clockInDate){
            this.clockInfo.clockInTime = dayjs(res.data.info.clockInDate)
            .format("HH/mm")
            .split("/");
          }else{
            this.clockInfo.clockInTime = ["--", "--"]
          }

          if(res.data.info.clockOutDate){
            this.clockInfo.clockOutTime = dayjs(res.data.info.clockOutDate)
            .format("HH/mm")
            .split("/");
          }else{
            this.clockInfo.clockOutTime = ["--", "--"]
          }
        }
      });
    },
    async actionPostClockInAsync() {
      const result = await apiClock
        .apiPostClockInAsync(this.postClockInParam)
        .then((res) => {
          this.clockInfo.remark = res.data.remark;
          this.clockInfo.clockInErrorMessage = res.data.errorMessage;
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
          this.clockInfo.info = res.data.info
          return res.data.status;
        });
      return result;
    },
    async actionPostClockOutAsync() {
      const result = await apiClock
        .apiPostClockOutAsync(this.postClockOutParam)
        .then((res) => {
          this.clockInfo.remark = res.data.remark;
          this.clockInfo.clockOutErrorMessage = res.data.errorMessage;
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
          this.clockInfo.info = res.data.info
          return res.data.status;
        });
      return result;
    },
    async actionPostClockAmendAsync() {
      await apiClock
        .apiPostClockAmendAsync(this.postClockAmendParam)
        .then((res) => {
        });
    },
    async actionPutClockRemarkAsync() {
      await apiClock
        .apiPutClockRemarkAsync(this.putClockRemarkParam)
        .then((res) => {
          this.clockInfo.clockInErrorMessage = res.data.errorMessage;
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
        });
    },

    //補卡
    async actionGetAmendAsync() {
      await apiClock
        .apiGetClockAmendAsync(this.getClockAmendParam)
        .then((res) => {
          res.data.infos.forEach((e, i) => {
            e.clockDate = dayjs(e.clockDate).format("YYYY/MM/DD");
          });
          this.resultClockAmendBox.totalCount = res.data.totalCount;
          this.resultClockAmendBox.infos = res.data.infos;
        });
    },

    async actionClockInitAsync() {
      this.postClockAmendParam.clockAmendType = "";
      this.postClockAmendParam.clockDate = "";
      this.postClockAmendParam.clockAmendRemark = "";
    },
    async actionPostClockAmendAsync() {
      this.getPostClockAmendDataBox.clockDate = dayjs(
        this.getPostClockAmendDataBox.clockDate
      ).format("YYYY/MM/DD");
      const res = await apiClock.apiPostClockAmendAsync(
        this.postClockAmendParam
      );
      return res;
    },
    async actionDelClockAmendAsync() {
      await apiClock
        .apiDelClockAmendAsync(this.delClockAmendParam)
        .then((res) => {});
    },
    async actionGetGoogleKey() {
      await apiClock
        .apiGetGoogleKey()
        .then((res) => {
          this.resultGoogleKey.info = res.data.info;
        });
    },
  },
  getters: {
    getResultClockAmendBox: (state) => state.resultClockAmendBox,
    getPostClockAmendDataBox: (state) => state.postClockAmendParam,
  },
});
