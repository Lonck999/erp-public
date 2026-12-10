import { defineStore } from "pinia";
import { apiClocktime } from "@/api";

export const useStoreCheckIn = defineStore("useStoreCheckIn", {
  state: () => ({
    // 讀取打卡
    param_clockTime: {
      companyId: null,
      keyword: "",
      isPage: true,
      currentPage: 1,
      pageSize: 10,
      orderBy: null,
      isDesc: false,
    },
    // 讀取打卡修改歷程
    param_historyTime: {
      clocktimeId: null,
      clocktimeHistoryId: null,
      isPage: true,
      currentPage: 1,
      pageSize: 10,
      orderBy: null,
      isDesc: false,
    },
    // 打卡規則成員
    param_currentEmployee: {
      clocktimeId: null,
      departmentId: null,
      companyId: null,
      keyword: "",
    },
    param_otherEmployee: {
      clocktimeId: null,
      departmentId: null,
      companyId: null,
      keyword: "",
    },
    // data_object
    options_init: {
      clocktimeHistoryId: null,
      clocktimeId: null,
      companyId: null,
      clocktimeName: "", //規則名稱
      isCurrent: false, // 正在生效否
      effectDate: "", //生效日期
      workType: "", //上班類型，01 02

      shiftStart: null,
      shiftEnd: null,

      flexible: false,
      flexibleMinute: 10,
      flexibleEarlieMinute: 10,

      breaktimeStart: null,
      breaktimeEnd: null,

      //實際工時須扣除時間
      breaktimeHourStatus: false,
      breaktimeHour: 1,
      opt_breaktimeHour: 1,

      // 實際工時計算
      actualWorkHourCount: 1,
      spillOverMinute: 10, // 分鐘
      correctionHour: 0.5, // 小時
      opt_spillOverMinute: 10, // 分鐘
      opt_correctionHour: 0.5, // 小時

      // --------
      isFreeClock: false,
      // clockTypeList: ["01", "02", "03"], //修改前 ["IP", "GPS"]
      clockTypeList: ["01", "02"], //修改前 ["IP", "GPS"]
      clockType: "",
      workOvertime: null, //加班起算時間

      // --------
      overtimeLimitType: 1, //最後選了哪個選項
      workOvertimeMonthlyLimit: 0, // 把選項的monthTotalHour 匯進這個選項
      monthTotalHour1: 46,
      monthTotalHour2: 46,
      monthTotalHour3: 46,

      workOvertimeDailyLimit: 0, // 每日加班時數限制
      workOvertimeFirstDate: 0, // 起算日
      workOvertimeSeasonFirstMonth: null, // 季度以哪個月計算
      workOvertimeSeasonlyLimit: null, //每季加班時數限制

      opt_workOvertimeDailyLimit: 4, // 每日加班時數限制
      opt_workOvertimeFirstDate: 15,
      opt_workOvertimeSeasonFirstMonth: 1,
      opt_workOvertimeSeasonlyLimit: 138,

      workhourLimit: 12, // 申請加班檢查
      workOvertimeLeastHours: 1, // 最小加班單位

      clockWorkOvertimePayMethod: "01", // 加班給付
      // 非固定工時
      overParttimeHour: 0,
      workovertimeMoneyType: "",
      opt_overParttimeHour: 1,
      opt_workovertimeMoneyType: "01",

      isGooutAutoCheckClock: false,
      isFormatEarlyLateAlert: false,
      earlyAlert: false,
      earlyClock: null,
      lateAlert: false,
      lateClock: null,
      opt_earlyClock: 10,
      opt_lateClock: 10,

      isLatePenalty: false,
      isEarlyLateClockFixed: false,

      clockAmendTimeLimitType: false,
      clockAmendTimeLimit: null,
      opt_clockAmendTimeLimit: 15,

      clockAmendCountLimitType: false,
      clockAmendCountLimit: null,
      opt_clockAmendCountLimit: 15,
    },
    data_clocktime: {},
    data_historyTime: {},
    data_currentEmployee: {},
    data_otherEmployee: {},
    res_checkIn: {
      errorMessage: "",
      status: false,
    },
  }),
  getters: {
    getterParam: (state) => state.param_clockTime,
    getterClockTime: (state) => state.data_clocktime,
  },
  actions: {
    // clocktime
    async getClocktimeAsync(param = this.param_clockTime) {
      try {
        const { data } = await apiClocktime.getClocktimeAsync(param);
        this.data_clocktime.infos = data.infos;
        this.data_clocktime.status = data.status;
        this.data_clocktime.totalCount = data.totalCount;
      } catch (error) {}
    },
    async deleteClocktimeAsync(clocktimeId) {
      try {
        const res = await apiClocktime.deleteClocktimeAsync(clocktimeId);
        return res;
      } catch (error) {}
    },
    async postClocktimeAsync(param = this.param_addClockTime) {
      try {
        const res = await apiClocktime.postClocktimeAsync(param);
        this.res_checkIn.status = res.data.status;
        this.res_checkIn.errorMessage = res.data.errorMessage;
        // this.res_checkIn.currentClockTimeId = res.data.info;
      } catch (error) {}
    },
    // history
    async getClocktimeHistoryAsync(param = this.param_historyTime) {
      try {
        const { data } = await apiClocktime.getClocktimeHistoryAsync(param);
        this.data_historyTime.info = data.info;
        this.data_historyTime.infos = data.infos;
        this.data_historyTime.status = data.status;
        this.data_historyTime.totalCount = data.totalCount;
      } catch (error) {}
    },
    async putClocktimeHistoryAsync(param) {
      try {
        const res = await apiClocktime.putClocktimeHistoryAsync(param);

        this.res_checkIn.status = res.data.status;
        this.res_checkIn.errorMessage = res.data.errorMessage;
        return res;
      } catch (error) {}
    },
    async deleteClocktimeHistoryAsync(clocktimeHistoryId) {
      try {
        const res = await apiClocktime.deleteClocktimeHistoryAsync(
          clocktimeHistoryId
        );
        return res;
      } catch (error) {}
    },
    // employee
    async getClocktimeEmployee(param, store) {
      try {
        const { data } = await apiClocktime.getClocktimeEmployeeAsync(param);
        store.infos = data.infos;
        store.status = data.status;
        store.totalCount = data.totalCount;
      } catch (error) {}
    },
    async putClocktimeEmployee(employeeIds, clocktimeId) {
      const res = await apiClocktime.putClocktimeEmployeeAsync({
        employeeIds,
        clocktimeId,
      });
    },
  },
});
