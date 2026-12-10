import { defineStore } from "pinia";
import { apiEmployee } from "@/api";

export const useStoreEmployee = defineStore("useStoreEmployee", {
  state: () => {
    return {
      employeeParam: {
        employeeId: null,
        keyword: "",
        companyId: null,
        departmentId: null,
        isPage: true,
        currentPage: 1,
        pageSize: 10,
        orderBy: "",
        isDesc: false,
      },
      employeeFlowRolesParam: {
        flowRoleId: null,
      },
      putData: {
        jobTitle: "",
        startDate: null,
        endDate: null,
        employeeCode: "",
        gender: "",
        employeePhone: "",
        employeeEmail: "",
        employeeCellphone: "",
        isFreeClock: null,
        employeeAccount: "",
        employeePin: "",
        employeeName: "",
        employeeEnglishName: "",
        employeeBirthday: null,
        departmentId: null,
        permissionId: null,
        employeeFlowRoles: null,
        clocktimeId: null,
        shiftType: null,
        countryId: "",
        computeLeaveType: null,
        identityFrontFile: {
          baseString: null,
          fileExtension: null,
        },
        identityBackFile: {
          baseString: null,
          fileExtension: null,
        },
        offerLetterFile: {
          baseString: null,
          fileExtension: null,
        },
        employeeId: null,
        leaderEmployeeId: null,
        employeeCityId: null,
        employeeTownId: null,
        employeeAddress: "",
        identity: "",
        isRentCarNeedGoout: null,
        canSelectCar: false,
      },
      postData: {
        jobTitle: "",
        startDate: null,
        endDate: null,
        employeeCode: "",
        gender: "M",
        employeePhone: "",
        employeeEmail: "",
        employeeCellphone: "",
        isFreeClock: false,
        employeeAccount: "",
        employeePin: "",
        employeeName: "",
        employeeEnglishName: "",
        employeeBirthday: null,
        departmentId: null,
        permissionId: null,
        employeeFlowRoles: null,
        clocktimeId: null,
        shiftType: null,
        countryId: null,
        computeLeaveType: null,
        identityFrontFile: {
          baseString: null,
          fileExtension: null,
        },
        identityBackFile: {
          baseString: null,
          fileExtension: null,
        },
        offerLetterFile: {
          baseString: null,
          fileExtension: null,
        },
        leaderEmployeeId: null,
        employeeCityId: null,
        employeeTownId: null,
        employeeAddress: "",
        identity: "",
        isRentCarNeedGoout: true,
        canSelectCar: false,
      },
      employeeWorkTypeParam: {
        employeeId: null,
      },
      exportEmployeeParam: {
        employeeId: null,
        keyword: "",
        companyId: null,
        departmentId: null,
        isPage: false,
        currentPage: 1,
        pageSize: 10,
        orderBy: "",
        isDesc: false,
      },
      employeeFlowRoleParam: {
        employeeId: null,
      },
      selectValue: [null],
      sortTarget: null,
      resultEmployee: { info: null, infos: null, totalCount: null },
      resultEmployeeWorkType: { info: null, infos: null, totalCount: null },
      resultExportEmployee: { info: null },
      deleteEmployeeId: null,
      resultEmployeeFlowRoles: { infos: null },
      resultErrorMessage: "",
      resultPostEmployee: null,
      resultEmployeeFlowRole: { info: null, infos: null },
      resultEmployeeForLogin: { info: [] },
    };
  },
  actions: {
    async actionGetEmployeeAsync(
      param = this.employeeParam,
      dataStore = this.resultEmployee,
      errorMsg = this.resultErrorMessage,
    ) {
      await apiEmployee.apiGetEmployeeAsync(param).then((res) => {
        this.resultEmployee.info = res.data.info;
        this.resultEmployee.totalCount = res.data.totalCount;
        this.resultEmployee.infos = res.data.infos;
        errorMsg = res.data.status
          ? res.data.errorMessage
          : res.data.errorMessage ?? "系統錯誤";
      });
    },
    async actionGetEmployeePostDataAsync() {
      await apiEmployee.apiGetEmployeeAsync(this.employeeParam).then((res) => {
        this.putData.identity = res.data.info.identity;
        this.putData.jobTitle = res.data.info.jobTitle;
        this.putData.startDate = res.data.info.startDate;
        this.putData.endDate = res.data.info.endDate ?? "";
        this.putData.employeeCode = res.data.info.employeeCode;
        this.putData.gender = res.data.info.gender;
        this.putData.employeePhone = res.data.info.employeePhone;
        this.putData.employeeEmail = res.data.info.employeeEmail;
        this.putData.employeeCellphone = res.data.info.employeeCellphone;
        this.putData.isFreeClock = res.data.info.isFreeClock.toString();
        this.putData.employeeAccount = res.data.info.employeeAccount;
        this.putData.employeePin = res.data.info.employeePin ?? "";
        this.putData.employeeName = res.data.info.employeeName;
        this.putData.employeeEnglishName = res.data.info.employeeEnglishName;
        this.putData.employeeBirthday = res.data.info.employeeBirthday;
        this.putData.departmentId = res.data.info.departmentId;
        this.putData.permissionId = res.data.info.permissionId;
        this.putData.employeeFlowRoles = res.data.info.employeeFlowRoles;
        this.putData.employeeId = res.data.info.employeeId;
        this.putData.shiftType = res.data.info.shiftType;
        this.putData.clocktimeId = res.data.info.clocktimeId;
        this.putData.countryId = res.data.info.countryId;
        this.putData.computeLeaveType = res.data.info.computeLeaveType;
        this.putData.computeLeaveType = res.data.info.computeLeaveType;
        this.putData.computeLeaveType = res.data.info.computeLeaveType;
        // this.putData.identityFrontFile = res.data.info.identityFrontFile;
        // this.putData.identityBackFile = res.data.info.identityBackFile;
        // this.putData.offerLetterFile = res.data.info.offerLetterFile;
        this.resultErrorMessage = res.data.status
          ? res.data.errorMessage
          : res.data.errorMessage ?? "系統錯誤";
      });
    },
    async actionPostEmployeeAsync() {
      await apiEmployee.apiPostEmployeeAsync(this.postData).then((res) => {
        this.resultErrorMessage = res.data.status
          ? res.data.errorMessage
          : res.data.errorMessage ?? "系統錯誤";
        this.resultPostEmployee = res.data.info;
      });
    },
    async actionDeleteEmployeeAsync() {
      await apiEmployee
        .apiDeleteEmployeeAsync(this.deleteEmployeeId)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionPutEmployeeAsync() {
      await apiEmployee.apiPutEmployeeAsync(this.putData).then((res) => {
        this.resultErrorMessage = res.data.status
          ? res.data.errorMessage
          : res.data.errorMessage ?? "系統錯誤";
      });
    },
    actionResetEmployeePutData() {
      this.putData.identity = "";
      this.putData.jobTitle = "";
      this.putData.startDate = null;
      this.putData.endDate = null;
      this.putData.employeeCode = "";
      this.putData.gender = "";
      this.putData.employeePhone = "";
      this.putData.employeeEmail = "";
      this.putData.employeeCellphone = "";
      this.putData.isFreeClock = "";
      this.putData.employeeAccount = "";
      this.putData.employeePin = "";
      this.putData.employeeName = "";
      this.putData.employeeEnglishName = "";
      this.putData.employeeBirthday = null;
      this.putData.departmentId = null;
      this.putData.permissionId = null;
      this.putData.employeeFlowRoles = null;
      this.putData.shiftType = null;
      this.putData.countryId = 1;
      this.putData.computeLeaveType = null;
      this.putData.identityFrontFile = {
        baseString: null,
        fileExtension: null,
      };
      this.putData.identityBackFile = {
        baseString: null,
        fileExtension: null,
      };
      this.putData.offerLetterFile = {
        baseString: null,
        fileExtension: null,
      };
    },
    async actionGetEmployeeFlowRolesAsync() {
      await apiEmployee
        .apiGetEmployeeFlowRolesAsync(this.employeeFlowRolesParam)
        .then((res) => {
          this.resultEmployeeFlowRoles.infos = res.data.infos;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetEmployeeWorkTypeAsync() {
      await apiEmployee
        .apiGetEmployeeWorkTypeAsync(this.employeeWorkTypeParam)
        .then((res) => {
          this.resultEmployeeWorkType.info = res.data.info;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionExportEmployeeAsync() {
      await apiEmployee
        .apiExportEmployeeAsync(this.exportEmployeeParam)
        .then((res) => {
          this.resultExportEmployee.info = res.data;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetEmployeeFlowRoleAsync() {
      await apiEmployee
        .apiGetEmployeeFlowRoleAsync(this.employeeFlowRoleParam)
        .then((res) => {
          this.resultEmployeeFlowRole.info = res.data.info;
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
        });
    },
    async actionGetEmployeeForLoginAsync() {
      await apiEmployee.apiGetEmployeeForLoginAsync().then((res) => {
        this.resultEmployeeForLogin.info = res.data.info;
        this.resultErrorMessage = res.data.status
          ? res.data.errorMessage
          : res.data.errorMessage ?? "系統錯誤";
      });
    },
  },
  getters: {
    getResultEmployee: (state) => state.resultEmployee,
    getEmployeePutData: (state) => state.putData,
  },
});
