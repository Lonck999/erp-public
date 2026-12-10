import { defineStore } from "pinia";
import { apiOvertime } from "@/api";
import dayjs from "dayjs";

export const useStoreOverTime = defineStore("useStoreOverTime", {
  state: () => ({
    param_workOvertime: {
      payMethod: null,
      searchDateStart: "",
      searchDateEnd: "",
      isConfirm: null,
      isApprove: null,
      isPage: true,
      currentPage: 1,
      pageSize: 10,
      orderBy: "workOvertimeDate",
      isDesc: true,
    },
    param_checkWorkOvertime: {
      workOvertimeDate: "",
      workOvertimeStartDate: "",
      workOvertimeHours: null,
    },
    param_addWorkOvertime: {
      payMethod: "",
      workOvertimeRemark: "",
      workOvertimeDate: "",
      workOvertimeStartDate: "",
      workOvertimeHours: null,
    },
    data_workOvertime: {
      infos: [],
      totalCount: null,
      status: false,
    },
    data_checkWorkOvertime: {},
    res_addWorkOvertime: {
      errorMessage: "",
      status: false,
    },
  }),
  getters: {
    getterCheckWorkOvertime: (state) => state.data_checkWorkOvertime.info,
  },
  actions: {
    async getWorkOvertime(param = this.param_workOvertime) {
      try {
        const { data } = await apiOvertime.getWorkOvertimeAsync(param);
        this.sortWorkOvertime(data);
        
      } catch (error) {
        
      }
    },
    sortWorkOvertime(source) {
      Object.keys(this.data_workOvertime).map(
        (key) => (this.data_workOvertime[key] = source[key])
      );

      this.data_workOvertime.infos.map((item) => {
        item.workOvertimeDate = dayjs(item.workOvertimeDate).format(
          "YYYY/MM/DD"
        );
        item.workOvertimeStartDate = dayjs(item.workOvertimeStartDate).format(
          "YYYY/MM/DD HH:mm"
        );
        item.workOvertimeEndDate = dayjs(item.workOvertimeEndDate).format(
          "YYYY/MM/DD HH:mm"
        );
      });
    },
    async getCheckWorkOvertime(param = this.param_checkWorkOvertime) {
      try {
        const { data } = await apiOvertime.getCheckWorkOvertimeAsync(param);
        this.data_checkWorkOvertime.info = data.info;
        this.data_checkWorkOvertime.errorMessage = data.errorMessage;
        // 如果有值的話，就轉換格式
        if (!!this.data_checkWorkOvertime.info?.workOvertimeEndDate) {
          this.data_checkWorkOvertime.info.workOvertimeEndDate = dayjs(
            this.data_checkWorkOvertime.info.workOvertimeEndDate
          ).format("YYYY/MM/DD HH:mm");
        }
      } catch (error) {
        
      }
    },
    async postWorkOvertime(param = this.param_addWorkOvertime) {
      try {
        const res = await apiOvertime.postWorkOvertimeAsync(param);
        

        this.res_addWorkOvertime.errorMessage = res.data.errorMessage;
        this.res_addWorkOvertime.status = res.data.status;
      } catch (error) {
      }
    },
    async deleteWorkOvertime(workOvertimeId) {
      try {
        const res = await apiOvertime.deleteWorkOvertimeAsync(workOvertimeId);
        
      } catch (error) {
        
      }
    },
  },
});
