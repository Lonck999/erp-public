<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <div v-if="routeLimit.isUpdate && canEdit" class="tool_box">
      <div class="btn_box listUse bg_none">
        <router-link
          v-if="!isConfirm"
          :to="{
            name: 'HolidayEdit',
          }"
          class="btn yellow use_svg"
        >
          <Svg name="edit"></Svg>
          編輯
        </router-link>
        <a v-else href="javascript:;" class="btn yellow use_svg disabled">
          <Svg name="edit"></Svg>
          簽核中
        </a>
      </div>
    </div>
    <div
      class="cal_box"
      :class="{
        has_list:
          storeWorkflowItem?.workflowItemStepParam?.workflowItemId ||
          'title' in calendarList,
      }"
    >
      <VueCal
        class="vuecal--green-theme vuecal--full-height-delete attendance stop_add"
        :disable-views="['years', 'week', 'day']"
        :time="false"
        :timeCellHeight="50"
        :clickToNavigate="true"
        :dblclickToNavigate="false"
        v-model:active-view="activeView"
        hide-view-selector
        locale="zh-hk"
        small
        start-week-on-sunday
        :events="store.calendar"
        events-on-month-view="short"
        @view-change="viewChange($event)"
      >
        <template #cell-content="{ cell, events }">
          <div class="calendar_event_box" @click="calendarClickEvent(events)">
            <p :data-date="cell.formattedDate" class="date">
              {{ cell.content }}
            </p>
            <p
              class="calendar_event"
              :class="{ no_confirm: events[0]?.isConfirm === false }"
            >
              <b :class="events.length > 0 ? events[0].class : null">{{
                events.length > 0 ? events[0].title : null
              }}</b>
            </p>
          </div>
        </template>
      </VueCal>
    </div>
    <ul class="rwd_calendar_list mb_1d5rem" v-if="'title' in calendarList">
      <li class="rwd_calendar_list_date">{{ calendarList.date }}</li>
      <li v-if="calendarList.title">
        <p class="rwd_calendar_list_title">
          {{ calendarList.title }}
        </p>
        <p
          class="rwd_calendar_list_content c_out"
          v-if="!calendarList.isConfirm"
        >
          簽核中
        </p>
      </li>
    </ul>
    <template v-if="storeWorkflowItem?.workflowItemStepParam?.workflowItemId">
      <p class="out_title">簽核進度</p>
      <div class="flow_table_box mb_0">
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
              v-for="(data, id) in storeWorkflowItem.resultWorkflowItemStep
                .infos"
              :key="id"
            >
              <td
                class="status"
                :class="
                  data.isApprove !== null
                    ? 'computed'
                    : storeWorkflowItem.resultWorkflowItemStep.infos[id - 1]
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
  </div>
</template>

<script>
import { ref, onMounted, computed } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import VueCal from "vue-cal";
import "vue-cal/dist/vuecal.css";
import Svg from "@/components/ShowSvg.vue";
import { useStoreEmployeeCalendar } from "@/store/employeeCalendar";
import { useStoreWorkflowItem } from "@/store/workflowItem";
import { routeInfo, dateFactory } from "@/assets/js/common";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, VueCal, Svg },
  setup() {
    const activeView = ref("month");
    const store = useStoreEmployeeCalendar();
    const storeWorkflowItem = useStoreWorkflowItem();
    const canEdit = ref(false);
    const isConfirm = computed(() =>
      store.calendar.find((item) => item.isConfirm === false)
    );
    const hasRejectRemark = computed(() =>
      storeWorkflowItem.resultWorkflowItemStep.infos.find(
        (item) => item.rejectRemark
      )
    );
    const calendarList = ref({});

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      store.$reset();
      storeWorkflowItem.$reset();

      await getCalendarLoop();
      await store.actionGetEmployeeCalendarDateCountAsync();
      const employeeCalendarId = store.calendar.find(
        (item) => item.isConfirm === false
      );
      if (employeeCalendarId) {
        storeWorkflowItem.workflowItemViewParam.workflowType = "09";
        storeWorkflowItem.workflowItemViewParam.itemId = parseInt(
          employeeCalendarId.employeeCalendarId
        );
        await storeWorkflowItem.actionGetWorkflowItemViewAsync();
        storeWorkflowItem.workflowItemStepParam.workflowItemId =
          storeWorkflowItem.resultWorkflowItemView.infos?.find(
            (item) => item.workflowItemId
          );
        if (storeWorkflowItem.workflowItemStepParam.workflowItemId)
          storeWorkflowItem.workflowItemStepParam.workflowItemId = parseInt(
            storeWorkflowItem.workflowItemStepParam.workflowItemId
              .workflowItemId
          );
        await storeWorkflowItem.actionGetWorkflowItemStepAsync();
      }
      document.querySelector("body").classList.remove("loading");
      if (!store.resultEmployeeCalendarDateCount.errorMessage)
        canEdit.value = true;
    });

    const getCalendarLoop = async (e) => {
      document.querySelector("body").classList.add("loading");
      if (e) {
        store.getEmployeeCalendarQueryParam.searchYear = e.year;
        store.getEmployeeCalendarQueryParam.searchMonth = e.month;
      }
      for (let i = 0; i < 3; i++) {
        if (store.getEmployeeCalendarQueryParam.searchMonth < 1) {
          store.getEmployeeCalendarQueryParam.searchYear -= 1;
          store.getEmployeeCalendarQueryParam.searchMonth = 12;
        } else if (store.getEmployeeCalendarQueryParam.searchMonth > 12) {
          store.getEmployeeCalendarQueryParam.searchYear += 1;
          store.getEmployeeCalendarQueryParam.searchMonth = 1;
        }
        await store.actionGetEmployeeCalendarQueryAsync();
        store.getEmployeeCalendarQueryParam.searchMonth++;
      }

      document.querySelector("body").classList.remove("loading");
    };

    const viewChange = (e) => {
      getCalendarLoop({
        year: e.startDate.getFullYear(),
        month: e.startDate.getMonth(),
      });
    };

    const routeLimit = computed(() =>
      routeInfo.value.find((item) => item.menuName === "HolidayView")
    );

    const calendarClickEvent = (e) => {
      if (e[0] && e[0].title) {
        calendarList.value = {
          date: dateFactory.dateFormatWithZero(new Date(e[0].start)),
          title: e[0].title,
          isConfirm: e[0].isConfirm,
        };
      } else {
        calendarList.value = {};
      }
    };

    return {
      activeView,
      store,
      canEdit,
      routeLimit,
      isConfirm,
      storeWorkflowItem,
      hasRejectRemark,
      calendarList,
      viewChange,
      dateFactory,
      calendarClickEvent,
    };
  },
};
</script>

<style lang="scss" scoped>
.cal_box {
  margin: 0;

  @media screen and (max-width: 1023px) {
    margin: 1rem 0 0;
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
