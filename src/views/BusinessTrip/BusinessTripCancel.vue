<template>
  <div class="content_box">
    <UserInformation />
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
      <template v-if="isFromWorkflow">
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
      </template>
      <template v-else>
        <div class="light_remind_text normal">
          <img src="@/assets/img/icon/warning.svg" />
          <p>
            {{ storeCancel.resultErrorMessage }}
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
      </template>
      
    </LightBox>
    <LightBox :lightBoxSwitch="dropOffCarLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ dropOffCarMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <template v-if="dropOffCarDoubleCheck">
          <Router-link
            class="btn deep l_size long_size"
            :to="{name: 'CarRentInsetList'}"
          >
            查看借車單
          </Router-link>
        </template>
        <template v-else>
          <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="dropOffCarLightBoxSwitch = false;"
          >
            確認，繼續註銷外出
          </a>
          <Router-link
            class="btn gray l_size long_size"
            :to="{name: 'CarRentInsetList'}"
          >
            註銷借車
          </Router-link>
        </template>
      </div>
    </LightBox>
    <template v-if="!situation">
      <p class="out_title">註銷檢視</p>
      <div class="content_main mt_0">
        <div class="label_form disabledShow">
          <!-- 申請人 -->
          <div class="row_type">
            <div class="row_title d_rwd_none">註銷原因</div>
            <div class="row_content">
              <div class="textarea_box full">
                <label>
                  <textarea
                    cols="30"
                    rows="10"
                    :value="
                      store.resultWorkflowCancel.info?.workflowCancelRemark
                    "
                  ></textarea>
                  <b class="title">註銷原因</b>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
      <template
        v-if="store.resultWorkflowItemView?.info?.workflowItemId !== null"
      >
        <p class="out_title">註銷簽核進度</p>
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
                      : store.resultWorkflowItemStep.infos[id - 1]
                          ?.isApprove === true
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
    </template>
    <p class="out_title">{{ situation ? "外出註銷" : "外出檢視" }}</p>
    <div class="content_main mt_0">
      <div class="label_form disabledShow">
        <div class="row_type">
          <div class="row_title d_rwd_none">申請人</div>
          <div class="row_content">
            <div class="text_box">
              <label class="text_main">
                <input type="text" :value="businessTripData?.employeeName" />
                <b class="title">申請人</b>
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
                    businessTripData?.gooutStartDate
                      ? new Date(
                          businessTripData?.gooutStartDate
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
                    businessTripData?.gooutStartDate
                      ? dateFactory.timeFormatWithZeroDeleteSec(
                          new Date(businessTripData?.gooutStartDate)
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
                    businessTripData?.gooutEndDate
                      ? new Date(
                          businessTripData?.gooutEndDate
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
                    businessTripData?.gooutEndDate
                      ? dateFactory.timeFormatWithZeroDeleteSec(
                          new Date(businessTripData?.gooutEndDate)
                        )
                      : ''
                  "
                />
                <b class="title">結束時間</b>
              </label>
            </div>
          </div>
        </div>
      </div>
      <template v-if="situation">
        <p class="moses_line"></p>
        <Cancel
          :startDate="businessTripData?.gooutStartDate"
          :endDate="businessTripData?.gooutEndDate"
          @emitPickTimes="getEmit"
        />
      </template>
      <p class="moses_line"></p>
      <div class="label_form disabledShow">
        <div class="row_type">
          <div class="row_title">打卡</div>
          <div class="row_content">
            <div class="radio_box">
              <div class="radio_main">
                <label>
                  <input
                    type="radio"
                    :value="false"
                    required
                    v-model="businessTripData.isFreeClock"
                  />
                  <b></b>
                  是
                </label>
                <label>
                  <input
                    type="radio"
                    :value="true"
                    required
                    v-model="businessTripData.isFreeClock"
                  />
                  <b></b>
                  否
                </label>
              </div>
            </div>
          </div>
        </div>
        <div class="row_type">
          <div class="row_title d_rwd_none">上班時段</div>
          <div class="row_content">
            <div class="text_box">
              <label class="text_main">
                <input type="text" :value="businessTripData?.clocktimeName" />
                <b class="title">上班時段</b>
              </label>
            </div>
          </div>
        </div>
        <div class="row_type" v-if="!businessTripData?.isFreeClock">
          <div class="row_title">打卡地點</div>
          <div class="row_content">
            <div class="radio_box">
              <div class="radio_main">
                <label>
                  <input
                    type="radio"
                    :value="true"
                    required
                    v-model="businessTripData.isClockAnywhere"
                  />
                  <b></b>
                  任意地點
                </label>
                <label>
                  <input
                    type="radio"
                    :value="false"
                    required
                    v-model="businessTripData.isClockAnywhere"
                  />
                  <b></b>
                  定位地點
                </label>
              </div>
            </div>
          </div>
        </div>
        <div
          class="row_type"
          v-if="
            businessTripData?.isFreeClock === false &&
            businessTripData?.isClockAnywhere === false
          "
        >
          <div class="row_title d_rwd_none">外出地點</div>
          <div class="row_content">
            <div class="text_box full">
              <label class="text_main">
                <input type="text" :value="businessTripData?.gooutAddress" />
                <b class="title">外出地點</b>
              </label>
            </div>
          </div>
        </div>
        <div
          class="row_type"
          v-if="
            businessTripData?.isFreeClock === false &&
            businessTripData?.isClockAnywhere === false
          "
        >
          <div class="row_title d_rwd_none">GPS打卡誤差值<br />(公尺)</div>
          <div class="row_content">
            <div class="text_box full">
              <label class="text_main">
                <input type="text" :value="businessTripData?.allowableMeter" />
                <b class="title">GPS打卡誤差值(公尺)</b>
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
                  :value="businessTripData?.gooutRemark"
                ></textarea>
                <b class="title">申請說明</b>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
    <template
      v-if="
        store.resultWorkflowItemView?.info?.workflowItemId !== null && situation
      "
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
    <div class="btn_box jcc three" v-if="isFromWorkflow">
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
    <div class="btn_box jcc" v-else>
      <a
        v-if="situation"
        href="javascript:;"
        class="btn yellow img_w16 l_size"
        @click="sendEvent"
        :class="{ disabled: !storeCancel.postWorkflowCancelParam.remark }"
      >
        <Svg name="send"></Svg>
        送出申請
      </a>
      <router-link
        :to="{
          name: 'BusinessTripList',
        }"
        class="btn gray l_size"
      >
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>

<script>
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { ref, computed, onMounted, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import {
  dateFactory,
  applyEvent,
  routeInfo,
  resetEvent,
} from "@/assets/js/common.js";
import { useStoreWorkflowItem } from "@/store/workflowItem";
import Cancel from "@/components/Cancel.vue";
import { useStoreWorkflowCancel } from "@/store/workflowCancel";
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
    Cancel,
    LightBox,
  },
  setup() {
    const store = useStoreWorkflowItem();
    const storeCancel = useStoreWorkflowCancel();
    const route = useRoute();
    const router = useRouter();
    const businessTripData = ref({});
    const hasRejectRemark = computed(() =>
      store.resultWorkflowItemStep.infos.find((item) => item.rejectRemark)
    );
    const situation = ref(true);
    const isFromWorkflow = computed(
      () =>
        route.params.fromWorkflow &&
        route.params.fromWorkflow !== "-1" &&
        routeInfo.value.find((item) => item.menuName === "WorkflowItemList")
          ?.isUpdate
    );
    const lightBoxSwitch = ref(false);
    const workflowMessage = ref("");
    const {
      value: vee_value,
      errorMessage,
      errors,
      validate,
    } = useField("vee_test", Yup.string().required("此為必填欄位"));
    const isApprove = ref(false);
    const remindLightBoxSwitch = ref(false);

    const dropOffCarLightBoxSwitch = ref(false);
    const dropOffCarMessage = ref("");
    const dropOffCarDoubleCheck = ref(false);

    onBeforeRouteLeave(async(to)=>{
      // 該事件在跳轉時執行
      const whitelist = [
        "BusinessTripList",
        "BusinessTripAdd",
        "BusinessTripView",
        "BusinessTripCancel",
      ];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("businessTrip");
      }
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      if (route.name === "BusinessTripCancelView") {
        situation.value = false;
      }

      store.workflowItemViewParam.workflowType = "08";
      store.workflowItemViewParam.itemId = parseInt(route.params.itemId);

      if (parseInt(route.params.cancelId) === 0) {
        storeCancel.postWorkflowCancelParam.workflowItemId = null;
        storeCancel.postWorkflowCancelParam.workflowType = "08";
        storeCancel.postWorkflowCancelParam.itemId = parseInt(
          route.params.itemId
        );
      } else {
        storeCancel.postWorkflowCancelParam.workflowItemId = parseInt(
          route.params.cancelId
        );
      }

      await Promise.all([
        store.actionGetWorkflowCancelAsync(parseInt(route.params.cancelId)),
        store.actionGetWorkflowItemViewAsync(),
      ]);
      for (let i in store.resultWorkflowItemView.info) {
        businessTripData.value[i] = store.resultWorkflowItemView.info[i];
      }
      if (store.resultWorkflowItemView.info.workflowItemId !== null) {
        store.workflowItemStepParam.workflowItemId =
          route.name === "BusinessTripCancelView"
            ? parseInt(route.params.cancelId)
            : store.resultWorkflowItemView.info.workflowItemId;

        route.name === "BusinessTripCancelView"
          ? await store.actionGetWorkflowCancelStepAsync()
          : await store.actionGetWorkflowItemStepAsync();
      }

      if (route.name === "BusinessTripCancel" &&
      store.resultWorkflowItemView.info.isNeedDropOffCarApply) {
        dropOffCarMessage.value = "請確認已註銷借車並簽核通過，或已完成還車方可註銷外出單。";
        dropOffCarLightBoxSwitch.value = true;
      }
      document.querySelector("body").classList.remove("loading");
    });

    const getEmit = (data) =>
      (storeCancel.postWorkflowCancelParam.remark = data);
    const sendEvent = async () => {
      if (store.resultWorkflowItemView.info.isNeedDropOffCarApply) {
        dropOffCarMessage.value = "該外出單未註銷借車或未完成還車，無法註銷。";
        dropOffCarDoubleCheck.value = true;
        dropOffCarLightBoxSwitch.value = true;
        return;
      }

      document.querySelector("body").classList.add("loading");
      await storeCancel.actionPostWorkflowCancelAsync();
      document.querySelector("body").classList.remove("loading");
      if (storeCancel.resultErrorMessage !== "") {
        remindLightBoxSwitch.value = true;
      } else {
        router.go(-1);
      }
    };
    const approveEvent = async () => {
      document.querySelector("body").classList.add("loading");
      const res = await applyEvent(true, route?.params?.fromWorkflow, "", true);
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
        vee_value.value,
        true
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
      businessTripData,
      dateFactory,
      hasRejectRemark,
      storeCancel,
      remindLightBoxSwitch,
      situation,
      getEmit,
      sendEvent,
      isFromWorkflow,
      approveEvent,
      rejectEvent,
      route,
      lightBoxSwitch,
      workflowMessage,
      LightBox,
      vee_value,
      errorMessage,
      isApprove,
      dropOffCarLightBoxSwitch,
      dropOffCarMessage,
      dropOffCarDoubleCheck,
    };
  },
};
</script>
