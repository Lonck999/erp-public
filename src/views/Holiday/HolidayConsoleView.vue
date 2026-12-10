<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <div v-if="routeLimit.isUpdate" class="tool_box">
      <div class="search_box">
        <div class="select_box">
          <label class="select_main">
            <select
              required
              v-model="companyValue"
              @change="calendarRender(null)"
            >
              <template v-for="(data, id) in companySelectData" :key="id">
                <option :value="data.value">{{ data.text }}</option>
              </template>
            </select>
            <b class="title">公司名稱</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
      </div>
      <div class="btn_box listUse">
        <router-link
          :to="{
            name: 'HolidayConsoleEdit',
            params: { companyId: companyValue },
          }"
          class="btn yellow use_svg"
        >
          <Svg name="edit"></Svg>
          編輯
        </router-link>
      </div>
    </div>
    <div class="cal_box" :class="{has_list: 'title' in calendarList }">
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
          <p :data-date="cell.formattedDate" class="date">{{ cell.content }}</p>
          <p class="calendar_event">
            <b :class="events.length > 0 ? events[0].class : null">{{
              events.length > 0 ? events[0].title : null
            }}</b>
          </p>
          </div>
        </template>
      </VueCal>
    </div>
    <ul class="rwd_calendar_list" v-if="'title' in calendarList">
      <li class="rwd_calendar_list_date">{{calendarList.date}}</li>
        <li v-if="calendarList.title">
            {{ calendarList.title}}
        </li>
      </ul>
  </div>
</template>

<script>
import { ref, computed, onMounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import VueCal from "vue-cal";
import "vue-cal/dist/vuecal.css";
import Svg from "@/components/ShowSvg.vue";
import { useStoreCompanyCalendar } from "@/store/companyCalendar";
import { routeInfo, dateFactory } from "@/assets/js/common";
import { useStoreDropdowns } from "@/store/dropdowns";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, VueCal, Svg },
  setup() {
    // route limit
    const routeLimit = computed(() =>
      routeInfo.value.find((item) => item.menuName === "HolidayConsoleView")
    );

    // -------
    let erpUserInfo = null;
    const activeView = ref("month");
    const store = useStoreCompanyCalendar();
    const storeDropdowns = useStoreDropdowns();
    const companySelectData = ref([]);
    const companyValue = ref(0);
    const calendarList = ref({})

    onMounted(async () => {
      document.querySelector("body").classList.add("loading")
      erpUserInfo = JSON.parse(localStorage.getItem("erpUserInfo"));
      store.$reset();
      storeDropdowns.$reset();
      companyValue.value = erpUserInfo.companyId;
      store.getCompanyCalendarParam.companyId = erpUserInfo.companyId;
      await storeDropdowns.actionGetDropdownCompanyAsync();
      companySelectData.value = storeDropdowns.resultDropdownCompany.infos;
      calendarRender();
      document.querySelector("body").classList.remove("loading")
    });

    const calendarRender = async (e) => {
      document.querySelector("body").classList.add("loading")
      store.getCompanyCalendarParam.companyId = companyValue.value;
      store.calendar = [];
      if (e) {
        store.getCompanyCalendarParam.searchYear = e[0];
        store.getCompanyCalendarParam.searchMonth = e[1];
      } else {
        store.getCompanyCalendarParam.searchYear = new Date().getFullYear();
        store.getCompanyCalendarParam.searchMonth = new Date().getMonth();
      }

      if (store.getCompanyCalendarParam.searchMonth < 1) {
        store.getCompanyCalendarParam.searchYear -= 1;
        store.getCompanyCalendarParam.searchMonth = 12;
      }

      await store.actionGetCompanyCalendarAsync();

      for (let i = 1; i < 3; i++) {
        if (store.getCompanyCalendarParam.searchMonth + 1 > 12) {
          store.getCompanyCalendarParam.searchYear =
            new Date().getFullYear() + 1;
          store.getCompanyCalendarParam.searchMonth = 1;
        } else {
          store.getCompanyCalendarParam.searchMonth += 1;
        }

        await store.actionGetCompanyCalendarAsync();
      }
      document.querySelector("body").classList.remove("loading")
    };

    const viewChange = (e) => {
      calendarRender([e.startDate.getFullYear(), e.startDate.getMonth()]);
    };

    const calendarClickEvent = (e) => {
      if (
        e[0] &&
        e[0].title
      ) {
        calendarList.value = {
          date: dateFactory.dateFormatWithZero(new Date(e[0].start)),
          title: e[0].title,
        };
      } else {
        calendarList.value = {};
      }
    };

    return {
      activeView,
      store,
      routeLimit,
      companySelectData,
      companyValue,
      calendarList,
      viewChange,
      calendarRender,
      calendarClickEvent
    };
  },
};
</script>

<style lang="scss" scoped>
.cal_box {
  margin: 0 0 3.75rem 0;

  @media screen and (max-width: 1023px) {
    margin: 1rem 0 2.5rem 0;
  }

  &.has_list{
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
