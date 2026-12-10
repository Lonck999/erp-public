import { defineStore } from "pinia";
import { apiGoout } from "@/api";
import { boolean } from "yup";
import dayjs from "dayjs";

export const useStoreGoOut = defineStore("useStoreGoOut", {
  state: () => {
    return {
      goOutParam: {
        searchDateStart: "",
        searchDateEnd: "",
        isComfirm: null,
        isApprove: null,
        isPage: true,
        currentPage: 1,
        pageSize: 10,
        orderBy: "gooutStartDate",
        isDesc: true,
      },
      resultGoOutBox: {
        totalCount: null,
        infos: null,
      },
      postGoOutDataBox: {
        goOutCityId: 0,
        goOutTownId: 0,
        goOutAddress: "",
        goOutRemark: "",
        isFreeClock: true,
        clocktimeId: null,
        goOutStartDate: "",
        goOutEndDate: "",
        allowableMeter: 0,
        isClockAnywhere: false,
        carId: null, // 2025.04.16取消選車功能，改由車用主管配車，所以車子id改為帶null
        rentCarStartTime: "",
        rentCarEndTime: "",
        employeeIds: null, // 同車人員，非必填，若有填要帶陣列
      },
      postFellowPassengerDataBox: {
        gooutId: null,
        employeeIds: [],
      },
      gooutId: null,
      goGooutAnywhereParam: {
        gooutId: null,
        isPage: false,
        currentPage: 1,
        pageSize: 10,
        orderBy: "",
        isDesc: false,
      },
      resultGooutAnywhere: {
        infos: []
      },
      resultErrorMessage: "",
      postGooutCancelRentCarDataBox: {
        gooutId: null,
      },
    };
  },
  actions: {
    async actionGetGoOutAsync() {
      await apiGoout.apiGetGooutAsync(this.goOutParam).then((res) => {
        this.resultGoOutBox.totalCount = res.data.totalCount;
        this.resultGoOutBox.infos = res.data.infos;
      });
    },

    async actionPostGoOut() {
      try {
        if(this.postGoOutDataBox.carId === "") {
          this.postGoOutDataBox.carId = null;
        }
        const res = await apiGoout.apiPostGoOut(this.postGoOutDataBox);
        return res;
      } catch (error) {}
    },
    async actionDelGoOutAsync() {
      await apiGoout.apiDelGoOutAsync(this.gooutId).then((res) => {});
    },
    async actionGetGooutAnywhereClockAsync() {
      await apiGoout
        .apiGetGooutAnywhereClockAsync(this.goGooutAnywhereParam)
        .then((res) => {
          this.resultGooutAnywhere.infos = res.data.infos;
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
        });
    },
    async actionPostFellowPassengerAsync() {
      try {
        const res = await apiGoout.apiPostFellowPassengerAsync(this.postFellowPassengerDataBox);
        return res;
      } catch (error) {}
    },
    async actionPostGooutCancelRentCarAsync() {
      try {
        const res = await apiGoout.apiPostGooutCancelRentCarAsync(this.postGooutCancelRentCarDataBox);
        return res;
      } catch (error) {}
    }
  },
  getters: {
    getResultGoOutBox: (state) => state.resultGoOutBox,
    getPostGoOutDataBox: (state) => state.postGoOutDataBox,
  },
});
