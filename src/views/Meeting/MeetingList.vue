<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <div v-if="routeLimit.isCreate || routeLimit.isRead" class="tool_box">
      <div class="btn_box listUse">
        <router-link
          v-if="routeLimit.isRead"
          :to="{
            name: 'MeetingInsetList',
          }"
          class="btn yellow use_svg"
        >
          <UseSvg name="detail" />
          查看列表
        </router-link>
        <a
          href="javascript:;"
          class="btn yellow use_svg"
          @click="registerEvent()"
          v-if="routeLimit.isCreate"
        >
          <img src="@/assets/img/icon/add.svg" />
          租借登記
        </a>
        <router-link
          :to="{
            name: 'MeetingAdd',
          }"
        >
        </router-link>
      </div>
    </div>
    <div class="cal_box" :class="{ has_list: calendarList.length > 0 }">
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
          <div
            class="calendar_event_box"
            @click.stop="calendarClickEvent(events, cell)"
            @dblclick.stop="calendarDbClickEvent(cell)"
          >
            <p :data-date="cell.formattedDate" class="date">
              {{ cell.content }}
            </p>
            <p class="calendar_event">
              <template
                v-for="(event, index) in events"
                :key="index"
                v-if="events.length > 0"
              >
                <b v-if="event?.title" :class="events[index].class">
                  {{ events[index].title }}
                </b>
                <b v-if="event?.applyName" :class="events[index].class">
                  {{
                    `${events[index].rentTime} 會議室${events[index].meetingRoomName} ${events[index].applyName}`
                  }}
                </b>
              </template>
            </p>
          </div>
        </template>
      </VueCal>
    </div>
    <ul class="rwd_calendar_list" v-if="calendarList.length > 0">
      <li class="rwd_calendar_list_date">{{ focusDate }}</li>
      <li v-for="item in calendarList" :key="item.content">
        {{ item.content }}
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import VueCal from "vue-cal";
import "vue-cal/dist/vuecal.css";
import UseSvg from "@/components/ShowSvg.vue";
import dayjs from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import { useStoreCompanyCalendar } from "@/store/companyCalendar";
import { routeInfo, dateFactory } from "@/assets/js/common";
import { useStoreMeeting } from "@/store/meeting";
import { storeToRefs } from "pinia";
import { useRouter } from "vue-router";

defineProps({ title: String });

// route limit
const routeLimit = computed(() =>
  routeInfo.value.find((item) => item.menuName === "MeetingList")
);

// -------
let erpUserInfo = null;
const activeView = ref("month");

const store = useStoreCompanyCalendar();
const router = useRouter();

const meetingStore = useStoreMeeting();
const { param_getMeetingConsoleView, resultMeetingConsoleView } =
  storeToRefs(meetingStore);
const { actionGetMeetingConsoleView } = meetingStore;

const calendarList = ref([]);
const focusDate = ref("");

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  erpUserInfo = JSON.parse(localStorage.getItem("erpUserInfo"));
  store.$reset();
  store.getCompanyCalendarParam.companyId = erpUserInfo.companyId;
  await calendarRender();
  document.querySelector("body").classList.remove("loading");
});

// 帶入參數[年,月]，來get新的月曆
const calendarRender = async (e) => {
  document.querySelector("body").classList.add("loading");
  store.calendar = [];
  resultMeetingConsoleView.value = [];
  if (e) {
    store.getCompanyCalendarParam.searchYear = e[0];
    store.getCompanyCalendarParam.searchMonth = e[1];
    param_getMeetingConsoleView.value.searchYear = e[0];
    param_getMeetingConsoleView.value.searchMonth = e[1] + 1;
  } else {
    store.getCompanyCalendarParam.searchYear = new Date().getFullYear();
    store.getCompanyCalendarParam.searchMonth = new Date().getMonth();
    param_getMeetingConsoleView.value.searchYear = new Date().getFullYear();
    param_getMeetingConsoleView.value.searchMonth = new Date().getMonth() + 1;
  }

  if (store.getCompanyCalendarParam.searchMonth < 1) {
    store.getCompanyCalendarParam.searchYear -= 1;
    store.getCompanyCalendarParam.searchMonth = 12;
  }

  await store.actionGetCompanyCalendarAsync();
  await actionGetMeetingConsoleView();

  for (let i = 1; i < 3; i++) {
    if (store.getCompanyCalendarParam.searchMonth + 1 > 12) {
      store.getCompanyCalendarParam.searchYear = new Date().getFullYear() + 1;
      store.getCompanyCalendarParam.searchMonth = 1;
    } else {
      store.getCompanyCalendarParam.searchMonth += 1;
    }

    await store.actionGetCompanyCalendarAsync();
  }

  store.calendar = store.calendar.concat(resultMeetingConsoleView.value);

  document.querySelector("body").classList.remove("loading");
};
// 切換月曆月份時觸發，取得該月份起使年、月，存入陣列，用作get新月曆的參數
const viewChange = (e) => {
  calendarRender([e.startDate.getFullYear(), e.startDate.getMonth()]);
};
// 點擊日曆，若該日期有事件，則將所有事件分類並push到calendarList為新陣列，
// 並儲存該日期到focusDate，用以顯示RWD底下的畫面
const calendarClickEvent = (e, c) => {
  // e 為 events
  // c 為 cell
  calendarList.value = [];
  focusDate.value = dayjs(c.formattedDate).format("YYYY/MM/DD");
  if (e.length > 0) {
    e.forEach((item) => {
      if (item?.title) {
        calendarList.value.push({
          eventType: "company calendar",
          content: item.title,
        });
      }
      if (item?.meetingRoomName) {
        calendarList.value.push({
          eventType: "meeting",
          content: `${item.rentTime} 會議室${item.meetingRoomName} ${item.applyName}`,
        });
      }
    });
  }
};

dayjs.extend(isSameOrBefore);
const calendarDbClickEvent = (cell) => {
  if (routeLimit.value.isRead) {
    const time = new Date(cell.startDate);
    if (dayjs().isSameOrBefore(time, "day")) {
      router.push({
        name: "MeetingAdd",
        params: {
          y: time.getFullYear(),
          m: time.getMonth() + 1,
          d: time.getDate(),
        },
      });
    }
  }
};

const registerEvent = () => {
  let params = {};
  if (focusDate.value && dayjs().isSameOrBefore(focusDate.value, "day")) {
    params = {
      y: focusDate.value.split("/")[0],
      m: focusDate.value.split("/")[1],
      d: focusDate.value.split("/")[2],
    };
  }
  router.push({
    name: "MeetingAdd",
    params: params,
  });
};
</script>

<style lang="scss" scoped>
.cal_box {
  margin: 0 0 3.75rem 0;

  @media screen and (max-width: 1023px) {
    margin: 1rem 0 2.5rem 0;
  }

  &.has_list {
    @media screen and (max-width: 1023px) {
      margin: 1rem -16px 0.5rem -16px !important;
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
