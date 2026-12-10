import { defineStore } from "pinia";
import { apiWorkflowItem } from "@/api";
import dayjs from "dayjs";

export const useStoreWorkflowItem = defineStore("useStoreWorkflowItem", {
  state: () => ({
    getWorkflowItemWaitParams: {
      workflowType: "04",
      isApprove: false,
      keyword: "",
      isPage: true,
      currentPage: 1,
      pageSize: 10,
      orderBy: "applyDate",
      isDesc: true,
      companyId: null,
      clockAmendType: null,
      leaveType: null,
      departmentId: null,
      payMethod: null,
      searchStartDate: "",
      searchEndDate: "",
      employeeId: null,
    },
    applyRecordListParam: {
      startDate: "",
      endDate: "",
      workflowType: null,
      isComfirm: null,
      isApprove: null,
      isPage: false,
      currentPage: 1,
      pageSize: 10,
      orderBy: "",
      isDesc: false,
    },
    rentApplyRecordListParam: {
      startDate: "",
      endDate: "",
      workflowType: "",
      applyStatus: "", // 01:申請中 02:同意 03:駁回
      isPage: false,
      currentPage: 1,
      pageSize: 10,
      orderBy: "rentWorkflowItemId",
      isDesc: true,
    },
    workflowItemViewParam: {
      workflowType: "",
      itemId: null,
    },
    workflowItemStepParam: {
      workflowItemId: "",
    },
    param_approveWorkflowItem: {
      workflowItemDetailId: [],
    },
    param_rejectWorkflowItem: {
      workflowItemDetailId: [],
      rejectRemark: "",
    },
    data_workflowItem: {
      infos: [],
      totalCount: null,
      status: false,
    },
    data_workflowItem_unchecked: {
      infos: [],
      totalCount: null,
      status: false,
    },
    resultWorkflowItemWait: {
      infos: [],
      totalCount: null,
      status: false,
    },
    resultWorkflowItemWaitUncheck: {
      infos: [],
      totalCount: null,
      status: false,
    },
    resultWorkflowItemAlreadyApprove: {
      infos: [],
      totalCount: null,
      status: false,
    },
    getApplyRecordParams: {
      takeCount: 10,
    },
    resultApplyRecord: {
      infos: [],
    },
    resultWorkflowCancel: {
      info: {},
    },
    resultApplyRecordList: {
      infos: [],
    },
    resultRentApplyRecordList: {
      infos: [],
    },
    resultWorkflowItemView: {
      info: [],
      infos: [],
    },
    resultWorkflowItemStep: {
      infos: [],
    },
    resultWorkflowItemWaitCountAsync: {
      info: [],
    },
    resultErrorMessage: "",
    companyWorkflowItemData: new Map(),
    cancelCompanyWorkflowItemData: new Map(),
  }),
  getters: {},
  actions: {
    async getWorkflowItemWait() {
      try {
        const { data } = await apiWorkflowItem.getWorkflowItemWaitAsync(
          this.getWorkflowItemWaitParams,
        );
        this.resultWorkflowItemWait.infos = data.infos;
        this.resultWorkflowItemWait.totalCount = data.totalCount;
        this.resultWorkflowItemWait.status = data.status;
        this.resultWorkflowItemWait.infos.map((item) => {
          item.applyDate = this.timeFormat(item.applyDate, "YYYY/MM/DD HH:mm");
          item.appointDate = this.timeFormat(item.appointDate, "YYYY/MM/DD");
        });
        return data;
      } catch (error) {}
    },
    async getWorkflowItemAlreadyApprove() {
      try {
        const { data } =
          await apiWorkflowItem.getWorkflowItemAlreadyApproveAsync(
            this.getWorkflowItemWaitParams,
          );
        this.resultWorkflowItemWait.infos = data.infos ?? [];
        this.resultWorkflowItemWait.totalCount = data.totalCount;
        this.resultWorkflowItemWait.status = data.status;
        this.resultWorkflowItemWait.infos.map((item) => {
          item.applyDate = this.timeFormat(item.applyDate, "YYYY/MM/DD HH:mm");
          item.appointDate = this.timeFormat(item.appointDate, "YYYY/MM/DD");
          item.detailDate = this.timeFormat(
            item.detailDate,
            "YYYY/MM/DD HH:mm",
          );
        });
        return data;
      } catch (error) {}
    },
    async getWorkflowCancelWaitAsync() {
      try {
        const { data } = await apiWorkflowItem.getWorkflowCancelWaitAsync(
          this.getWorkflowItemWaitParams,
        );
        this.resultWorkflowItemWait.infos = data.infos;
        this.resultWorkflowItemWait.totalCount = data.totalCount;
        this.resultWorkflowItemWait.status = data.status;
        this.resultWorkflowItemWait.infos.map((item) => {
          item.applyDate = this.timeFormat(item.applyDate, "YYYY/MM/DD HH:mm");
          item.appointDate = this.timeFormat(item.appointDate, "YYYY/MM/DD");
        });
        return data;
      } catch (error) {}
    },
    async postApproveWorkflowItem(param = this.param_approveWorkflowItem) {
      try {
        const res = await apiWorkflowItem.postWorkflowItemApprove(param);
        return res;
      } catch (error) {
        return error;
      }
    },
    async postRejectWorkflowItem(param = this.param_rejectWorkflowItem) {
      try {
        const res = await apiWorkflowItem.postWorkflowItemReject(param);
        return res;
      } catch (error) {
        return error;
      }
    },
    async actionGetApplyRecordAsync() {
      await apiWorkflowItem
        .getApplyRecordAsync(this.getApplyRecordParams)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
          this.resultApplyRecord.infos = res.data.infos;
        });
    },
    async actionGetApplyRecordListAsync() {
      await apiWorkflowItem
        .getApplyRecordListAsync(this.applyRecordListParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
          this.resultApplyRecordList.infos = res.data.infos;
        });
    },
    async actionGetRentApplyRecordListAsync() {
      await apiWorkflowItem
        .getRentApplyRecordListAsync(this.rentApplyRecordListParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
          this.resultRentApplyRecordList.infos = res.data.infos;
        });
    },
    async actionGetWorkflowCancelAsync(workflowCancelId) {
      await apiWorkflowItem
        .getWorkflowCancelAsync(workflowCancelId)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
          this.resultWorkflowCancel.info = res.data.info;
        });
    },
    async actionGetWorkflowItemViewAsync() {
      await apiWorkflowItem
        .getWorkflowItemViewAsync(this.workflowItemViewParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
          this.resultWorkflowItemView.info = res.data.info;
          this.resultWorkflowItemView.infos = res.data.infos;
        });
    },
    async actionGetWorkflowItemStepAsync() {
      await apiWorkflowItem
        .getWorkflowItemStepAsync(this.workflowItemStepParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
          this.resultWorkflowItemStep.infos = res.data.infos;
        });
    },
    async actionGetWorkflowCancelStepAsync() {
      await apiWorkflowItem
        .getWorkflowCancelStepAsync(this.workflowItemStepParam)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
          this.resultWorkflowItemStep.infos = res.data.infos;
        });
    },
    async actionGetWorkflowItemWaitCountAsync(companyId, dataStore) {
      await apiWorkflowItem
        .getWorkflowItemWaitCountAsync(companyId)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
          this.resultWorkflowItemWaitCountAsync.info = res.data.info;
          this.companyWorkflowItemData.set(companyId ?? 0, res.data.info);

          dataStore = dataStore || {};
          if (dataStore) {
            Object.assign(dataStore, res.data.info);
          }
        });
    },
    async actionGetWorkflowCancelWaitCountAsync(companyId, dataStore) {
      await apiWorkflowItem
        .getWorkflowCancelWaitCountAsync(companyId)
        .then((res) => {
          this.resultErrorMessage = res.data.status
            ? res.data.errorMessage
            : res.data.errorMessage ?? "系統錯誤";
          this.resultWorkflowItemWaitCountAsync.info = res.data.info;
          this.cancelCompanyWorkflowItemData.set(companyId ?? 0, res.data.info);

          dataStore = dataStore || {};
          Object.assign(dataStore, res.data.info);
        });
    },
    async postWorkflowCancelApproveAsync(
      param = this.param_approveWorkflowItem,
    ) {
      try {
        const res = await apiWorkflowItem.postWorkflowCancelApproveAsync({
          workflowCancelDetailId: param.workflowItemDetailId,
        });
        return res;
      } catch (error) {
        return error;
      }
    },
    async postWorkflowCancelRejectAsync(param = this.param_rejectWorkflowItem) {
      try {
        const res = await apiWorkflowItem.postWorkflowCancelRejectAsync({
          workflowCancelDetailId: param.workflowItemDetailId,
          rejectRemark: param.rejectRemark,
        });
        return res;
      } catch (error) {
        return error;
      }
    },
    timeFormat(source, format) {
      return dayjs(source).format(format);
    },
  },
});
