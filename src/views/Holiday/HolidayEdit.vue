<template>
  <div class="content_box">
    <UserInformation />
    <LightBox
      :small="true"
      :showCloseBtn="false"
      :lightBoxSwitch="lightBoxSwitch"
      @closeLightBox="closeLightBox"
    >
      <template v-if="store.resultEmployeeCalendarDateCount.info?.isFirst">
        <div class="add_calendar">
          <div class="light_box_title">選擇排休初始日</div>
          <div class="light_form">
            <div class="text_box date">
              <label class="text_main">
                <Datepicker
                  class="date_picker_fit"
                  :class="{
                    haveVal:
                      store.getEmployeeCalendarDateCountAsyncParam.startDate,
                  }"
                  week-start="0"
                  locale="zh-TW"
                  hideOffsetDates
                  autoApply
                  showNowButton
                  nowButtonLabel="TODAY"
                  preventMinMaxNavigation
                  :minDate="
                    new Date(
                      new Date().getFullYear(),
                      new Date().getMonth(),
                      new Date().getDate() + 1
                    )
                  "
                  :clearable="true"
                  :enableTimePicker="false"
                  :format="format"
                  v-model="
                    store.getEmployeeCalendarDateCountAsyncParam.startDate
                  "
                >
                  <template #input-icon>
                    <Svg name="date2"></Svg>
                  </template>
                </Datepicker>
                <b
                  class="title"
                  :class="{
                    focus:
                      store.getEmployeeCalendarDateCountAsyncParam.startDate,
                  }"
                  >開始時間</b
                >
              </label>
            </div>
          </div>
        </div>
        <div class="btn_box mt_1d5rem">
          <a
            href="javascript:;"
            class="btn yellow l_size w_100"
            :class="{
              disabled: !store.getEmployeeCalendarDateCountAsyncParam.startDate,
            }"
            @click="pickStartDate"
          >
            確定
          </a>
        </div>
      </template>
      <template v-else-if="errorMessage">
        <div class="light_remind_text normal">
          <img src="@/assets/img/icon/warning.svg" />
          <p>請確認剩餘天數是否分配完成</p>
        </div>
        <div class="btn_box jcc">
          <a
            href="javascript:;"
            class="btn deep l_size long_size"
            @click="closeLightBox"
          >
            關閉
          </a>
        </div>
      </template>
      <template v-else>
        <div class="add_calendar">
          <div class="light_box_title">編輯排班</div>
          <div class="light_form">
            <div class="select_box">
              <label class="select_main m_size">
                <select required v-model="rwdSelectValue">
                  <option value="00">上班日</option>
                  <option value="02">休假日</option>
                  <option value="03">國定假日</option>
                </select>
                <b class="title">假別</b>
                <Svg name="arrow_b"></Svg>
              </label>
            </div>
            <div class="btn_box">
              <a
                href="javascript:;"
                class="btn yellow l_size"
                @click="rwdSelectEvent"
              >
                確定
              </a>
            </div>
          </div>
        </div>
      </template>
    </LightBox>
    <p class="out_title">{{ title }}</p>
    <div
      class="table_box mb_3d75rem rwd_fly"
      :class="{ focus: rwdTableSwitch }"
    >
      <a
        href="javascript:;"
        class="fly_arrow"
        @click="rwdTableSwitch = !rwdTableSwitch"
      >
        <Svg name="arrow_r"></Svg>
      </a>
      <table>
        <thead>
          <tr>
            <th class="tc">
              <span>例假日剩餘天數</span>
            </th>
            <th class="tc">
              <span>休息日剩餘天數</span>
            </th>
            <th class="tc">
              <span>國定假日剩餘天數</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr class="size_130">
            <td
              data-name="例假日剩餘天數"
              class="tc"
              :class="{
                c_red:
                  store.resultEmployeeCalendarDateCount.info?.fixedDays < 0,
              }"
            >
              {{ store.resultEmployeeCalendarDateCount.info?.fixedDays ?? 0 }}
            </td>
            <td
              data-name="休息日剩餘天數"
              class="tc"
              :class="{
                c_red: store.resultEmployeeCalendarDateCount.info?.restDays < 0,
              }"
            >
              {{ store.resultEmployeeCalendarDateCount.info?.restDays ?? 0 }}
            </td>
            <td
              data-name="國定假日剩餘天數"
              class="tc"
              :class="{
                c_red: store.resultEmployeeCalendarDateCount.info?.holidays < 0,
              }"
            >
              {{ store.resultEmployeeCalendarDateCount.info?.holidays ?? 0 }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="cal_box" :class="{ has_list: 'title' in calendarList }">
      <VueCal
        class="vuecal--green-theme vuecal--full-height-delete attendance holiday"
        :class="{ picked_date: pickedDate }"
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
        :min-date="
          new Date(store.resultEmployeeCalendarDateCount?.info?.startDate)
        "
        :max-date="
          new Date(store.resultEmployeeCalendarDateCount?.info?.endDate)
        "
        @view-change="viewChange($event)"
      >
        <template #weekday-heading="{ heading }">
          <div class="switch_box title">
            <p class="date">{{ heading.label[2] }}</p>
            <div>
              <label class="switch_type">
                <input
                  type="checkbox"
                  :data-week="heading.label[2]"
                  @change="checkEvent"
                  v-model="weekCheckBox[heading.label[2]]"
                  :disabled="
                    store.resultEmployeeCalendarDateCount?.info?.isFirst
                  "
                />
                <span>例假日</span>
                <b>
                  <span></span>
                </b>
              </label>
            </div>
          </div>
        </template>
        <template #cell-content="{ cell, events }">
          <div
            class="calendar_event_box"
            @click.prevent="clickEvent($event, events)"
          >
            <p :data-date="format(new Date(cell.formattedDate))" class="date">
              {{ cell.content }}
            </p>
            <p
              class="calendar_event"
              :class="{
                focus: daySelect[format(new Date(cell.formattedDate))],
                show_add: dateSelect[format(new Date(cell.formattedDate))],
              }"
            >
              <b :class="events.length > 0 ? events[0].class : null">{{
                events.length > 0 ? events[0].title : null
              }}</b>
            </p>
          </div>
          <div class="cell_label" v-if="activeView === 'month'">
            <div class="select_box">
              <label class="select_main m_size">
                <select
                  v-model="dateSelect[format(new Date(cell.formattedDate))]"
                  @change="computedDays"
                  :disabled="
                    dateSelect[format(new Date(cell.formattedDate))] === '01'
                  "
                >
                  <option value="01" disabled class="fixed_days">例假日</option>
                  <option value="00">上班日</option>
                  <option value="02">休假日</option>
                  <option value="03">國定假日</option>
                </select>
                <Svg name="arrow_b"></Svg>
              </label>
            </div>
          </div>
        </template>
      </VueCal>
    </div>
    <ul class="rwd_calendar_list mb_2d5rem" v-if="'title' in calendarList">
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
    <div class="btn_box jcc">
      <a href="javascript:;" class="btn yellow l_size" @click="putDataEvent">
        <Svg name="save"></Svg>
        存檔
      </a>
      <router-link to="/HolidayView" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回檢視
      </router-link>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import VueCal from "vue-cal";
import "vue-cal/dist/vuecal.css";
import Svg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import { useStoreEmployeeCalendar } from "@/store/employeeCalendar";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { format, dateFactory } from "@/assets/js/common.js";
import { useRouter } from "vue-router";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, VueCal, Svg, LightBox, Datepicker },
  setup() {
    const router = useRouter();
    const activeView = ref("month");
    const store = useStoreEmployeeCalendar();
    const dateSelect = ref({});
    const daySelect = ref({});
    const weekSelect = {};
    const weekCheckBox = ref({
      一: false,
      二: false,
      三: false,
      四: false,
      五: false,
      六: false,
      日: false,
    });
    const originalDays = {};
    const minusDays = {};
    const calendarList = ref({});
    const pickedDate = ref(false);

    let lightBoxSwitch = ref(false);
    let errorMessage = ref(false);
    let checkInfo = {
      target: null,
      type: false,
    };
    let rwdTableSwitch = ref(false);
    let rwdTarget;
    let rwdSelectValue = ref("00");
    let rwdDOMTarget;

    const closeLightBox = () => {
      lightBoxSwitch.value = false;
    };

    const clickEvent = (e, events) => {
      if (
        window.innerWidth < 1024 &&
        !e.target.parentNode.querySelector(".focus")
      ) {
        if (Array.from(e.target.classList).includes("show_add")) {
          rwdDOMTarget = e.target;
          rwdTarget = e.target.parentNode
            .querySelector(".date")
            .getAttribute("data-date");
          rwdSelectValue.value = dateSelect.value[rwdTarget] || "00";
          errorMessage.value = false;
          lightBoxSwitch.value = true;
        } else {
          if (events[0] && events[0].title) {
            calendarList.value = {
              date: dateFactory.dateFormatWithZero(new Date(events[0].start)),
              title: events[0].title,
              isConfirm: events[0].isConfirm,
            };
          } else {
            calendarList.value = {};
          }
        }
      }
    };

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      store.$reset();
      // document
      //   .querySelectorAll(".vuecal__flex > .vuecal__cell")
      //   .forEach((e) => e.addEventListener("click", clickEvent));

      await Promise.all([
        getCalendarLoop(),
        store.actionGetEmployeeCalendarDateCountAsync(),
      ]);
      // await getCalendarLoop();
      // await store.actionGetEmployeeCalendarDateCountAsync();
      if (store.resultEmployeeCalendarDateCount.info.isFirst) {
        lightBoxSwitch.value = true;
      } else {
        await loadIngDates();
        // disabledFixedDays();
      }
      document.querySelector("body").classList.remove("loading");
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

    const disabledFixedDays = () => {
      // const targetArray = store.calendar.find(
      //   (e) => e.title === "例假日"
      // );
      // if (!targetArray) return;
      // const targetDay = new Date(targetArray.start).getDay() || 7;
      // let count = 1;
      // for (let i in weekCheckBox.value) {
      //   if (targetDay === count) weekCheckBox.value[i] = true;
      //   count++;
      // }
      // for (let i in dateSelect.value) {
      //   if ((new Date(i).getDay() || 7) === targetDay) {
      //     dateSelect.value[i] = "01";
      //     daySelect.value[i] = true;
      //     computedDays();
      //   }
      // }
    };

    const pickStartDate = async () => {
      document.querySelector("body").classList.add("loading");
      let short = store.getEmployeeCalendarDateCountAsyncParam.startDate;
      store.getEmployeeCalendarDateCountAsyncParam.startDate = `${short.getFullYear()}-${zero(
        short.getMonth() + 1
      )}-${zero(short.getDate())}`;
      await store.actionGetEmployeeCalendarDateCountAsync();
      lightBoxSwitch.value = false;
      await loadIngDates();
      pickedDate.value = true;
      document.querySelector("body").classList.remove("loading");
    };

    const getEmployeeCalendarData = async () => {
      store.getEmployeeCalendarParam.startDate =
        store.resultEmployeeCalendarDateCount.info.startDate;
      store.getEmployeeCalendarParam.endDate =
        store.resultEmployeeCalendarDateCount.info.endDate;
      try {
        document.querySelector("body").classList.add("loading");
        await store.actionGetEmployeeCalendarAsync();
        document.querySelector("body").classList.remove("loading");
      } catch {
        router.push("/HolidayView");
      }
      let dateLoop = new Date(
        store.resultEmployeeCalendarDateCount.info.startDate
      );
      do {
        dateSelect.value[`${format(dateLoop)}`] = "00";
        daySelect.value[`${format(dateLoop)}`] = false;
        weekSelect[`${format(dateLoop)}`] = dateLoop.getDay();
        dateLoop = new Date(
          new Date(dateLoop).setDate(new Date(dateLoop).getDate() + 1)
        );
      } while (
        new Date(store.resultEmployeeCalendarDateCount.info.endDate) -
          dateLoop >
        -1
      );
    };

    const putDataEvent = async () => {
      document.querySelector("body").classList.add("loading");
      store.postEmployeeCalendarParam.calendars = [];
      if (
        store.resultEmployeeCalendarDateCount.info.fixedDays === 0 &&
        store.resultEmployeeCalendarDateCount.info.restDays === 0 &&
        store.resultEmployeeCalendarDateCount.info.holidays === 0
      ) {
        for (let i in dateSelect.value) {
          let date = new Date(i);
          store.postEmployeeCalendarParam.calendars.push({
            calendarDate: `${date.getFullYear()}-${zero(
              date.getMonth() + 1
            )}-${zero(date.getDate())}`,
            calendarType: dateSelect.value[i],
          });
        }
        await store.actionPostEmployeeCalendarAsync();
        router.push("/HolidayView");
      } else {
        errorMessage.value = true;
        lightBoxSwitch.value = true;
      }
      document.querySelector("body").classList.remove("loading");
    };

    const computedDays = () => {
      for (let i in dateSelect.value) {
        if (dateSelect.value[i] === "02") {
          minusDays.restDays =
            typeof minusDays.restDays === "number" ? minusDays.restDays + 1 : 1;
        } else if (dateSelect.value[i] === "03") {
          minusDays.holidays =
            typeof minusDays.holidays === "number" ? minusDays.holidays + 1 : 1;
        } else if (dateSelect.value[i] === "01") {
          minusDays.fixedDays =
            typeof minusDays.fixedDays === "number"
              ? minusDays.fixedDays + 1
              : 1;
        }
      }

      for (let i in originalDays) {
        store.resultEmployeeCalendarDateCount.info[i] =
          (originalDays[i] ?? 0) - (minusDays[i] ?? 0);
        minusDays[i] = 0;
      }
    };

    const checkEvent = (e) => {
      checkInfo.type = e.target.checked;
      if (checkInfo.type) {
        for (let i in weekCheckBox.value) {
          weekCheckBox.value[i] =
            i === e.target.getAttribute("data-week") ? true : false;
        }

        switch (e.target.getAttribute("data-week")) {
          case "一":
            checkInfo.target = 1;
            break;
          case "二":
            checkInfo.target = 2;
            break;
          case "三":
            checkInfo.target = 3;
            break;
          case "四":
            checkInfo.target = 4;
            break;
          case "五":
            checkInfo.target = 5;
            break;
          case "六":
            checkInfo.target = 6;
            break;
          case "日":
            checkInfo.target = 0;
            break;
          default:
            break;
        }
      }
      checkDataEvent();
    };

    const checkDataEvent = () => {
      if (checkInfo.type) {
        for (let i in weekSelect) {
          daySelect.value[i] = weekSelect[i] === checkInfo.target;
          dateSelect.value[i] =
            weekSelect[i] === checkInfo.target
              ? "01"
              : dateSelect.value[i] === "01"
              ? "00"
              : dateSelect.value[i];
        }
      } else {
        for (let i in daySelect.value) {
          daySelect.value[i] = false;
          dateSelect.value[i] =
            dateSelect.value[i] === "01" ? "00" : dateSelect.value[i];
        }
      }
      computedDays();
    };

    const viewChange = (e) => {
      checkDataEvent();
      // disabledFixedDays();
      getCalendarLoop({
        year: e.startDate.getFullYear(),
        month: e.startDate.getMonth(),
      });
    };

    const zero = (e) => (e < 10 ? `0${e}` : e);

    const loadIngDates = async () => {
      document.querySelector("body").classList.add("loading");
      await getEmployeeCalendarData();
      originalDays.fixedDays =
        store.resultEmployeeCalendarDateCount.info.fixedDays;
      originalDays.restDays =
        store.resultEmployeeCalendarDateCount.info.restDays;
      originalDays.holidays =
        store.resultEmployeeCalendarDateCount.info.holidays;
      document.querySelector("body").classList.remove("loading");
    };

    const rwdSelectEvent = () => {
      lightBoxSwitch.value = false;
      if (dateSelect.value[rwdTarget] === rwdSelectValue.value) return;
      dateSelect.value[rwdTarget] = rwdSelectValue.value;
      if (rwdSelectValue.value === "00") {
        rwdDOMTarget.classList.remove("has_holiday");
      } else {
        rwdDOMTarget.classList.add("has_holiday");
      }
      computedDays();
    };

    const calendarClickEvent = (e) => {};

    return {
      activeView,
      lightBoxSwitch,
      store,
      dateSelect,
      weekCheckBox,
      daySelect,
      errorMessage,
      rwdTableSwitch,
      rwdSelectValue,
      calendarList,
      pickedDate,
      clickEvent,
      closeLightBox,
      format,
      pickStartDate,
      getEmployeeCalendarData,
      putDataEvent,
      computedDays,
      checkEvent,
      viewChange,
      rwdSelectEvent,
      calendarClickEvent,
    };
  },
};
</script>

<style lang="scss" scoped>
.cal_box {
  margin: 0 0 3.75rem 0;

  @media screen and (max-width: 1023px) {
    margin: 0 0 2.5rem 0;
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

.weekday-label {
  width: 100%;

  .switch_box {
    &.title {
      padding: 0 0.25rem;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;

      .switch_type {
        gap: 0.25rem;

        span {
          font-weight: normal;
        }

        b {
          margin: 0;
        }
      }

      @media screen and (max-width: 1279px) {
        gap: 0.25rem;
        font-size: 0.75rem;
      }

      @media screen and (max-width: 1023px) {
        gap: 0.5rem;
        justify-content: center;

        .switch_type {
          > span {
            display: none;
          }
        }
      }

      @media screen and (max-width: 767px) {
        flex-direction: column;
      }
    }
  }
}

.cell_label {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin: auto 0 0;

  @media screen and (max-width: 1023px) {
    display: none;
  }

  select,
  input {
    font-size: 0.75rem;
    height: 30px;
  }

  .select_box {
    .select_main {
      pointer-events: all;

      select {
        pointer-events: all;
        padding: 0.25rem calc(1rem + 12px) 0.25rem 0.5rem;
      }
    }
  }

  .text_box {
    .text_main {
      pointer-events: all;

      input {
        padding: 0.25rem 0.5rem;
      }
    }
  }
}
</style>
