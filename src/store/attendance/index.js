import { defineStore } from "pinia";
import { apiAttendance } from "@/api";

export const useStoreAttendance = defineStore("useStoreAttendance", {
  state: () => {
    return {
      getEmployeeAttendanceParam: {
        searchYear: "",
        searchMonth: "",
      },
      getEmployeeWorkhourAttendancParam: {
        searchYear: "",
        searchMonth: "",
      },
      getEmployeeLeaveCountParam: {
        leaveType: null,
        isPage: false,
        currentPage: 1,
        pageSize: 10,
        orderBy: "leaveStartDate",
        isDesc: true,
      },
      getAllAttendanceParam: {
        searchYear: new Date().getFullYear(),
        searchMonth: new Date().getMonth(),
        companyId: null,
        departmentId: null,
        employeeId: null,
        isPage: false,
        currentPage: 1,
        pageSize: 10,
        orderBy: "",
        isDesc: false,
      },
      getAllAttendanceReportParam: {
        searchYear: "",
        searchMonth: "",
        companyId: null,
        departmentId: null,
        employeeId: null,
        isPage: false,
        currentPage: 1,
        pageSize: 10,
        orderBy: "",
        isDesc: false,
      },
      getShiftTimeParam: {
        employeeId: "",
        date: "",
      },
      calendar: [],
      resultEmployeeAttendance: { infos: [] },
      resultEmployeeWorkhourAttendanc: { info: [] },
      resultEmployeeLeaveCount: { infos: [] },
      resultAllAttendance: { infos: [] },
      resultAllAttendanceReport: "",
      resultErrorMessage: "",
      resultShiftTime: {},

      // 確認權限
      getCheckPermissionParams: {
        employeeId: null,
      },
      // 認列工時讀取 (讀取狀態)
      getClockRecognitionParams: {
        employeeId: null,
        year: null,
        month: null,
      },
      resultClockRecognition: { infos: [] },
      // 認列工時修改
      /*
      clockRecognitions: [
        {
          clockId: 0,
          recognitionClockInDate: "2026-04-01T08:09:22.148Z",
          recognitionClockOutDate: "2026-04-01T08:09:22.148Z",
        },
      ],
      */
      putClockRecognitionParams: {
        employeeId: null,
        clockRecognitions: [],
      },
      // 認列工時送出
      postClockRecognitionWorkflowParam: {
        employeeId: null,
        year: null,
        month: null,
      },
    };
  },
  actions: {
    async actionGetEmployeeAttendanceAsync() {
      await apiAttendance
        .apiGetEmployeeAttendanceAsync(this.getEmployeeAttendanceParam)
        .then((res) => {
          this.resultEmployeeAttendance.infos = res.data.infos;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetEmployeeWorkhourAttendancAsync() {
      await apiAttendance
        .apiGetEmployeeWorkhourAttendancAsync(
          this.getEmployeeWorkhourAttendancParam,
        )
        .then((res) => {
          this.resultEmployeeWorkhourAttendanc.info = res.data.info;

          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetEmployeeLeaveCountAsync() {
      await apiAttendance
        .apiGetEmployeeLeaveCountAsync(this.getEmployeeLeaveCountParam)
        .then((res) => {
          this.resultEmployeeLeaveCount.infos = res.data.infos;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetAllAttendanceAsync() {
      await apiAttendance
        .apiGetAllAttendanceAsync(this.getAllAttendanceParam)
        .then((res) => {
          this.resultAllAttendance.infos = res.data.infos;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetAllAttendanceReportAsync() {
      await apiAttendance
        .apiGetAllAttendanceReportAsync(this.getAllAttendanceParam)
        .then((res) => {
          this.resultAllAttendanceReport = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetShiftTimeAsync() {
      await apiAttendance
        .apiGetShiftTimeAsync(this.getShiftTimeParam)
        .then((res) => {
          this.resultShiftTime = res.data.info;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },

    // 確認權限
    async actionGetCheckPermissionAsync() {
      return await apiAttendance.apiGetCheckPermissionAsync(
        this.getCheckPermissionParams,
      );
    },
    // 讀取認列工時列表 (讀取狀態)
    async actionGetClockRecognitionAsync() {
      await apiAttendance
        .apiGetClockRecognitionAsync(this.getClockRecognitionParams)
        .then((res) => {
          this.resultClockRecognition = res.data.info;
          this.resultErrorMessage = res.data.statusA138664284
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    // 修改認列工時列表
    async actionPutClockRecognitionAsync() {
      return await apiAttendance.apiPutClockRecognitionAsync(
        this.putClockRecognitionParams,
      );
    },
    // 送出認列工時資料
    async actionPostClockRecognitionWorkflowAsync() {
      return await apiAttendance.apiPostClockRecognitionWorkflowAsync(
        this.postClockRecognitionWorkflowParam,
      );
    },
  },
});
