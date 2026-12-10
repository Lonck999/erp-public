import { defineStore } from "pinia";
import { apiCompany } from "@/api";

export const useStoreCompany = defineStore("useStoreCompany", {
  state: () => {
    return {
      companyParam: {
        companyId: null,
        keyword: "",
        isPage: true,
        currentPage: 1,
        pageSize: 10,
        orderBy: "",
        isDesc: false,
      },
      resultCompanyBox: {
        totalCount: null,
        infos: null,
      },
      resultCompanyDataBox: {
        companyCode: "",
        companyName: "",
        contactPerson: "",
        contactPersonPhone: "",
        guiNumber: "",
        companyEmail: "",
        companyAddressCityId: "",
        companyAddressCityName: "",
        companyAddressTownId: "",
        companyAddressTownName: "",
        companyAddress: "",
        companyPhone: "",
        companyFax: "",
        fixedDayOfWeek: "",
        restDayOfWeek: "",
        clockInstitution: "",
        allowableMeter: null,
        companyIps: [],
        companyAddresses: []
      },
      putCompanyDataBox: {
        companyCode: "",
        companyName: "",
        contactPerson: "",
        contactPersonPhone: "",
        guiNumber: "",
        companyEmail: "",
        companyAddressCityId: "",
        companyAddressTownId: "",
        companyAddress: "",
        companyPhone: "",
        companyFax: "",
        fixedDayOfWeek: "",
        restDayOfWeek: "",
        clockInstitution: "",
        allowableMeter: null,
        companyIps: [],
        companyAddresses: []
      },
      postCompanyDataBox: {
        companyCode: "",
        companyName: "",
        contactPerson: "",
        contactPersonPhone: "",
        guiNumber: "",
        companyEmail: "",
        companyAddressCityId: "",
        companyAddressTownId: "",
        companyAddress: "",
        companyPhone: "",
        companyFax: "",
        fixedDayOfWeek: "",
        restDayOfWeek: "",
        clockInstitution: "",
        allowableMeter: null,
        companyIps: [],
        companyAddresses: []
      },
      delCompany: null,
      resultErrorMessage: "",
    };
  },
  // 要資料
  actions: {
    async actionGetCompanyAsync() {
      await apiCompany.apiGetCompanyAsync(this.companyParam).then((res) => {
        this.resultCompanyBox.totalCount = res.data.totalCount;
        this.resultCompanyBox.infos = res.data.infos;
        this.resultCompanyDataBox = res.data.info;
        this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
      });
    },
    // 編輯送資料
    async actionPutCompanyAsync() {
      this.putCompanyDataBox.companyIps =
        this.putCompanyDataBox.companyIps.filter((e) => e != "");
      await apiCompany
        .apiPutCompanyAsync(this.putCompanyDataBox)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
        });
    },
    // 新增送資料
    async actionPostCompanyAsync() {
      this.postCompanyDataBox.companyIps =
        this.postCompanyDataBox.companyIps.filter((e) => e != "");
      await apiCompany
        .apiPostCompanyAsync(this.postCompanyDataBox)
        .then((res) => {
          this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
        });
    },
    // 編輯資料初始化 = 塞值
    async actionEditInitAsync() {
      await this.actionGetCompanyAsync();
      this.putCompanyDataBox.companyCode =
        this.resultCompanyDataBox.companyCode;
      this.putCompanyDataBox.companyName =
        this.resultCompanyDataBox.companyName;
      this.putCompanyDataBox.contactPerson =
        this.resultCompanyDataBox.contactPerson;
      this.putCompanyDataBox.contactPersonPhone =
        this.resultCompanyDataBox.contactPersonPhone;
      this.putCompanyDataBox.guiNumber = this.resultCompanyDataBox.guiNumber;
      this.putCompanyDataBox.companyEmail =
        this.resultCompanyDataBox.companyEmail;
      this.putCompanyDataBox.companyAddressCityId =
        this.resultCompanyDataBox.companyAddressCityId;
      this.putCompanyDataBox.companyAddressTownId =
        this.resultCompanyDataBox.companyAddressTownId;
      this.putCompanyDataBox.companyAddress =
        this.resultCompanyDataBox.companyAddress;
      this.putCompanyDataBox.companyPhone =
        this.resultCompanyDataBox.companyPhone;
      this.putCompanyDataBox.companyFax = this.resultCompanyDataBox.companyFax;
      this.putCompanyDataBox.fixedDayOfWeek =
        this.resultCompanyDataBox.fixedDayOfWeek;
      this.putCompanyDataBox.restDayOfWeek =
        this.resultCompanyDataBox.restDayOfWeek;
      this.putCompanyDataBox.clockInstitution =
        this.resultCompanyDataBox.clockInstitution;
      this.putCompanyDataBox.companyIps =
        this.resultCompanyDataBox.companyIps.map((e) => e.ipAddress);
      this.putCompanyDataBox.companyAddresses =
        this.resultCompanyDataBox.companyAddresses;
      this.putCompanyDataBox.allowableMeter =
        this.resultCompanyDataBox.allowableMeter;
    },
    // 刪除
    async actionDeleteCompanyAsync() {
      await apiCompany.apiDelCompanyAsync(this.delCompany).then((res) => {
        this.resultErrorMessage = res.data.status? res.data.errorMessage:res.data.errorMessage ?? "系統錯誤"
        
      });
    },
  },
  //定義雙向綁定
  getters: {
    getResultCompanyBox: (state) => state.resultCompanyBox,
    getResultCompanyDataBox: (state) => state.resultCompanyDataBox,
    getPutCompanyDataBox: (state) => state.putCompanyDataBox,
    getPostCompanyDataBox: (state) => state.postCompanyDataBox,
  },
});
