import { defineStore } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";

import {
  apiGetWorkflowItemRent,
  apiPostWorkflowItemRentApprove,
  apiPostWorkflowItemRentReject,
} from "@/api/workflowItem";

export const useWorkflowRentStore = defineStore("useWorkflowRentStore", () => {
  const int_param_get = {
    CompanyId: null,
    WorkflowType: "",
    RentStartTime: "",
    RentEndTime: "",
    IsApprove: null,
    IsPage: true,
    CurrentPage: 1,
    PageSize: 10,
    OrderBy: "",
    IsDesc: true,
  };

  const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
  const { cloned: param_get_forMenu } = useCloned(int_param_get);

  const data_get = ref({});
  const getWorkflowItemRent = async (
    param = param_get.value,
    dataStore = data_get.value
  ) => {
    try {
      const res = await apiGetWorkflowItemRent(param);

      dataStore.errorMessage = res.data.errorMessage;
      dataStore.infos = res.data.infos;
      dataStore.status = res.data.status;
      dataStore.totalCount = res.data.totalCount;
    } catch (error) {
      
    }
  };

  // approve -------
  const int_param_postApprove = {
    rentWorkflowItemDetailIds: [],
    carId: null,
  };
  const { cloned: param_postApprove, sync: intParamPostApprove } = useCloned(
    int_param_postApprove
  );

  const postRentApprove = async (param = param_postApprove.value) => {
    try {
      const res = await apiPostWorkflowItemRentApprove(param);
      return res;
    } catch (error) {
      
    }
  };

  // reject ------
  const int_param_postReject = {
    rejectRemark: "",
    rentWorkflowItemDetailIds: [],
  };
  const { cloned: param_postReject, sync: intParamPostReject } =
    useCloned(int_param_postReject);

  const postRentReject = async (param = param_postReject.value) => {
    try {
      const res = await apiPostWorkflowItemRentReject(param);
      return res;
    } catch (error) {
      
    }
  };

  return {
    data_get,
    param_get,
    param_get_forMenu,
    param_postApprove,
    param_postReject,

    getWorkflowItemRent,
    intParamGet,
    intParamPostApprove,
    intParamPostReject,
    postRentApprove,
    postRentReject,
  };
});
