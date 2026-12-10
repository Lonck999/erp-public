import { defineStore } from "pinia";
import { apiAccount } from "@/api";
import dayjs from "dayjs";

import qmsaxios from "./qmsAxios";

export const useStoreAccount = defineStore("useStoreAccount", {
  state: () => {
    return {
      accountParam: { account: "", pin: "", companyName: "" },
      resultLogin: { info: "", status: false },
      resultCurrentTime: "",
      systemTime: {
        year: "",
        month: "",
        date: "",
        cnDate: "",
        hour: "",
        min: "",
        sec: "",
      },
      week: ["日", "一", "二", "三", "四", "五", "六"],
      resultClockGps: "",

      getForgetPdParam: {
        status: false,
        text: "",
      },
      putUpdatePdDataBox: {
        enterpriseId: null,
        p: "",
        verifyCode: "",
      },
      data_putUpdatePd: {
        originPassword: "",
        newPassword: "",
        newPassword_confirm: "",
        verifyCode: "",
      },
      res_putUpdatePd: {},
    };
  },
  actions: {
    async actionLogin() {
      await apiAccount
        .apiLogin(
          this.accountParam.account,
          this.accountParam.pin,
          this.accountParam.companyName,
        )
        .then(async (res) => {
          this.resultLogin.info = res.data.info;
          this.resultLogin.status = res.data.status;

          // QMS登入
          if (res.data.info.canUseQms) {
            // console.log("QMS登入");
            const qmsRes = await this.callQMSLoginAPI(
              this.accountParam.account,
              this.accountParam.pin,
            );
            // console.log("qmsRes:", qmsRes);

            if (qmsRes.status) {
              if (qmsRes.info) {
                localStorage.setItem(
                  "YuninMgmtUserInfo",
                  JSON.stringify(qmsRes.info),
                );
              }
            } else {
              // console.warn("QMS 登入失敗");
            }
          }
        })
        .catch((err) => {});
    },
    // 嘗試 qms 登入
    async callQMSLoginAPI(a, p) {
      try {
        const response = await qmsaxios.post(
          "/Accounts/login",
          {
            account: a,
            password: p,
          },
          {
            headers: { "Content-Type": "application/json" },
          },
        );
        return response.data;
      } catch (error) {
        console.error("QMS Login error:", error);
        return { status: false, remark: "QMS Login API Error", error };
      }
    },
    async actionGetCurrentTimeAsync() {
      await apiAccount
        .apiGetCurrentTimeAsync()
        .then((res) => {
          this.resultCurrentTime = res.data;
        })
        .catch((res) => {});
    },
    actionGetSystemTimeAsync() {
      this.systemTime.year = dayjs(this.resultCurrentTime).year();
      this.systemTime.month = this.addZero(
        dayjs(this.resultCurrentTime).month() + 1,
      );
      this.systemTime.date = this.addZero(dayjs(this.resultCurrentTime).date());
      this.systemTime.cnDate = `星期${
        this.week[dayjs(new Date(dayjs())).day()]
      }`;
      this.systemTime.hour = this.addZero(dayjs(this.resultCurrentTime).hour());
      this.systemTime.min = this.addZero(
        dayjs(this.resultCurrentTime).minute(),
      );
      this.systemTime.sec = this.addZero(
        dayjs(this.resultCurrentTime).second(),
      );
    },
    addZero(e) {
      if (e < 10) return `0${e}`;
      else return e;
    },
    async actionGetEncrypt() {
      await apiAccount.apiGetEncryptAsync().then((res) => {
        this.resultClockGps = res.data;
      });
    },
    async actionForgotAsync() {
      await apiAccount
        .apiGetForgetPd(
          this.accountParam.companyName,
          this.accountParam.account,
        )
        .then((res) => {
          this.getForgetPdParam.status = res.data;
          this.getForgetPdParam.text = res.data.errorMessage;
        });
    },
    async actionPutUpdatePdAsync() {
      const res = await apiAccount.apiPutUpdatePd(this.putUpdatePdDataBox);

      return res;
    },
    async putUpdatePd(param) {
      try {
        const { data } = await apiAccount.apiUpdatePd(param);
        this.res_putUpdatePd = data;
      } catch (error) {}
    },
  },
  getters: {
    getResultLogin: (state) => state.resultLogin,
    getPutUpdatePdDataBox: (state) => state.putUpdatePdDataBox,
  },
});
