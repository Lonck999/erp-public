<template>
  <div class="content_box">
    <LightBox :lightBoxSwitch="lightBoxSwitch" class="small">
      <template v-if="isApprove">
        <div class="light_remind_text normal">
          <p><img src="@/assets/img/icon/check-mark.svg" /></p>
          <p>簽核成功</p>
        </div>
        <div class="btn_box jcc">
          <button class="btn deep l_size long_size" @click="$router.go(-1)">
            返回簽核列表
          </button>
        </div>
      </template>
      <template v-else>
        <div class="light_remind_text normal">
          <p><img src="@/assets/img/icon/warning.svg" /></p>
          <div class="light_box_title">簽核駁回</div>

          <div class="textarea_box full" :class="{ type_red: errorMessage }">
            <label>
              <textarea
                name="overtimeRemark"
                cols="30"
                rows="10"
                v-model="vee_value"
                maxlength="200"
              />

              <b class="title">駁回理由</b>
              <span class="textCount"> {{ vee_value?.length ?? 0 }} / 200</span>

              <span class="remind_text" v-show="errorMessage">
                {{ errorMessage }}
              </span>
            </label>
          </div>
        </div>
        <div class="btn_box jcc">
          <button class="btn pink l_size" @click="rejectEvent()">駁回</button>
          <button class="btn gray l_size" @click="lightBoxSwitch = false">
            取消
          </button>
        </div>
      </template>
    </LightBox>

    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ workflowMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="remindLightBoxSwitch = false"
        >
          關閉
        </a>
      </div>
    </LightBox>
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <div class="content_main mt_0 stop_event_row_content">
      <div class="label_form">
        <div class="row_type">
          <div class="row_title d_rwd_none">申請人</div>
          <div class="row_content c3">
            <div class="text_box">
              <label class="text_main">
                <input type="text" :value="overtimeData?.employeeName" />
                <b class="title">申請人</b>
              </label>
            </div>
          </div>
        </div>
        <div class="row_type">
          <div class="row_title d_rwd_none">加班給付</div>
          <div class="row_content c3">
            <div class="text_box">
              <label class="text_main">
                <input type="text" :value="overtimeData?.payMethodName" />
                <b class="title">加班給付</b>
              </label>
            </div>
          </div>
        </div>

        <div class="row_type">
          <div class="row_title d_rwd_none">開始時間</div>
          <div class="row_content c3">
            <div class="text_box">
              <label class="text_main">
                <input
                  type="text"
                  :value="
                    overtimeData?.workOvertimeDate
                      ? new Date(
                          overtimeData?.workOvertimeDate
                        ).toLocaleDateString()
                      : ''
                  "
                />
                <b class="title">開始日期</b>
              </label>
            </div>
            <div class="text_box">
              <label class="text_main">
                <input
                  type="text"
                  :value="
                    overtimeData?.workOvertimeStartDate
                      ? dateFactory.timeFormatWithZeroDeleteSec(
                          new Date(overtimeData?.workOvertimeStartDate)
                        )
                      : ''
                  "
                />
                <b class="title">開始時間</b>
              </label>
            </div>
          </div>
        </div>

        <div class="row_type">
          <div class="row_title d_rwd_none">結束時間</div>
          <div class="row_content c3">
            <div class="text_box">
              <label class="text_main">
                <input
                  type="text"
                  :value="
                    overtimeData?.workOvertimeEndDate
                      ? new Date(
                          overtimeData?.workOvertimeEndDate
                        ).toLocaleDateString()
                      : ''
                  "
                />
                <b class="title">結束日期</b>
              </label>
            </div>
            <div class="text_box">
              <label class="text_main">
                <input
                  type="text"
                  :value="
                    overtimeData?.workOvertimeEndDate
                      ? dateFactory.timeFormatWithZeroDeleteSec(
                          new Date(overtimeData?.workOvertimeEndDate)
                        )
                      : ''
                  "
                />
                <b class="title">結束時間</b>
              </label>
            </div>
          </div>
        </div>

        <div class="row_type">
          <div class="row_title d_rwd_none">加班時數</div>
          <div class="row_content c3">
            <div class="text_box">
              <label class="text_main">
                <input type="text" :value="overtimeData?.workOvertimeHours" />
                <b class="title">加班時數</b>
              </label>
            </div>
          </div>
        </div>

        <div class="row_type">
          <div class="row_title d_rwd_none">申請說明</div>
          <div class="row_content">
            <div class="textarea_box full">
              <label>
                <textarea
                  cols="30"
                  rows="10"
                  :value="overtimeData?.workOvertimeRemark"
                ></textarea>
                <b class="title">申請說明</b>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
    <template
      v-if="store.resultWorkflowItemView?.info?.workflowItemId !== null"
    >
      <p class="out_title">簽核進度</p>
      <div class="flow_table_box">
        <table>
          <thead>
            <tr>
              <th class="status"></th>
              <th class="nowrap">簽核角色</th>
              <th class="nowrap">簽核者</th>
              <th class="tc">簽核時間</th>
              <th class="nowrap tc flow">簽核</th>
              <th v-if="hasRejectRemark">駁回原因</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(data, id) in store.resultWorkflowItemStep.infos"
              :key="id"
            >
              <td
                class="status"
                :class="
                  data.isApprove !== null
                    ? 'computed'
                    : store.resultWorkflowItemStep.infos[id - 1]?.isApprove ===
                      true
                    ? 'edit'
                    : 'none'
                "
                :data-id="id"
              >
                <b></b>
              </td>
              <td class="nowrap flow_role">{{ data.flowRoleName }}</td>
              <td class="nowrap workflow_role" :data-role="data.flowRoleName">
                {{ data.employeeName }}
              </td>
              <td class="tc" :class="data.workflowDate ? 'flow_time' : null">
                {{
                  data.workflowDate
                    ? dateFactory.dateFormatWithZero(
                        new Date(data.workflowDate)
                      )
                    : ""
                }}
                {{
                  data.workflowDate
                    ? dateFactory.timeFormatWithZeroDeleteSec(
                        new Date(data.workflowDate)
                      )
                    : ""
                }}
              </td>
              <td
                class="nowrap flow tc"
                :class="data.isApprove ? 'green' : 'red'"
              >
                <span>{{
                  data.isApprove
                    ? "同意"
                    : data.isApprove === false
                    ? "駁回"
                    : "尚未簽核"
                }}</span>
              </td>
              <td class="reason" v-if="hasRejectRemark">
                {{ data.rejectRemark }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
    <div class="btn_box jcc" :class="{ three: isFromWorkflow }">
      <a href="javascript:;" class="btn gray l_size" @click="$router.go(-1)">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </a>
      <a
        href="javascript:;"
        class="btn search l_size img_w16"
        @click="approveEvent()"
        v-if="isFromWorkflow"
      >
        <Svg name="check"></Svg>
        簽核同意
      </a>
      <a
        href="javascript:;"
        class="btn pink l_size img_w16"
        @click="
          lightBoxSwitch = true;
          isApprove = false;
        "
        v-if="isFromWorkflow"
      >
        <Svg name="delete"></Svg>
        簽核駁回
      </a>
    </div>
  </div>
</template>

<script>
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { ref, computed, onMounted, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import { resetEvent, dateFactory, applyEvent } from "@/assets/js/common.js";
import { useStoreWorkflowItem } from "@/store/workflowItem";
import { routeInfo } from "@/assets/js/common";
import LightBox from "@/components/LightBox.vue";
import { useField } from "vee-validate";
import * as Yup from "yup";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    Svg,
    LightBox,
  },
  setup() {
    const store = useStoreWorkflowItem();
    const route = useRoute();
    const router = useRouter();
    const overtimeData = ref({});
    const routerToWorkflowItem = computed(
      () =>
        router.options.history.state.back?.split("/")[1] === "WorkflowItemList"
    );
    const hasRejectRemark = computed(() =>
      store.resultWorkflowItemStep.infos.find((item) => item.rejectRemark)
    );
    const isFromWorkflow = computed(
      () =>
        route.params.fromWorkflow &&
        route.params.fromWorkflow !== "-1" &&
        routeInfo.value.find((item) => item.menuName === "WorkflowItemList")
          ?.isUpdate
    );
    const remindLightBoxSwitch = ref(false);
    const lightBoxSwitch = ref(false);
    const workflowMessage = ref("");
    const {
      value: vee_value,
      errorMessage,
      errors,
      validate,
    } = useField("vee_test", Yup.string().required("此為必填欄位"));
    const isApprove = ref(false);

    onBeforeRouteLeave(async(to)=>{
      // 該事件在跳轉時執行
      const whitelist = [
        "OvertimeList",
        "OvertimeAdd",
        "OvertimeView",
        "OvertimeCancel",
      ];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("overtime");
      }
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      store.$reset();
      store.workflowItemViewParam.workflowType = "05";
      store.workflowItemViewParam.itemId = parseInt(route.params.itemId);
      await store.actionGetWorkflowItemViewAsync();
      for (let i in store.resultWorkflowItemView.info) {
        if (i === "workOvertimeEndDate") {
          overtimeData.value[i] = `${new Date(
            store.resultWorkflowItemView.info[i]
          ).toLocaleDateString()} ${dateFactory.timeFormatWithZeroDeleteSec(
            new Date(store.resultWorkflowItemView.info[i])
          )}`;
        } else {
          overtimeData.value[i] = store.resultWorkflowItemView.info[i];
        }
      }
      if (store.resultWorkflowItemView.info.workflowItemId !== null) {
        store.workflowItemStepParam.workflowItemId =
          store.resultWorkflowItemView.info.workflowItemId;
        await store.actionGetWorkflowItemStepAsync();
      }
      document.querySelector("body").classList.remove("loading");
    });

    const approveEvent = async () => {
      document.querySelector("body").classList.add("loading");
      const res = await applyEvent(true, route?.params?.fromWorkflow);
      workflowMessage.value = res.data.errorMessage;
      if (workflowMessage.value !== "") {
        document.querySelector("body").classList.remove("loading");
        return (remindLightBoxSwitch.value = true);
      }
      isApprove.value = true;
      lightBoxSwitch.value = true;
      document.querySelector("body").classList.remove("loading");
    };

    const rejectEvent = async () => {
      document.querySelector("body").classList.add("loading");
      await validate();
      if (errors.value.length !== 0) return;
      lightBoxSwitch.value = false;
      const res = await applyEvent(
        false,
        route?.params?.fromWorkflow,
        vee_value.value
      );
      vee_value.value = "";
      workflowMessage.value = res.data.errorMessage;
      if (workflowMessage.value !== "") {
        document.querySelector("body").classList.remove("loading");
        return (remindLightBoxSwitch.value = true);
      }
      isApprove.value = true;
      lightBoxSwitch.value = true;
      document.querySelector("body").classList.remove("loading");
    };

    return {
      store,
      overtimeData,
      dateFactory,
      routerToWorkflowItem,
      hasRejectRemark,
      isFromWorkflow,
      approveEvent,
      rejectEvent,
      route,
      remindLightBoxSwitch,
      lightBoxSwitch,
      workflowMessage,
      LightBox,
      vee_value,
      errorMessage,
      isApprove,
    };
  },
};
</script>
