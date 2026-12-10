import { defineStore } from "pinia";
import { ref } from "vue";
import { useCloned } from "@vueuse/core";

import {
  apiGetWorkflowItemSubstitute,
  apiPostWorkflowItemSubstituteApprove,
  apiPostWorkflowItemSubstituteReject,
} from "@/api/workflowItem";

export const useWorkflowSubstituteStore = defineStore(
  "useWorkflowSubstituteStore",
  () => {
    const int_param_get = ref({
      IsApprove: null,
      LeaveType: "",
      SearchStartDate: "",
      SearchEndDate: "",
      IsPage: true,
      CurrentPage: 1,
      PageSize: 10,
      OrderBy: "",
      IsDesc: true,
    });

    const { cloned: param_get, sync: intParamGet } = useCloned(int_param_get);
    const { cloned: param_get_forMenu } = useCloned(int_param_get);

    const data_get = ref({});
    const getWorkflowItemSubstitute = async (
      param = param_get.value,
      dataStore = data_get.value
    ) => {
      try {
        const res = await apiGetWorkflowItemSubstitute(param);

        dataStore.errorMessage = res.data.errorMessage;
        dataStore.infos = res.data.infos;
        dataStore.status = res.data.status;
        dataStore.totalCount = res.data.totalCount;
      } catch (error) {
        
      }
    };

    // approve -------
    const int_param_postApprove = {
      workflowItemDetailId: [],
    };
    const { cloned: param_postApprove, sync: intParamPostApprove } = useCloned(
      int_param_postApprove
    );

    const postSubstituteApprove = async (param = param_postApprove.value) => {
      try {
        const res = await apiPostWorkflowItemSubstituteApprove(param);
        return res;
      } catch (error) {
        
      }
    };

    // reject ------
    const int_param_postReject = {
      workflowItemDetailId: [],
      rejectRemark: "",
    };
    const { cloned: param_postReject, sync: intParamPostReject } =
      useCloned(int_param_postReject);

    const postSubstituteReject = async (param = param_postReject.value) => {
      try {
        const res = await apiPostWorkflowItemSubstituteReject(param);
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

      getWorkflowItemSubstitute,
      intParamPostApprove,
      intParamPostReject,
      postSubstituteApprove,
      postSubstituteReject,
    };
  }
);
