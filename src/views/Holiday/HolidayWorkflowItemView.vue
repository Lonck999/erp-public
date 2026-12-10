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
    <div
      class="cal_box"
      :class="{ has_list: 'title' in calendarData?.calendarList }"
    >
      <VueCal
        class="vuecal--green-theme vuecal--full-height-delete attendance stop_add"
        :disable-views="['years', 'week', 'day']"
        :time="false"
        :timeCellHeight="50"
        :clickToNavigate="true"
        :dblclickToNavigate="false"
        v-model:active-view="calendarData.activeView"
        hide-view-selector
        locale="zh-hk"
        small
        start-week-on-sunday
        :events="calendarData.calendarEvents"
        events-on-month-view="short"
      >
        <template #cell-content="{ cell, events }">
          <div
            class="calendar_event_box"
            @click="calendarData.calendarClickEvent(events)"
          >
            <p :data-date="cell.formattedDate" class="date">
              {{ cell.content }}
            </p>
            <p class="calendar_event">
              <b :class="events.length > 0 ? events[0].class : null">{{
                events.length > 0 ? events[0].title : null
              }}</b>
            </p>
          </div>
        </template>
      </VueCal>
    </div>
    <ul
        class="rwd_calendar_list mb_1d5rem"
        v-if="'title' in calendarData?.calendarList"
      >
        <li class="rwd_calendar_list_date">
          {{ calendarData.calendarList.date }}
        </li>
        <li v-if="calendarData.calendarList.title">
          <p class="rwd_calendar_list_title">
            {{ calendarData.calendarList.title }}
          </p>
        </li>
      </ul>
    <!-- <div class="table_box">
      <table>
        <thead>
          <tr>
            <th class="w_120">
              排休日期
            </th>
            <th>
              排休類別
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(data, id) in holidayData" :key="id">
            <td data-name="排休日期" class="nowrap">{{ data.calendarDate? dateFactory.dateFormatWithZero(new Date(data.calendarDate)):"" }}</td>
            <td data-name="排休類別" class="nowrap">{{ data.dayTitle }}</td>
          </tr>
        </tbody>
      </table>
    </div> -->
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
                                {{                   data.workflowDate
                    ? dateFactory.timeFormatWithZeroDeleteSec(
                        new Date(data.workflowDate)
                      )
                    : "" }}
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
    <!-- <div class="btn_box jcc">
      <router-link
        :to="{
          name: 'WorkflowItemList',
          params: {
            workFlowType: '10',
            companyId:3
          },
        }"
        class="btn gray l_size"
      >
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div> -->
    <div class="btn_box jcc" :class="{ three: isFromWorkflow }">
      <!-- <router-link
        v-if="routerToWorkflowItem"
        :to="{
          name: 'WorkflowItemList',
          params: {
            workFlowType: '04',
            companyId:3
          },
        }"
        class="btn gray l_size"
      >
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link> -->
      <!-- <router-link
        :to="{
          name: 'CompensateList',
        }"
        class="btn gray l_size"
      >
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link> -->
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
import { useRoute, useRouter } from "vue-router";
import { ref, computed, onMounted, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import { dateFactory, applyEvent } from "@/assets/js/common.js";
import { useStoreWorkflowItem } from "@/store/workflowItem";
import { routeInfo } from "@/assets/js/common";
import VueCal from "vue-cal";
import "vue-cal/dist/vuecal.css";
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
    VueCal,
    LightBox,
  },
  setup() {
    const store = useStoreWorkflowItem();
    const route = useRoute();
    const router = useRouter();
    const holidayData = ref({});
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

    onUnmounted(() => {
      // 該事件在跳轉時執行
      const whitelist = ["WorkflowItemList"];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          router.options.history.state.current.split("/")[1]
        ) === -1
      ) {
        sessionStorage.removeItem("storeData");
        // 跳轉到非白名單的頁面，移除儲存的搜尋條件
      }
      sessionStorage.removeItem("isReload");
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      store.$reset();
      store.workflowItemViewParam.workflowType = "09";
      store.workflowItemViewParam.itemId = parseInt(route.params.applyId);
      await store.actionGetWorkflowItemViewAsync();
      holidayData.value = store.resultWorkflowItemView.infos;
      store.resultWorkflowItemView.infos.forEach((item) => {
        calendarData.value.calendarEvents.push({
          start: item.calendarDate? item.calendarDate.split("T")[0]:"",
          end: item.calendarDate? item.calendarDate.split("T")[0]:"",
          class: item.cssClass,
          title: item.dayTitle,
        });
      });

      if (route.params.itemId !== null) {
        store.workflowItemStepParam.workflowItemId = parseInt(
          route.params.itemId
        );
        await store.actionGetWorkflowItemStepAsync();
      }

      document.querySelector("body").classList.remove("loading");
    });

    const calendarData = ref({
      activeView: "month",
      calendarEvents: [],
      calendarList: [],
      calendarClickEvent: (e) => {
        if (e[0] && e[0].title) {
          calendarData.value.calendarList = {
            date: dateFactory.dateFormatWithZero(new Date(e[0].start)),
            title: e[0].title,
            isConfirm: e[0].isConfirm,
          };
        } else {
          calendarData.value.calendarList = {};
        }
      },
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
      holidayData,
      store,
      dateFactory,
      hasRejectRemark,
      calendarData,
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

<style lang="scss" scoped>
.cal_box {
  margin: 0 0 3.75rem;

  @media screen and (max-width: 1023px) {
    margin: 1rem 0 1.5rem;
  }

  &.has_list {
    @media screen and (max-width: 1023px) {
      margin: 1rem 0 1.5rem 0 !important;
    }
  }
}
.vuecal {
  :deep(.vuecal__flex) {
    &::-webkit-scrollbar {
      display: none;
    }
  }

  :deep(.vuecal__title-bar) {
    color: #425474;
    background: #fafafa;
    border-radius: 1rem;
    height: 50px;

    .vuecal__title {
      span {
        font-weight: bolder;
      }
    }
  }

  :deep(.vuecal__cell-content) {
    justify-content: flex-start;
    font-size: 14px;
    padding: 0.25rem 0.5rem;

    .vuecal__cell-date {
      padding: 0 0 0.25rem 0;
      text-align: left;
      font-weight: bolder;
    }
  }

  :deep(.vuecal__heading) {
    height: 3rem;
  }

  :deep(.weekday-label) {
    span {
      font-weight: bolder;
    }
  }

  :deep(.vuecal__cell--today) {
    background: rgba(#18bfbf, 0.05);

    .vuecal__cell-date {
      color: #18bfbf;
    }
  }

  :deep(.vuecal__cell--selected) {
    background: none;

    &:before {
      border: 2px solid #18bfbf;
    }
  }

  :deep(.vuecal--month-view) {
    background: #ccc;

    .vuecal__cell-content {
      justify-content: flex-start;
      height: 100%;
      align-items: flex-end;
    }

    .vuecal__cell-date {
      padding: 4px;
    }

    .vuecal__no-event {
      display: none;
    }
  }

  :deep(.vuecal__event) {
    display: none;
  }
}
</style>
